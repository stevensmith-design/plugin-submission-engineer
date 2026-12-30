import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {review} from './preflight.mjs'

const meta={name:'sample-guide',description:'Review a guide',author:{name:'Sample'},license:'MIT',version:'1.0.0'}
const manifest='.claude-plugin/plugin.json'
const main='skills/sample/SKILL.md'
const prose='Read the guide before preparing a design. '.repeat(8)
function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'submission-check-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  function write(name,value) {
    const file=path.join(dir,name)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,typeof value==='object'&&!Buffer.isBuffer(value)?JSON.stringify(value):value)
  }
  write(manifest,meta)
  write('README.md',prose)
  write(main,'A plain explanation.')
  return {dir,write,run:options=>review(dir,options)}
}
function matches(r,id){return r.findings.filter(f=>f.id===id)}
for (const [name,s] of Object.entries({
  'ordinary fence':'\x60\x60\x60json\n{}\n\x60\x60\x60',
  'long fence':'\x60\x60\x60\x60\n\x60\x60\x60\n\x60\x60\x60\x60',
  'quoted tilde':'> ~~~json\n> {}\n> ~~~',
  'list fence':'- first\n\n  ~~~\n  value\n  ~~~',
  'list indent':'- first\n\n      value',
  'leading tab':'\tfirst line',
  'leading spaces':'    first line'
})) test(name,t=>{
  const p=fixture(t)
  p.write(main,s)
  assert.equal(matches(p.run(),'code-block').length,1)
  p.write(main,'- One\n  - Two\n\nUse \x60inline\x60 formatting. Give a formatted reply.')
  assert.equal(p.run().exitCode,0)
})
test('missing listing information and invalid URL',t=>{
  const p=fixture(t)
  fs.unlinkSync(path.join(p.dir,'README.md'))
  p.write(manifest,{name:'test',supportUrl:'http://example.org'})
  for(const k of ['readme-missing','metadata','license','name','listing-url'])assert.ok(matches(p.run(),k).length)
  p.write('README.md','short\n\n~~~\n'+prose+'\n~~~')
  assert.equal(matches(p.run(),'readme-short').length,1)
})
test('malformed manifest and small PNG are reported',t=>{
  const p=fixture(t)
  p.write(manifest,'{')
  assert.equal(matches(p.run(),'manifest-invalid').length,1)
  p.write(manifest,{...meta,icon:'./tiny.png'})
  p.write('tiny.png',Buffer.from('tiny'))
  assert.equal(matches(p.run(),'png-header').length,1)
})
test('untrusted paths are skipped',t=>{
  const outer=fixture(t),p=fixture(t)
  const outside=path.join(outer.dir,'other.md')
  outer.write('other.md','SessionStart and private text')
  fs.symlinkSync(outside,path.join(p.dir,'alias.md'))
  p.write(manifest,{...meta,icon:'../other.png',skills:['../other']})
  const r=p.run()
  for(const k of ['unsafe-entry','icon-path','component-path'])assert.equal(matches(r,k).length,1)
  assert.equal(matches(r,'policy-example').length,0)
  assert.ok(!JSON.stringify(r).includes('private text'))
})
test('prose, commands and link patterns',t=>{
  const p=fixture(t)
  p.write(main,'[label](./has space.md)\ndata:image/png;base64,AAAA\nrun scripts/check.sh\nuv run test.py\nnode test.js\n@import url(https://example.org)\nSessionStart')
  const r=p.run()
  for(const k of ['link-syntax','embedded-image','execution','remote-load','policy-example'])assert.ok(matches(r,k).length)
  assert.equal(matches(r,'execution').length,3)
})
test('baseline missing or wrong plugin',t=>{
  const a=fixture(t),b=fixture(t)
  assert.equal(a.run({update:true}).exitCode,2)
  assert.equal(a.run({live:a.dir}).exitCode,2)
  assert.equal(a.run({live:path.join(a.dir,'missing')}).exitCode,2)
  b.write(manifest,{...meta,name:'other'})
  assert.equal(a.run({live:b.dir}).exitCode,2)
})
test('address destination, punctuation, location and manifest fields',t=>{
  const base=fixture(t),p=fixture(t),link='https://example.org/docs'
  base.write('README.md',prose+link+'.')
  base.write(manifest,{...meta,supportUrl:link})
  p.write(manifest,{...meta,version:'1.0.1',documentationUrl:link})
  const run=()=>p.run({live:base.dir})
  for(const value of ['[Help]('+link+').',link,link+'/',link+'?q=1',link+'#test','https://example.org/Docs']) {
    p.write('README.md',prose+value)
    assert.ok(run().findings.some(f=>f.file==='README.md'&&f.id.startsWith('new-web')),value)
  }
  p.write('README.md',prose+link+'.')
  p.write('CHANGELOG.md',link+'.')
  const r=run()
  assert.ok(r.findings.some(f=>f.file===manifest&&f.message.startsWith('/documentationUrl ')))
  assert.ok(r.findings.some(f=>f.file==='CHANGELOG.md'&&f.id==='new-web-form-or-location'))
})
test('unchanged code is checked and relative links are compared',t=>{
  const a=fixture(t),b=fixture(t)
  for(const p of [a,b])p.write(main,'~~~\nabc\n~~~')
  b.write('NOTICE.md','[Guide](./README.md) DESIGN/tokens.json name@example.com')
  const r=b.run({live:a.dir})
  for(const k of ['code-block','new-relative','new-dotted','new-at'])assert.ok(matches(r,k).length)
  assert.equal(r.exitCode,3)
})
test('camera and design measurements are not domains',t=>{
  const a=fixture(t),b=fixture(t)
  b.write(main,'f/1.4, 0.04em, −0.03em, 1.0.1')
  assert.equal(b.run({live:a.dir}).exitCode,0)
})
test('non-numeric versions are not auto-ordered',t=>{
  const a=fixture(t),b=fixture(t)
  b.write(manifest,{...meta,version:'1.1.0-beta'})
  assert.equal(matches(b.run({live:a.dir}),'version-manual').length,1)
  b.write(manifest,{...meta,version:'0.9.9'})
  assert.equal(matches(b.run({live:a.dir}),'lower-version').length,1)
})

