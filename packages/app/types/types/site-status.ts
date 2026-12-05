import type { SiteStatusPartKinds, SiteStatusStates } from '@/types/interfaces/site-status'

export type SiteStatusState = SiteStatusStates[keyof SiteStatusStates]

export type SiteStatusPartKind = SiteStatusPartKinds[keyof SiteStatusPartKinds]
