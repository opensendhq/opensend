import type { EmlTookStep } from '@/types/interfaces/site-tool-eml-viewer'

export const EML_HOUR_MINUTES: number = 60

export const EML_MINUTE_MILLISECONDS: number = 60_000

export const EML_TOOK_STEPS: EmlTookStep[] = [
  { size: 86_400, unit: 'd' },
  { size: 3600, unit: 'h' },
  { size: 60, unit: 'min' },
  { size: 1, unit: 's' },
]
