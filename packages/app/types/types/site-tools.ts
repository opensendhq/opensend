import type { SiteToolFindingKinds, SiteToolIds } from '@/types/interfaces/site-tools'

export type SiteToolId = SiteToolIds[keyof SiteToolIds]

export type SiteToolFindingKind = SiteToolFindingKinds[keyof SiteToolFindingKinds]
