import { standardMetadata } from '@/lib/seo/provenance'
import SiteHeader from '@/components/site-header'
import SiteFooter from '@/components/site-footer'
import directory from '@/data/ecosystem/directory.v1.json'

const url = 'https://openrgd.org/ecosystem'
const title = 'The OpenRGD Ecosystem'
const description = 'Explore OpenRGD and related robotics initiatives, from semantic standards and applied research to world action models, embodiment and evidence.'

export const metadata = standardMetadata({title, description, canonicalPath: '/ecosystem'})

const groups = [
  { key: 'foundation', title: 'Standard, laboratory and research context', label: '01 / Foundations' },
  { key: 'wam', title: 'World Action Models: three complementary perspectives', label: '02 / Knowledge, research and execution' },
  { key: 'specialist', title: 'Specialist research directions', label: '03 / Research' },
  { key: 'resources', title: 'Terminology and compliance research', label: '04 / Resources' },
]
const kindLabels: Record<string, string> = {site: 'Project site', overview: 'Research overview', archive: 'Research archive', source: 'Source repository'}
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'CollectionPage', '@id': url + '#webpage', url, name: title, description, inLanguage: 'en', isPartOf: {'@id':'https://openrgd.org/#website'}, about: {'@id':'https://openrgd.org/#organization'}, mainEntity: {'@id':url+'#directory'}, significantLink: directory.entries.map(entry => entry.url) },
    { '@type': 'ItemList', '@id':url+'#directory', name: 'OpenRGD ecosystem resources', numberOfItems: directory.entries.length, itemListElement: directory.entries.map((entry,index) => ({'@type':'ListItem',position:index+1,name:entry.name,url:entry.url})) },
  ],
}

export default function EcosystemPage() {
  return (
    <main className="content-page">
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(graph).replace(/</g, '\\u003c')}} />
      <section className="content-hero shell">
        <p className="kicker">OPENRGD / ECOSYSTEM</p>
        <h1>The OpenRGD Ecosystem</h1>
        <p>From machine-readable robot descriptions to physical evidence: discover the projects and research directions that explore different parts of cognitive embodiment.</p>
        <div className="content-actions">
          <a className="button primary" href="https://italiarobotica.it/lab">Explore applied research ↗</a>
          <a className="button ghost" href="/governance">Understand OpenRGD governance</a>
        </div>
      </section>
      <section className="shell content-split">
        <article>
          <p className="kicker">TECHNICAL FOUNDATION</p>
          <h2>One standard, distinct responsibilities.</h2>
          <p>OpenRGD provides a technical vocabulary and reference tooling for describing embodied systems. Research initiatives can explore complementary questions without transferring normative authority or physical execution permission to the website.</p>
        </article>
        <article>
          <p className="kicker">INSTITUTIONAL &amp; APPLIED RESEARCH</p>
          <h2>From models to the laboratory.</h2>
          <p>Italia Robotica supplies the institutional and applied-research context for robot platforms, hands-on work and evidence. The laboratory, individual research archives and canonical software sources have distinct publication and validation responsibilities.</p>
          <a href="https://italiarobotica.it/lab" className="button ghost">Italia Robotica Lab ↗</a>
        </article>
      </section>
      {groups.map(group => (
        <section key={group.key} className="shell content-section" aria-labelledby={'ecosystem-'+group.key}>
          <div className="content-section-head">
            <p className="kicker">{group.label}</p>
            <h2 id={'ecosystem-'+group.key}>{group.title}</h2>
          </div>
          <div className="content-card-grid">
            {directory.entries.filter(entry => entry.group === group.key).map(entry => (
              <a className="content-card" key={entry.key} href={entry.url}>
                <span className="kicker">{kindLabels[entry.kind]}</span>
                <h3>{entry.name} ↗</h3>
                <p>{entry.en}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
      <section className="shell content-cta">
        <h2>Read the source. Keep the boundaries.</h2>
        <p className="content-prose">This directory is an informational navigation aid, not a list of legal members, sponsors or certified products. Each linked resource retains its own editorial, technical and scientific authority. Research candidates do not become accepted results through a link.</p>
        <div className="content-actions">
          <a className="button primary" href="/research">Research at OpenRGD</a>
          <a className="button ghost" href="/about">About the project</a>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
