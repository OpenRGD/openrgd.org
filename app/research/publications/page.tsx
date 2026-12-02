import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import { standardMetadata } from '@/lib/seo/provenance'
import { editorialRegistry, publicStudies, reviewStudies, paperUrl, siteFor } from '@/lib/research/editorial'
export async function generateMetadata({searchParams}:{searchParams:Promise<{topic?:string|string[]}>}) {
  const {topic}=await searchParams
  const indexable=!topic && publicStudies(editorialRegistry,'openrgd').length>0
  return standardMetadata({title:'Research Publications',description:'Versioned OpenRGD research series, reviewed working papers and scientific topics.',canonicalPath:'/research/publications',robots:{index:indexable,follow:true}})
}
export default async function PublicationsPage({searchParams}:{searchParams:Promise<{topic?:string|string[]}>}) {
  const {topic}=await searchParams
  const active=typeof topic==='string'?topic:null
  const releases=publicStudies(editorialRegistry,'openrgd',active)
  const reviews=reviewStudies(editorialRegistry,'openrgd',active)
  const candidates=[...publicStudies(editorialRegistry,'openrgd'),...reviewStudies(editorialRegistry,'openrgd')]
  const tags=editorialRegistry.taxonomy.terms.filter(t=>candidates.some(s=>[...s.topic_ids,...s.method_ids].includes(t.id)))
  return <main className="content-page"><SiteHeader/>
    <section className="content-hero shell"><p className="kicker">OPENRGD · RESEARCH SERIES</p><h1>Research publications</h1><p>One study identity, a versioned scientific record and an explicit evidence boundary. Cross-disciplinary perspectives do not imply republication.</p></section>
    <section className="shell content-section"><div className="content-section-head"><p className="kicker">SCIENTIFIC TOPICS</p><h2>Explore by topic or method.</h2></div>
      <nav aria-label="Research topic filters" className="work-copy" style={{display:'flex',gap:'1rem',flexWrap:'wrap'}}><a href="/research/publications" aria-current={!active?'page':undefined}>All topics</a>{tags.map(t=><a key={t.id} href={'/research/publications?topic='+t.id} aria-current={active===t.id?'page':undefined}>{t.labels.en}</a>)}</nav>
    </section>
    <section className="shell content-section"><div className="content-section-head"><p className="kicker">RELEASED STUDIES</p><h2>Scientific releases</h2></div>
      {releases.length?<div className="content-card-grid">{releases.map(s=><a key={s.study_id} className="content-card" href={s.canonical_path}><p className="kicker">{s.study_id} · v{s.version}</p><h3>{s.title}</h3><p>{s.subtitle}</p></a>)}</div>:<p>No approved scientific releases match this selection.</p>}
    </section>
    {reviews.length>0&&<section className="shell content-section"><div className="content-section-head"><p className="kicker">PUBLIC REVIEW · NOT RELEASED</p><h2>Working-paper candidates</h2></div><div className="content-card-grid">{reviews.map(s=><article key={s.study_id} className="content-card"><p className="kicker">{s.study_id} · v{s.version}</p><h3>{s.title}</h3><p>{s.subtitle}</p><p>Editorial release and reuse terms pending. {s.peer_reviewed?'Peer reviewed':'Not peer reviewed'}.</p><p><a href={paperUrl(s)}>Review technical manuscript</a></p><p><a href={s.canonical_path}>Review editorial preview</a></p>{s.affinities.map(a=><p key={a.site}><strong>{siteFor(editorialRegistry,a.site)?.name}:</strong> proposed follow-up</p>)}</article>)}</div></section>}
    <section className="shell content-section"><div className="content-section-head"><p className="kicker">RESEARCH SERIES</p><h2>Versioned collections</h2></div><div className="content-card-grid">{editorialRegistry.series.filter(s=>s.custodian_site==='openrgd').map(s=><article key={s.id} className="content-card"><h3>{s.titles.en}</h3><p>{s.description}</p></article>)}</div></section>
    <SiteFooter/></main>
}
