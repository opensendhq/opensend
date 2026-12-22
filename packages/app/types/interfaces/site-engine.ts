import type { SiteEngineSpeaker } from '@/types/types/site-engine'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { ComponentType } from 'react'

export interface SiteEngineSpeakers {
  ENGINE: 'engine'
  SERVER: 'server'
  NOTE: 'note'
}

export interface SiteEngineLine {
  id: string
  by: SiteEngineSpeaker
  icon: ComponentType<ToneIconProps>
  text: () => string
}

export interface SiteEngineRecord {
  type: string
  host: string
  value: string
  line: string
}

export interface SiteEngineStepIds {
  PORT: 'port'
  NAME: 'name'
  CHOOSE: 'choose'
  DOMAIN: 'domain'
}
