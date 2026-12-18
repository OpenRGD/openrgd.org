import {knowledgeStatus} from '@/lib/research/knowledge-status'
export const dynamic='force-static'
export async function GET(){return Response.json(knowledgeStatus,{headers:{'Cache-Control':'public, max-age=300, s-maxage=3600','X-Robots-Tag':'noindex, follow'}})}
