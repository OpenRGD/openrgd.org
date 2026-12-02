import { editorialRegistry, isReleased, paperUrl, siteFor, type ResearchStudy } from '@/lib/research/editorial'
export default function ResearchPublicationMeta({study}:{study:ResearchStudy}) {
  const series=editorialRegistry.series.find(s=>s.id===study.series_id)
  const tags=editorialRegistry.taxonomy.terms.filter(t=>[...study.topic_ids,...study.method_ids].includes(t.id))
  const released=isReleased(study)
  return <section className="blog-note" aria-label="Scientific publication metadata">
    <span>{series?.titles.en} · {study.study_id} · v{study.version}</span>
    <p>{released?'Research release':'Public working-paper candidate — editorial release pending'} · {study.peer_reviewed?'Peer reviewed':'Not peer reviewed'} · {study.physical_validation?'Physical evidence reported':'No physical validation'}</p>
    <p>{tags.map(t=><a key={t.id} href={'/research/publications?topic='+t.id} style={{display:'inline-block',marginRight:'1rem',marginTop:'.5rem'}}>{t.labels.en}</a>)}</p>
    <p><a href={paperUrl(study)}>Technical manuscript (exact Git commit)</a> · <a href="/research/publications">Research series</a></p>
    {study.affinities.length>0&&<><span>Proposed cross-disciplinary perspectives — not published articles</span>{study.affinities.map(a=><p key={a.site}><strong>{siteFor(editorialRegistry,a.site)?.name}:</strong> {a.perspective}</p>)}</>}
  </section>
}
