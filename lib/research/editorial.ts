import raw from '@/data/research/editorial/registry.v1.json'
import type { ResearchRegistry } from './editorial-policy.mjs'
export * from './editorial-policy.mjs'
export const editorialRegistry = raw as ResearchRegistry
