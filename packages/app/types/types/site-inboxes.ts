import type { DashboardThreadItem } from '@/types/interfaces/dashboard-threads'

export type SiteInboxesThread = Omit<DashboardThreadItem, 'active' | 'matchedEmailId' | 'state'>
