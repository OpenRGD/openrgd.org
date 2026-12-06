import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const data=JSON.parse(read('data/research/knowledge-status.v1.json'))
const canonical=read('lib/project/canonical-state.ts')
const routes=read('lib/seo/routes.ts')
const hex=/^[0-9a-f]{40}$/
const recordIds=['core-goal-effect','core-identity-trust','core-time-history','evolution','cognition','reality-ingress','peripheral-manager','console','memory','calibration','proprioception','voice','chronograf','wam-research','wam-knowledge','wam-execution']
const publicRepos=new Set(['OpenRGD/openrgd','OpenRGD/rgd-cognition','OpenRGD/rgd-memory','OpenRGD/rgd-calibration','OpenRGD/rgd-reality-ingress','OpenRGD/rgd-periph','OpenRGD/rgd-proprioception','OpenRGD/rgd-voice','OpenRGD/rgd-console','RobotChronograf/chronograf-spec','OpenRGD/worldactionmodel.org','OpenRGD/worldactionmodels.org','OpenRGD/wam.run'])
const allowedMaturity=new Set(['CONTRACT_CANDIDATE','SOURCE_LAB_CANDIDATE','MERGED_SOURCE_CANDIDATE','SOFTWARE_BASELINE'])
function keys(o,expected){assert.deepEqual(Object.keys(o).sort(),expected.sort())}
function source(s){
 keys(s,['repository','commit','path','blob','branch_state',...(s.branch_state==='OPEN_DRAFT'?['pull_request']:[])])
 assert.ok(publicRepos.has(s.repository),'unreviewed or private repo')
 assert.match(s.commit,hex);assert.match(s.blob,hex)
 assert.match(s.path,/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/)
 assert.ok(s.path.split('/').every(x=>x!=='.'&&x!=='..'))
 assert.ok(s.branch_state==='MAIN'||s.branch_state==='OPEN_DRAFT')
 if(s.branch_state==='OPEN_DRAFT')assert.ok(Number.isInteger(s.pull_request)&&s.pull_request>0)
}
function validate(d){
 keys(d,['schema_version','review_id','reviewed_at','scope','status','canonical','records'])
 assert.equal(d.schema_version,'1.0.0');assert.equal(d.review_id,'SEO-0.3C.1')
 assert.equal(d.reviewed_at,'2026-12-06')
 assert.equal(d.scope,'SELECTED_PUBLIC_SOURCE_SNAPSHOT');assert.equal(d.status,'INFORMATIVE_NOT_NORMATIVE')
 const c=d.canonical
 keys(c,['repository','snapshot_sha','snapshot_date','standard_version','standard_maturity','kernel_profile_version','toolchain_version','agent_contracts_version','agent_contracts_maturity','integrity_hash','sources'])
 assert.equal(c.repository,'OpenRGD/openrgd')
 assert.match(c.snapshot_sha,hex)
 assert.ok(canonical.includes("snapshotSha: '"+c.snapshot_sha+"'"))
 assert.ok(canonical.includes("snapshotDate: '"+c.snapshot_date+"'"))
 assert.ok(canonical.includes("integrityHash: '"+c.integrity_hash+"'"))
 assert.equal(c.standard_version,'0.2.0');assert.equal(c.standard_maturity,'Draft')
 assert.equal(c.toolchain_version,'0.1.1');assert.equal(c.kernel_profile_version,'0.1.0')
 assert.equal(c.agent_contracts_version,'0.1.0');assert.equal(c.agent_contracts_maturity,'candidate')
 assert.equal(c.sources.length,3)
 for(const s of c.sources){source(s);assert.equal(s.repository,c.repository);assert.equal(s.commit,c.snapshot_sha);assert.equal(s.branch_state,'MAIN')}
 assert.deepEqual(d.records.map(r=>r.id),recordIds)
 for(const r of d.records){
  keys(r,['id','title','group','maturity','summary','limit','related','sources','normative','operational_authority'])
  assert.ok(['architecture','research'].includes(r.group))
  assert.ok(allowedMaturity.has(r.maturity));assert.equal(r.normative,false);assert.equal(r.operational_authority,false)
  assert.ok(r.title.length>=8&&r.summary.length>=60&&r.limit.length>=60)
  assert.ok(routes.includes("'"+r.related+"'"),'unknown canonical route '+r.related)
  assert.ok(r.sources.length>=1&&r.sources.length<=3)
  for(const s of r.sources)source(s)
  if(r.maturity==='MERGED_SOURCE_CANDIDATE'||r.maturity==='SOFTWARE_BASELINE')assert.ok(r.sources.some(s=>s.branch_state==='MAIN'))
  else assert.ok(r.sources.every(s=>s.branch_state==='OPEN_DRAFT'))
 }
}
validate(data)
const cases=[
 d=>d.status='NORMATIVE',
 d=>d.canonical.standard_version='0.3.0',
 d=>d.canonical.snapshot_sha='a'.repeat(40),
 d=>d.records[0].normative=true,
 d=>d.records[0].operational_authority=true,
 d=>d.records[0].maturity='RELEASED',
 d=>d.records[0].sources[0].commit='main',
 d=>d.records[0].sources[0].repository='OpenRGD/actuators-research',
 d=>d.records[0].sources[0].path='../private',
 d=>d.records[0].sources[0].blob='unknown',
 d=>delete d.records[0].sources[0].pull_request,
 d=>d.records[0].related='/new-unsupported-route',
 d=>d.records[1].id=d.records[0].id,
 d=>d.records[0].limit='',
 d=>d.records[0].sources[0].secret='invalid',
 d=>{d.records[0].sources[0].branch_state='MAIN';delete d.records[0].sources[0].pull_request}
]
for(const mutate of cases){const copy=structuredClone(data);mutate(copy);assert.throws(()=>validate(copy))}
assert.ok(!routes.includes("'/research/knowledge-status.json'"),'JSON endpoint must not expand sitemap')
assert.ok(read('app/research/knowledge-status.json/route.ts').includes("'X-Robots-Tag':'noindex, follow'"))
assert.ok(read('app/architecture/page.tsx').includes('<KnowledgeStatusSection group="architecture"'))
assert.ok(read('app/research/page.tsx').includes('<KnowledgeStatusSection group="research"'))
assert.ok(read('app/llms.txt/route.ts').includes('/research/knowledge-status.json'))
console.log('KNOWLEDGE_STATUS_OK: '+data.records.length+' records; '+(data.records.reduce((n,r)=>n+r.sources.length,0)+data.canonical.sources.length)+' source pins; '+cases.length+' negative controls; no normative/operational promotion')
