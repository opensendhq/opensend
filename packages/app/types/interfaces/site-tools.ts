import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteLinkCell } from '@/types/interfaces/site'
import type { HomepageIcon } from '@/types/types/homepage'
import type { SiteToolFindingKind, SiteToolId } from '@/types/types/site-tools'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { ReactNode } from 'react'

export interface SiteToolIds {
  BOUNCE_DECODER: 'bounce-decoder'
  DNS_RECORD_HELPER: 'dns-record-helper'
  DMARC_REPORT_VIEWER: 'dmarc-report-viewer'
  DKIM_KEY_GENERATOR: 'dkim-key-generator'
  HTML_EMAIL_CHECKER: 'html-email-checker'
  EML_VIEWER: 'eml-viewer'
  WEBHOOK_SIGNATURE_CHECKER: 'webhook-signature-checker'
  SES_COST_CALCULATOR: 'amazon-ses-cost-calculator'
}

export interface SiteTool {
  id: SiteToolId
  icon: HomepageIcon
  tone: FeatureTone
  title: () => string
  lede: () => string
  searchTitle: () => string
  description: () => string
}

export interface SiteToolCopy {
  id: SiteToolId
  lead: () => string
  rest: () => string
  stepsLead: () => string
  stepsRest: () => string
  steps: HomepageFact[]
  questions: () => FaqEntry[]
  more: () => SiteLinkCell[]
}

export interface SiteToolPageProps {
  copy: SiteToolCopy
  reference?: ReactNode
  children: ReactNode
}

export interface SiteToolPanesProps {
  children: ReactNode
  className?: string
}

export interface SiteToolPaneProps {
  title: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

export interface SiteToolFindingKinds {
  GOOD: 'good'
  WARN: 'warn'
  BAD: 'bad'
  INFO: 'info'
}

export interface SiteToolFinding {
  id: string
  kind: SiteToolFindingKind
  title: string
  line?: ReactNode
  action?: ReactNode
}

export interface SiteToolFindingsProps {
  items: SiteToolFinding[]
  className?: string
}

export interface SiteToolExample {
  id: string
  label: string
}

export interface SiteToolExamplesProps {
  items: SiteToolExample[]
  onPick: (id: string) => void
}