test('malformed license value cannot interrupt inspection',t=>{
  const p=fixture(t)
  p.write(manifest,{...meta,license:{trim:'bad'}})
  assert.equal(matches(p.run(),'license').length,1)
})
test('a baseline containing a link is never treated as complete',t=>{
  const a=fixture(t),b=fixture(t)
  fs.symlinkSync(path.join(a.dir,'README.md'),path.join(b.dir,'alias.md'))
  assert.equal(a.run({live:b.dir}).exitCode,2)
})

test('first listing flags both prose occurrences and clears the revised wording',t=>{
  const p=fixture(t)
  p.write('README.md','# Plugin Submission Engineer\n\nPrepare a public Claude plugin listing or work out why a submission failed. '+prose)
  p.write(main,'---\nname: sample\ndescription: Guide public Claude plugin directory submissions.\n---')
  const before=p.run()
  assert.equal(before.exitCode,3)
  assert.deepEqual(matches(before,'command-prefix').map(f=>[f.file,f.line]),[['README.md',3],[main,3]])
  p.write('README.md','# Plugin Submission Engineer\n\nPrepare a listing for Claude’s public plugin directory or work out why a submission failed. '+prose)
  p.write(main,'---\nname: sample\ndescription: Guide submissions to the public plugin directory for Claude.\n---')
  assert.equal(p.run().exitCode,0)
})
test('command wording includes manifest values, wrapped prose and unchanged references',t=>{
  const a=fixture(t),b=fixture(t)
  const ref='skills/sample/references/guide.md'
  for(const p of [a,b]) {
    p.write(ref,'Overview\r\nCLAUDE  \r\n  Plugin directory')
    p.write(manifest,{...meta,description:'claude  plugin overview'})
  }
  const r=b.run({live:a.dir})
  assert.deepEqual(matches(r,'command-prefix').map(f=>[f.file,f.line]),[[manifest,1],[ref,2]])
  assert.equal(r.exitCode,3)
  b.write(manifest,meta)
  b.write(ref,'Claude plugins, a plugin for Claude, the .claude-plugin folder and a nonClaude plugin.')
  assert.equal(b.run().exitCode,0)
})
test('explicit policy examples warrant a decision, even in listing prose',t=>{
  const p=fixture(t)
  for(const example of ['npm','git clone project','SessionStart','CLAUDE.md','--allowedTools','$TOKEN','.mcp.json','&#39;','window.top','[help](a b)']) {
    p.write('README.md',prose+example)
    assert.equal(p.run().exitCode,3,example)
  }
  p.write('README.md',prose+'https://example.org/help')
  assert.equal(p.run().exitCode,0)
  p.write(main,'No install required.')
  assert.equal(matches(p.run(),'context-wording').length,1)
  assert.equal(p.run().exitCode,0)
})
