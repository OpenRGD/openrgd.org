// Candidate static editorial projection, not a CMS authorization or publication writer.
// Release decisions must originate in an owner-reviewed immutable publication.
export const siteFor = (registry, code) => registry.sites.find(s => s.code === code) ?? null
export const studyForPath = (registry, path) => registry.studies.find(s => s.canonical_path === path && s.canonical_site === 'openrgd') ?? null
export const paperUrl = study => 'https://github.com/' + study.technical_reference.repository + '/blob/' + study.technical_reference.commit + '/' + study.technical_reference.path
export const canonicalUrl = (registry, study) => (siteFor(registry, study.canonical_site)?.origin ?? '') + study.canonical_path
const validDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value))
export function isReleased(study, now = Date.now()) {
  const r = study.release
  return r.status === 'released' &&
    study.attribution.status === 'approved' && study.attribution.display_name.trim().length > 0 &&
    study.reuse_license.status === 'approved' && !!study.reuse_license.granted_spdx &&
    validDate(r.approved_at) && validDate(r.published_at) &&
    Date.parse(r.approved_at) <= Date.parse(r.published_at) && Date.parse(r.published_at) <= now
}
export function isPublicReview(study) {
  return study.release.status === 'review_ready' && study.release.public_review === true &&
    study.technical_reference.visibility === 'public_review_material'
}
export function publicStudies(registry, site, topic = null, now = Date.now()) {
  // Affinities are not publication grants, and never broaden this site filter.
  return registry.studies.filter(s => s.canonical_site === site && isReleased(s, now) &&
    (!topic || [...s.topic_ids, ...s.method_ids].includes(topic)))
}
export function reviewStudies(registry, site, topic = null) {
  return registry.studies.filter(s => s.canonical_site === site && isPublicReview(s) &&
    (!topic || [...s.topic_ids, ...s.method_ids].includes(topic)))
}
export function listedBlogPath(registry, path, now = Date.now()) {
  const s = studyForPath(registry, path)
  return !s || isReleased(s, now)
}
export function browsableBlogPath(registry, path, now = Date.now()) {
  const s = studyForPath(registry, path)
  return !s || isReleased(s, now) || isPublicReview(s)
}
export function validateEditorialRegistry(r) {
  const require = (ok, reason) => { if (!ok) throw new Error(reason) }
  const unique = (values, reason) => require(values.length === new Set(values).size, reason)
  const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  require(r.profile === 'research-editorial-v1-candidate' && r.taxonomy.id === 'research-topics', 'profile')
  unique(r.sites.map(s => s.code), 'site codes')
  const expectedOrigins = {openrgd:'https://openrgd.org', italiarobotica:'https://italiarobotica.it', robotchronograf:'https://robotchronograf.org'}
  require(r.sites.length === 3 && r.sites.every(s => expectedOrigins[s.code] === s.origin), 'site origins')
  require(r.taxonomy.custodian_site === 'openrgd', 'taxonomy custody')
  unique(r.taxonomy.terms.map(t => t.id), 'term ids')
  for (const t of r.taxonomy.terms) require(slug.test(t.id) && ['subject','method'].includes(t.facet) && t.labels.en.trim() && t.labels.it.trim(), 'term labels')
  const terms = new Map(r.taxonomy.terms.map(t => [t.id,t]))
  unique(r.series.map(s => s.id), 'series ids')
  unique(r.series.map(s => s.code), 'series codes')
  for (const s of r.series) require(slug.test(s.id) && /^[A-Z][A-Z0-9]+$/.test(s.code) && !!siteFor(r,s.custodian_site), 'series scope')
  unique(r.studies.map(s => s.study_id), 'study ids')
  unique(r.studies.map(s => s.canonical_site + ':' + s.canonical_path), 'canonical path')
  const ids = new Set(r.studies.map(s => s.study_id))
  for (const s of r.studies) {
    const series = r.series.find(x => x.id === s.series_id)
    require(series && new RegExp('^'+series.code+'-RS-[0-9]{3,}$').test(s.study_id), 'study id / series')
    require(/^\d+\.\d+\.\d+$/.test(s.version), 'version')
    require(siteFor(r,s.canonical_site) && /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.canonical_path), 'canonical path')
    require(['en','it'].includes(s.language) && s.title.trim(), 'title/language')
    require(s.topic_ids.length > 0 && s.method_ids.length > 0, 'tag minimum')
    unique([...s.topic_ids,...s.method_ids],'duplicate tag')
    require(s.topic_ids.every(x=>terms.get(x)?.facet==='subject') && s.method_ids.every(x=>terms.get(x)?.facet==='method'),'unknown/wrong facet')
    require(['exploratory_working_paper','technical_report','experimental_report','replication','review'].includes(s.scientific_status) && typeof s.peer_reviewed==='boolean' && typeof s.physical_validation==='boolean','scientific status')
    require(Array.isArray(s.evidence_types) && s.evidence_types.length > 0 && s.evidence_types.every(x=>['documentary_research','offline_conformance','synthetic_fixture','operator_reported','measured_physical','replicated_independent','simulation','formal_analysis'].includes(x)),'evidence kinds')
    const p=s.technical_reference
    require(/^(OpenRGD|RobotChronograf|italiarobotica)\/[A-Za-z0-9._-]+$/.test(p.repository) && /^[a-f0-9]{40}$/.test(p.commit) && /^[a-zA-Z0-9._/-]+$/.test(p.path) && !p.path.startsWith('/') && !p.path.split('/').some(v=>v==='..'||v==='.'||!v) && !/private|archive|benchmark-reference/i.test(p.path) && ['public_review_material','public_release'].includes(p.visibility),'technical reference')
    unique(s.affinities.map(a=>a.site),'affinity duplicate')
    for (const a of s.affinities) require(a.site!==s.canonical_site && !!siteFor(r,a.site) && a.state==='proposed_follow_up' && a.perspective.trim() && a.topic_ids.length>0 && a.topic_ids.every(t=>s.topic_ids.includes(t)),'affinity not publication')
    unique(s.related_studies.map(x=>x.type+':'+x.target_study_id),'relation duplicate')
    for (const a of s.related_studies) require(ids.has(a.target_study_id)&&a.target_study_id!==s.study_id&&['extends','replicates','applies','method_of','comments_on','corrects'].includes(a.type),'study relation')
    require(['review_ready','released','withdrawn','draft'].includes(s.release.status),'release state')
    if(s.release.status==='released') require(isReleased(s,Infinity) && s.technical_reference.visibility==='public_release','release prerequisites')
    else if(s.release.status==='review_ready'||s.release.status==='draft') require(s.release.published_at===null && s.release.approved_at===null,'unreleased date')
    require(typeof s.release.public_review==='boolean' && (s.release.status!=='draft'||s.release.public_review===false),'review visibility')
  }
  return {studies:r.studies.length,terms:r.taxonomy.terms.length,series:r.series.length,sites:r.sites.length}
}
