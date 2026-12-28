import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export const SITE_FEATURES_TONES: Record<string, FeatureTone> = {
  'email-api': FEATURE_TONES.BLUE,
  inbound: FEATURE_TONES.BLUE,
  inboxes: FEATURE_TONES.BLUE,
  webhooks: FEATURE_TONES.BLUE,
  metrics: FEATURE_TONES.BLUE,
  domains: FEATURE_TONES.BLUE,
  smtp: FEATURE_TONES.BLUE,
  logs: FEATURE_TONES.BLUE,
  'command-line': FEATURE_TONES.BLUE,
  templates: FEATURE_TONES.AMBER,
  'api-keys': FEATURE_TONES.AMBER,
  broadcasts: FEATURE_TONES.GREEN,
  audiences: FEATURE_TONES.GREEN,
  suppressions: FEATURE_TONES.GREEN,
  automations: FEATURE_TONES.VIOLET,
  agents: FEATURE_TONES.VIOLET,
  ask: FEATURE_TONES.VIOLET,
  mcp: FEATURE_TONES.VIOLET,
}

export const siteFeaturesTone = (id: string): FeatureTone =>
  SITE_FEATURES_TONES[id] ?? FEATURE_TONES.NEUTRAL
