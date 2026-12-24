import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(path, 'utf8')
const data = JSON.parse(read('data/ecosystem/directory.v1.json'))
assert.equal(data.version, 1)
assert.ok(data.entries.length >= 6)
assert.equal(new Set(data.entries.map(e => e.key)).size, data.entries.length)
assert.equal(new Set(data.entries.map(e => e.url)).size, data.entries.length)
const admitted = new Set(['openrgd.org','italiarobotica.it','paky.dev','worldactionmodels.org','worldactionmodel.org','wam.run','bodyschema.org','simtoreal.org','robotcompliance.eu','github.com'])
for (const e of data.entries) {
  const u = new URL(e.url)
  assert.ok(u.protocol === 'https:' && admitted.has(u.hostname) && !u.username && !u.password && !u.search && !u.hash)
  assert.ok(['foundation','wam','specialist','resources'].includes(e.group))
  assert.ok(['site','overview','archive','source'].includes(e.kind))
  assert.ok([e.key,e.name,e.en,e.it].every(v => typeof v === 'string' && v.trim()))
}
const page = read('app/ecosystem/page.tsx')
assert.match(page, /canonicalPath: '\/ecosystem'/)
assert.match(page, /directory\.entries\.map/)
assert.match(page, /href=\{entry\.url\}/)
assert.match(page, /CollectionPage/)
assert.match(page, /ItemList/)
assert.doesNotMatch(page, /sameAs|parentOrganization|memberOf|Premium Partner|sponsor:/)
assert.equal((read('lib/seo/routes.ts').match(/'\/ecosystem'/g)||[]).length,1)
assert.equal((read('components/site-footer.tsx').match(/href="\/ecosystem"/g)||[]).length,1)
assert.match(read('app/llms.txt/route.ts'), /base \+ '\/ecosystem'/)
console.log('ECOSYSTEM_OK: '+data.entries.length+' public resource references, self canonical and discovery; no membership inference')

assert.equal(data.entries.find(e => e.key === 'compliance')?.url, 'https://robotcompliance.eu/research')
for (const path of ["app/research/robot-chronograf/page.tsx","app/research/rgd-physics/page.tsx","app/research/ethics-decision-trace/page.tsx"]) {
  const source = read(path)
  assert.equal((source.match(/kicker="OPENRGD ECOSYSTEM"/g)||[]).length,1)
  assert.match(source, /href="\/ecosystem"/)
  assert.match(source, /href="https:\/\/italiarobotica\.it\/ecosistema-openrgd"/)
}
console.log('SPECIALIST_CONTEXT_OK: 3 existing research summaries and reviewed Compliance destination')
