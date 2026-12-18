import registry from '@/data/research/knowledge-status.v1.json'
export const knowledgeStatus=registry
export type KnowledgeRecord=(typeof registry.records)[number]
export type KnowledgeSource=KnowledgeRecord['sources'][number]
export function knowledgeSourceHref(s:KnowledgeSource){return 'https://github.com/'+s.repository+'/blob/'+s.commit+'/'+s.path}
export function knowledgeGroup(group:'architecture'|'research'){return registry.records.filter(r=>r.group===group)}
