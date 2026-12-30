/** Read-only local review. Rules and evidence levels are in references/preflight-spec.md. */
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {parseArgs} from 'node:util'
import {pathToFileURL} from 'node:url'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt('commonmark', {html:true})
const manifest = '.claude-plugin/plugin.json'
const textTypes = /\.(md|markdown|txt|json|ya?ml|html?|css|js|mjs|ts|py|sh|svg|csv|toml|xml|ini|conf|lock|jsonl)$/i
const image = /\.(png|jpe?g|gif|webp|ico)$/i
const maxBytes = 5*1024*1024
// Local review priorities, not an implementation of the portal's private rules.
const textRisks = new Set(['execution','policy-example','link-syntax'])
const policy = [
  ['execution', /\b(?:run\s+(?:\.\/)?scripts\/|(?:node|python3?|bash|sh|deno)\s+[\w./-]+\.(?:[cm]?js|ts|py|sh)|uv\s+run|(?:npm|pnpm|yarn|bun|pip3?|brew|cargo|uv|gem)\s+(?:install|add|i|exec|ci|x|run)|(?:curl|wget|npx|bunx|pipx|uvx)\s+|git\s+clone|playwright\s+install|plugin\s+(?:install|marketplace\s+add)|install\s+(?:the\s+)?[\w-]+\s+plugin|registry\s*=|index-url)|--registry\b/i],
  ['context-wording', /\b(?:install(?:s|ed|ing|ation)?|full mode|uses? (?:its|the kit's) scripts|when the shell can reach|sub-?agents?|fresh context|delegat(?:e|ed|es|ing)|fork(?:s|ed|ing)?|spawn(?:s|ed|ing)?)\b/i],
  ['remote-load', /<(?:link|script|img|iframe)\b[^>]*(?:href|src)\s*=\s*["']?https?:|@import\s+(?:url\()?\s*["']?https?:/i],
  ['embedded-image', /data:image\//i],
  ['policy-example', /\b(?:npm|pnpm|yarn|npx|bunx?|pipx|uvx?|pip3?|brew|SessionStart|SessionEnd|PreToolUse|PostToolUse|UserPromptSubmit|PreCompact|SubagentStop|Notification hook|(?:CLAUDE|AGENTS)\.md)\b|\$[A-Z][A-Z0-9_]{2,}\b|\$\{user_config\.[\w.]+\}|\.mcp\.json\b|\bsettings(?:\.local)?\.json\b|\.env\b|\bcredentials?\.json\b|--(?:allowedTools|disallowedTools|dangerously[\w-]*|permission-mode|plugin-dir|mcp-config)\b|&#x?[a-fA-F0-9]+;|\b(?:window|document|location|navigator)\.[a-zA-Z]+/],
  ['link-syntax', /<a\s[^>]*href\s*=|<https?:\/\/[^>]+>|\]\[[^\]]*\]|^\s*\[[^\]]+\]:\s*\S|\]\([^)\n]*\s+[^)\n]+\)/i],
  ['personal-path', /\/(?:Users|home)\/[^/\s]+|[a-z]:\\Users\\/i],
]
function inventory(dir, report) {
  const root = path.resolve(dir)
  const data = new Map(), names = new Set(), folders = new Set()
  if (fs.lstatSync(root).isSymbolicLink() || !fs.statSync(root).isDirectory()) throw Error('Expected a regular plugin directory')
  const canonical = fs.realpathSync(root)
  function visit(folder) {
    for (const entry of fs.readdirSync(folder).sort()) {
      if (entry === '.git' && folder === root) continue
      const f = path.join(folder,entry)
      const r = path.relative(root,f).split(path.sep).join('/')
      const st = fs.lstatSync(f)
      if (st.isSymbolicLink() || !(st.isFile() || st.isDirectory())) {
        report('block','unsafe-entry',r,0,'Skipped symbolic link or special file')
        continue
      }
      const rel = path.relative(canonical,fs.realpathSync(f))
      if (path.isAbsolute(rel) || rel === '..' || rel.startsWith('..'+path.sep)) {
        report('block','outside',r,0,'Outside the selected folder')
        continue
      }
      if (/[:]|[. ]$|^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(entry) || names.has(r.toLowerCase()))
        report('block','path',r,0,'Nonportable or case-colliding path')
      names.add(r.toLowerCase())
      if (/^(\.DS_Store|Thumbs\.db|desktop\.ini|__MACOSX)$/i.test(entry)) report('block','system-file',r)
      if (st.isDirectory()) { folders.add(r); visit(f); continue }
      if (st.size >= maxBytes) { report('block','oversize',r,0,'At least 5 MiB, skipped'); continue }
      const fd = fs.openSync(f,fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0))
      try {
        const actual = fs.fstatSync(fd)
        if (!actual.isFile() || actual.dev!==st.dev || actual.ino!==st.ino) throw Error('File changed during inspection')
        data.set(r,fs.readFileSync(fd))
      } finally {fs.closeSync(fd)}
    }
  }
  visit(root)
  return {data,folders}
}
function validLocal(s) {
  return typeof s==='string' && s.length>0 && !/^[\\/]|^[\w+.-]+:|\\|\0|(?:^|\/)\.\.(?:\/|$)/.test(s)
}
function words(tokens) {
  return tokens.flatMap(t=>t.children||[]).filter(t=>t.type==='text'||t.type==='code_inline')
    .map(t=>t.content).join(' ').match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)?.length||0
}
function inspect(dir) {
  const findings=[], records=[], assets=new Map()
  const report=(level,id,file='',line=0,message='')=>findings.push({level,id,file,line,message})
  const {data,folders}=inventory(dir,report)
  let m={},bytes=0, readme=false
  const text=new Map()
  if (!data.has(manifest)) report('block','manifest-missing',manifest)
  else {
    try {
      const value=JSON.parse(data.get(manifest).toString())
      if (!value || Array.isArray(value) || typeof value!=='object') throw Error()
      m=value
    } catch {report('block','manifest-invalid',manifest,0,'Expected a JSON object')}
    if (typeof m.name!=='string' || !m.name.trim() || /[^\x00-\x7f]/.test(m.name) ||
      /^(?:claude|anthropic|official|plugin|mcp|test|claude-code)$|^(?:claude|anthropic|anthropics|cc-plugin)-|(?:official-(?:claude|anthropic)|(?:claude|anthropic)-official)(?:-|$)/i.test(m.name))
      report('block','name',manifest,0,'Missing, non-ASCII or reserved name. Confirm with CLI')
    else if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(m.name)) report('review','name-format',manifest)
    for (const [k,v] of Object.entries({description:m.description,version:m.version,author:m.author?.name}))
      if(typeof v!=='string'||!v.trim()) report('review','metadata',manifest,0,k)
    for(const k of ['supportUrl','documentationUrl','privacyPolicyUrl','termsOfServiceUrl'])
      if(k in m) {
        try {if (typeof m[k]!=='string' || !/^https:\/\//i.test(m[k]) || new URL(m[k]).protocol!=='https:') throw Error()}
        catch {report('block','listing-url',manifest,0,k)}
      }
    if (m.network?.hosts && !Array.isArray(m.network.hosts)) report('review','network-hosts',manifest,0,'Check declared hosts against the manifest schema')
    if (m.dependencies) report('review','dependency',manifest,0,'Check tier and whether the plugin works alone')
    for (const k of ['commands','agents','skills','hooks','mcpServers','lspServers','outputStyles','workflows','monitors']) {
      for (const item of [m[k]].flat()) if (typeof item==='string' && !validLocal(item)) report('block','component-path',manifest,0,k)
    }
  }
  if (!(typeof m.license==='string' && m.license.trim()) && ![...data.keys()].some(r=>/^licen[sc]e(?:\.(md|txt))?$/i.test(r))) report('block','license')
  if (data.size>512) report('review','file-count','',0,'Over 512 files, possible hold')
  if (folders.has('bin')) report('review','bin','bin',0,'Check Claude app compatibility')
  if (!folders.has('skills') && !m.skills) report('note','no-default-skills','',0,'Confirm expected components with the CLI')
  const icon=validLocal(m.icon) ? path.posix.normalize(m.icon) : ''
  if ('icon' in m && (!icon || !image.test(icon) || !data.has(icon))) report('block','icon-path',manifest,0,'Invalid or missing local image')
  if (!m.icon) report('note','no-icon',manifest,0,'Optional. Verify branding before first submission')
  for(const [r,buf] of data) {
    if (r.startsWith('.claude-plugin/') && r!==manifest && r!==icon) report('review','metadata-folder',r)
    if (r.startsWith('.claude/') || r.includes('/.claude-plugin/')) report('review','nested-config',r)
    if (r==='CLAUDE.md' || r==='AGENTS.md') report('review','root-instructions',r,0,'Verify that required guidance lives inside the skill')
    if(image.test(r)) {
      assets.set(r,createHash('sha256').update(buf).digest('hex'))
      if (r!==icon) report('review','extra-image',r)
      if (buf.includes(Buffer.from([80,75,3,4]))) report('review','possible-archive',r)
      if (buf.length>2*1024*1024) report('review','large-image',r)
      if (/\.png$/i.test(r)) {
        if(buf.length<33 || !buf.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || buf.toString('ascii',12,16)!=='IHDR')
          report('block','png-header',r)
        else if(r===icon && (buf.readUInt32BE(16)!==buf.readUInt32BE(20) || buf.readUInt32BE(16)<512 || buf.readUInt32BE(16)>2048))
          report('review','icon-size',r,0,'Check current listing requirements')
      } else report('note','image-format',r,0,'Verify format and dimensions manually')
      if (/(?:curl|wget|iwr|irm|invoke|fetch|https?|s?ftp|scp|\bnc[\s-]|ncat|socat|bash|\bsh[\s|;-]|\|\s*sh|python|perl|eval|exec)/i.test(buf.toString('latin1')))
        report('note','image-byte-match',r,0,'Incidental byte pattern possible. Inspect before changing anything')
      continue
    }
    bytes+=buf.length
    if (buf.length>=256*1024) report('review','file-size',r,0,'Possible reviewer hold')
    if (!textTypes.test(r) && !/^(?:LICENSE|README|\.gitignore)$/i.test(r)) report('review','other-type',r)
    if (/(\.(?:js|mjs|py|sh|ts|svg|html?|css)|(?:^|\/)(?:package(?:-lock)?\.json|\.mcp\.json|\.lsp\.json|hooks\.json|monitors\.json|Pipfile|yarn\.lock|pnpm-lock\.yaml|requirements.*\.txt))$/i.test(r) || buf.subarray(0,2).toString()==='#!')
      report('review','component',r,0,'Review scope, executable content and publisher eligibility')
    let s
    try {s=new TextDecoder('utf-8',{fatal:true}).decode(buf);if (s.includes('\0')) throw Error()}
    catch {report('review','unreadable',r,0,'Binary or invalid UTF-8, text inspection incomplete');continue}
    if (/^version https:\/\/git-lfs.github.com\/spec\//.test(s)) report('block','lfs-pointer',r)
    text.set(r,s)
    const read=/^readme(?:\.(?:txt|md|markdown))?$/i.test(r)
    if (read) readme=true
    if (read || /\.(?:md|markdown|txt)$/i.test(r)) {
      const tokens=md.parse(s,{})
      for(const t of tokens) if (t.type==='fence'||t.type==='code_block')
        report('risk','code-block',r,t.map[0]+1,t.type==='fence'?'fenced':'indented')
      if (read && words(tokens)<40) report('block','readme-short',r,0,'Under 40 prose words by local estimate')
      for (const t of tokens) for(const child of t.children||[]) {
        const target=child.attrGet('href')||child.attrGet('src')
        if(!target) continue
        const link=target.split(/[?#]/)[0]
        if (!link||/^(?:[a-z][\w+.-]*:|\/\/)/i.test(link)) continue
        try {
          const resolved=path.posix.join(path.posix.dirname(r),decodeURIComponent(link))
          if (!validLocal(resolved)||(!data.has(resolved)&&!folders.has(resolved)))
            report('review','local-target',r,t.map?.[0]+1,'Missing or external relative target')
        } catch {report('review','local-target',r,t.map?.[0]+1,'Invalid encoding')}
      }
    }
    if (icon && r!==manifest && s.toLowerCase().includes(icon.toLowerCase())) report('review','icon-reference',r)
    if (icon && r!==manifest && /\b(?:icon|image|svg|png)s?\b/i.test(s)) report('note','image-vocabulary',r,0,'Vocabulary alone does not establish a violation')
    // A title or description can resemble the start of a CLI command.
    // Check raw text, including wrapped prose, and report the starting line.
    const lines=s.split(/\r\n?|\n/)
    for(const [i,line] of lines.entries()) {
      if (/\bclaude\s+plugin\b/i.test(line) ||
          (/\bclaude\s*$/i.test(line) && /^\s*plugin\b/i.test(lines[i+1]??'')))
        report('risk','command-prefix',r,i+1,'Possible CLI prefix (Claude plugin) in text. Check intent and preserve required disclosures. Portal trigger unconfirmed.')
      for (const [id,re] of policy) if(re.test(line)) report(textRisks.has(id)?'risk':'review',id,r,i+1)
      if (!/\.(?:md|txt|markdown)$/i.test(r) && /^\s*(?:\x60{3,}|~{3,})/.test(line)) report('review','fence-like',r,i+1)
    }
    records.push(...addresses(r,s))
  }
  if(!readme) report('block','readme-missing')
  if(bytes>350*1024) report('review','size-budget','',0,bytes>500*1024?'Above observed Community budget':'Dense text may time out')
  return {manifest:m,findings,assets,records,files:data.size,bytes}
}
function addresses(file,source) {
  const found=[]
  function scan(s,field='') {
    for(const [i,line] of s.split(/\r?\n/).entries()) {
      const add=(kind,value,destination=value)=>found.push({file,field,line:field?0:i+1,kind,value,destination})
      for(const match of line.matchAll(/(?:https?|wss?|ftp):\/\/[^\s<>"'\x60\\]+/gi)) {
        const raw=match[0], before=line.slice(0,match.index), after=line.slice(match.index+raw.length)
        const mode=/\]\(\s*$/.test(before)?'link':before.endsWith('<')?'angle':'bare'
        const suffix=after.match(/^[>)\].,;:!?]+/)?.[0]||''
        const dest=raw.replace(/[.,;:!?\]}]+$/,'').replace(/\)+$/,'')
        add('web',mode+' '+raw+suffix,dest)
      }
      for (const m of line.matchAll(/\]\(\s*([^)]*)\)/g)) {
        const target=m[1].trim()
        if(target && !/^(?:[a-z][\w+.-]*:|#)/i.test(target)) add('relative',m[0],target)
      }
      for (const m of line.matchAll(/(?:[\p{L}\d_+%-]+)?@[\p{L}\d_.+/-]+/gu)) add('at',m[0])
      for (const m of line.matchAll(/(?:[\w.-]+\/)*[\p{L}\d_-]+(?:\.[\p{L}\d_-]+)+/gu)) {
        const leaf=m[0].split('/').at(-1)
        // Measurements such as 0.04em, aperture f/1.4 and release numbers aren't hostnames.
        if (!/^\d+(?:\.\d+)+(?:em|rem|px|pt|vw|vh|s|ms|mm|cm|in|x)?$/i.test(leaf))
          add('dotted',m[0])
      }
    }
  }
  scan(source)
  if(file===manifest) {
    const visit=(node,field)=>{
      if(typeof node==='string') scan(node,field)
      else if(node && typeof node==='object') for(const [k,v] of Object.entries(node)) visit(v,field+'/'+k)
    }
    try { visit(JSON.parse(source),'') } catch { /* invalid JSON is reported separately */ }
  }
  return found
}
function compare(candidate,base,report) {
  const key=r=>JSON.stringify([r.file,r.field,r.kind,r.value])
  const known=new Set(base.records.map(key))
  const destinations=new Set(base.records.filter(r=>r.kind==='web').map(r=>r.destination))
  const previous=new Set(base.records.map(r=>JSON.stringify([r.kind,r.value])))
  const seen=new Set()
  for(const record of candidate.records) {
    const {file,line,field,kind,destination}=record
    if(known.has(key(record))||seen.has(key(record))) continue
    seen.add(key(record))
    const why=kind==='web'?(destinations.has(destination)?'web-form-or-location':'web-destination'):kind
    const scope=previous.has(JSON.stringify([kind,record.value]))?'new location':'new spelling'
    report('risk','new-'+why,file,line,[field,scope].filter(Boolean).join(' '))
  }
  const current=new Set(candidate.records.map(key))
  const removed=base.records.filter(r=>r.kind==='web'&&!current.has(key(r)))
  if(removed.length) report('note','previous-web-form','',0,'Check removals and replacements in the raw diff, especially disclosures')
  for(const r of new Set([...candidate.assets.keys(),...base.assets.keys()])) {
    if(candidate.assets.get(r)!==base.assets.get(r)) report('review','asset-change',r,0,'Check the portal before changing approved assets')
  }
  const v=candidate.manifest.version, old=base.manifest.version
  if(v===old) report('review','same-version',manifest)
  else if([v,old].every(s=>typeof s==='string'&&/^\d+\.\d+\.\d+$/.test(s))) {
    const a=v.split('.').map(Number),b=old.split('.').map(Number)
    if(a.map((x,i)=>x-b[i]).find(Boolean)<0) report('review','lower-version',manifest)
  } else report('review','version-manual',manifest,0,'Check version order manually')
}
export function review(folder,{live,update=false,inventory=false}={}) {
  const candidate=inspect(folder)
  const {findings,files,bytes,records}=candidate
  const report=(level,id,file='',line=0,message='')=>findings.push({level,id,file,line,message})
  let comparison='first listing'
  if (live || update) {
    comparison='unverified'
    if(!live || !fs.existsSync(live) || path.resolve(live)===path.resolve(folder)) report('incomplete','live-required')
    else {
      const base=inspect(live)
      if(!base.manifest.name || base.manifest.name!==candidate.manifest.name ||
         base.findings.some(f=>['unsafe-entry','outside','oversize','unreadable','lfs-pointer'].includes(f.id)))
        report('incomplete','baseline-invalid','',0,'Confirm plugin identity and a complete readable live snapshot')
      else {
        compare(candidate,base,report)
        comparison='compared to supplied snapshot '+(base.manifest.version??'(version unknown)')
      }
    }
  }
  if(findings.some(f=>f.id==='unreadable'||f.id==='oversize'||f.id==='unsafe-entry')) report('incomplete','partial-scan')
  if(records.some(r=>r.kind==='web'&&!/^(?:README|CHANGELOG|LICEN[SC]E)(\..+)?$/i.test(r.file)&&r.file!==manifest))
    report('review','web-outside-listing','',0,'Check ongoing disclosure and future update risk')
  if(inventory) {
    const byFile=new Map()
    for(const r of records) {
      if(r.field) continue
      const group=byFile.get(r.file)??new Set()
      group.add(r.kind)
      byFile.set(r.file,group)
    }
    for(const [file,kinds] of byFile) report('note','address-inventory',file,0,[...kinds].join(', '))
  }
  const counts={}
  for(const f of findings) counts[f.level]=(counts[f.level]||0)+1
  const exitCode=counts.block?1:counts.incomplete?2:counts.risk?3:0
  return {files,bytes,comparison,counts,findings,exitCode}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const {values,positionals}=parseArgs({allowPositionals:true,options:{inventory:{type:'boolean'},live:{type:'string'},update:{type:'boolean'},json:{type:'boolean'}}})
    if(positionals.length!==1 || values.live==='') throw Error('Usage: node preflight.mjs FOLDER [--update --live PUBLISHED_FOLDER] [--json] [--inventory]')
    const result=review(positionals[0],values)
    if (values.json) console.log(JSON.stringify(result,null,2))
    else {
      for(const f of result.findings) console.log(JSON.stringify([f.level,f.id,f.file,f.line||'',f.message]))
      const {files,bytes,comparison,counts,exitCode}=result
      console.log(JSON.stringify({files,bytes,comparison,counts,exitCode}))
      console.log('Local checks only. Verify remaining checks and portal status separately.')
    }
    process.exitCode=result.exitCode
  } catch(e) {console.error(JSON.stringify({error:e.message,exitCode:2}));process.exitCode=2}
}
