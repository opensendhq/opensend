import type { SiteMoveKindStates, SiteMoveSides } from '@/types/interfaces/site-move'

export type SiteMoveSide = SiteMoveSides[keyof SiteMoveSides]

export type SiteMoveKindState = SiteMoveKindStates[keyof SiteMoveKindStates]
