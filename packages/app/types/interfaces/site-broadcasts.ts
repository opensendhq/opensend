import type { SiteBroadcastsReader } from '@/types/types/site-broadcasts'

export interface SiteBroadcastsSteps {
  DRAFT: 'draft'
  TEST: 'test'
  SEND: 'send'
  CHANGE: 'change'
  AGAIN: 'again'
}

export interface SiteBroadcastsReaders {
  ADA: 'ada'
  GRACE: 'grace'
}

export interface SiteBroadcastsReaderEntry {
  id: SiteBroadcastsReader
  name: string
  plan: string | null
  values: Record<string, string>
}
