import type { SiteMovesWay } from '@/types/types/site-moves'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { ComponentType } from 'react'

export interface SiteMovesWays {
  IMPORT: 'import'
  SCRIPT: 'script'
  FILE: 'file'
  HAND: 'hand'
  AGAIN: 'again'
  ADDRESS: 'address'
  RECORD: 'record'
  SETTING: 'setting'
  CALL: 'call'
  CALLS: 'calls'
  NONE: 'none'
}

export interface SiteMovesWayFace {
  label: () => string
  icon?: ComponentType<ToneIconProps>
}

export interface SiteMovesRow {
  id: string
  label: () => string
  ways: SiteMovesWay[]
}

export interface SiteMovesWayProps {
  way: string
}
