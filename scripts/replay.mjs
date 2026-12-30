/** Export historical plugin subtrees into the named directories before running.
 * Image Prompt Engineer, plugin/ : ipe102 b4a8a47, ipe117 85d5bd1, ipe118 c6ca21a.
 * Design Kit, plugin-edition/agentic-design-standards/ : ads215 1a1ddd2,
 * ads216b 517f485, ads217 255b3ca, ads218 5abc3e1.
 * These assertions cover local observations, not the portal's internal algorithm.
 */
import {review} from './preflight.mjs'
import assert from 'node:assert/strict'
import path from 'node:path'
const root=process.argv[2]
assert.ok(root,'Supply the folder containing historical snapshots')
for (const [name,blocks,code] of [['ipe117',20,3],['ipe118',0,0],['ads216b',28,3],['ads217',0,3],['ads218',0,0]]) {
  const live=path.join(root,name.startsWith('ipe')?'ipe102':'ads215')
  const r=review(path.join(root,name),{live,inventory:true})
  const select=id=>r.findings.filter(f=>f.id===id)
  const hits=select('code-block')
  assert.equal(hits.length,blocks,name)
  assert.equal(r.exitCode,code,name)
  if (name==='ipe117') {
    const counts={}
    for(const hit of hits)counts[path.basename(hit.file)]=(counts[path.basename(hit.file)]||0)+1
    assert.deepEqual(counts,{'SKILL.md':8,'examples.md':11,'gpt-image.md':1})
  }
  if (name==='ipe118') assert.equal(select('asset-change').length,0)
  if (name==='ads216b') {
    assert.equal(new Set(hits.map(f=>f.file)).size,15)
    for(const file of ['SKILL','references/edit/apply','references/edit/extract','references/edit/refine','references/review/ai-agentic-readiness']) {
      const target='skills/design-refine/'+file+'.md'
      assert.ok(!hits.some(f=>f.file===target))
      assert.ok(select('address-inventory').some(f=>f.file===target))
    }
  }
  if (name==='ads217') {
    assert.deepEqual(select('new-web-form-or-location').filter(f=>f.file==='README.md').map(f=>f.line),[42,52])
    assert.ok(select('new-relative').length)
    assert.ok(select('new-dotted').some(f=>f.file==='skills/ui-design-system/SKILL.md'&&f.line===7))
  }
  console.log(name,JSON.stringify({blocks,exit:r.exitCode,risks:r.counts.risk||0,review:r.counts.review||0}))
}
