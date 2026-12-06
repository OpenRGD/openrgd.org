import {WorkStatus} from '@/components/work-page'
import {knowledgeStatus,knowledgeGroup,knowledgeSourceHref} from '@/lib/research/knowledge-status'

const labels:Record<string,string>={
 CONTRACT_CANDIDATE:'CONTRACT CANDIDATE',
 SOURCE_LAB_CANDIDATE:'SOURCE LAB · CANDIDATE',
 MERGED_SOURCE_CANDIDATE:'MERGED SOURCE · CANDIDATE',
 SOFTWARE_BASELINE:'SOFTWARE BASELINE'
}
export function KnowledgeStatusLink(){
 return <p className="content-note">The <a href="/architecture#knowledge-status">selected public architecture evidence</a> and <a href="/research#knowledge-status">research status</a> were reviewed on <time dateTime={knowledgeStatus.reviewed_at}>{knowledgeStatus.reviewed_at}</time>. <a href="/research/knowledge-status.json">Machine-readable snapshot (JSON)</a>. This is not a new standard release.</p>
}
export function KnowledgeStatusSection({group}:{group:'architecture'|'research'}){
 const rows=knowledgeGroup(group)
 return <section id="knowledge-status" className="shell content-section">
  <div className="content-section-head"><p className="kicker">PUBLIC SOURCE RECONCILIATION · <time dateTime={knowledgeStatus.reviewed_at}>{knowledgeStatus.reviewed_at}</time></p>
  <h2>{group==='architecture'?'Implementation and contract boundaries':'Selected research and implementation evidence'}</h2></div>
  <p className="content-note">Selected, source-pinned snapshot, not a live operational dashboard or exhaustive inventory. Open drafts, merged source and software baselines are distinct. Source review is not independent reproduction, a normative adoption, or a hardware authorization.</p>
  <div className="content-card-grid">
   {rows.map(r=><article className="content-card" key={r.id} id={'knowledge-'+r.id}>
    <WorkStatus label={labels[r.maturity]} tone={r.maturity==='SOFTWARE_BASELINE'?'implemented':'candidate'}/>
    <h3>{r.title}</h3>
    <p>{r.summary}</p>
    <p><strong>Evidence boundary.</strong> {r.limit}</p>
    <p><a href={r.related}>Related reference →</a></p>
    {r.sources.map(s=><p key={s.repository+s.commit+s.path}><a href={knowledgeSourceHref(s)} target="_blank" rel="noreferrer">{s.repository} · {s.commit.slice(0,8)} ↗</a><br/><small>{s.branch_state==='MAIN'?'Owner main at review':'Open draft PR at review'}{s.pull_request?' #'+s.pull_request:''}</small></p>)}
   </article>)}
  </div>
  <p className="content-note"><a href="/research/knowledge-status.json">Read the exact review manifest (JSON) →</a> · <a href="/releases">Independent release axes →</a></p>
 </section>
}
