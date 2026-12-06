import type {
  DesignSystemLinksNavLink,
  DesignSystemLinksNavSection,
} from '@/types/interfaces/design-system-links'
import {
  BookOpen,
  ChartLine,
  Code,
  EnvelopeSimple,
  GearSix,
  HardDrives,
  Megaphone,
  PaperPlaneTilt,
  SquaresFour,
  TerminalWindow,
  Tray,
  WebhooksLogo,
} from '@phosphor-icons/react'
import designSystemFontsHref from '@repo/ui/styles/design-system-fonts.css?url'
import type { SegmentedLinkItem } from '@repo/ui/types/interfaces/ui'
import type { LinkDescriptor } from 'react-router'

export const DESIGN_SYSTEM_LINKS: LinkDescriptor[] = [
  { rel: 'stylesheet', href: designSystemFontsHref },
]

export const DESIGN_SYSTEM_LINKS_VIEW_PARAM: string = 'view'

export const DESIGN_SYSTEM_LINKS_VIEW_DEFAULT: string = 'overview'

export const DESIGN_SYSTEM_LINKS_VIEWS: SegmentedLinkItem[] = [
  { value: 'overview', label: 'Overview', href: '?view=overview', icon: SquaresFour },
  { value: 'emails', label: 'Emails', href: '?view=emails', icon: EnvelopeSimple },
  { value: 'metrics', label: 'Metrics', href: '?view=metrics', icon: ChartLine },
  { value: 'settings', label: 'Settings', href: '?view=settings', icon: GearSix },
]

export const DESIGN_SYSTEM_FIGURE_LINK_METAS: Record<string, string> = {
  overview: '4 views',
  emails: '128',
  metrics: '30d',
  settings: 'v0.1.0',
}

export const DESIGN_SYSTEM_LINKS_NAV_SECTIONS: DesignSystemLinksNavSection[] = [
  {
    id: 'product',
    label: 'Product',
    nudge: 0,
    items: [
      {
        id: 'email-api',
        title: 'Email API',
        blurb: 'Send from your code with one request.',
        icon: PaperPlaneTilt,
      },
      {
        id: 'inbound',
        title: 'Inbound',
        blurb: 'Receive mail at any address as a webhook.',
        icon: Tray,
      },
      {
        id: 'broadcasts',
        title: 'Broadcasts',
        blurb: 'Write once and send to a whole audience.',
        icon: Megaphone,
        badge: 'New',
      },
      {
        id: 'dedicated-ip',
        title: 'Dedicated IP',
        blurb: 'Not part of this plan yet.',
        icon: HardDrives,
        disabled: true,
      },
    ],
  },
  {
    id: 'developers',
    label: 'Developers',
    nudge: 1,
    items: [
      {
        id: 'guides',
        title: 'Guides',
        blurb: 'Step by step, from the first send.',
        icon: BookOpen,
      },
      {
        id: 'sdks',
        title: 'SDKs',
        blurb: 'Seven languages with one shape.',
        icon: Code,
      },
      {
        id: 'webhooks',
        title: 'Webhooks',
        blurb: 'Hear about every delivery event.',
        icon: WebhooksLogo,
      },
      {
        id: 'cli',
        title: 'CLI',
        blurb: 'Everything the dashboard does, in a terminal.',
        icon: TerminalWindow,
      },
    ],
  },
]

export const DESIGN_SYSTEM_LINKS_NAV_LINKS: DesignSystemLinksNavLink[] = [
  { id: 'pricing', label: 'Pricing' },
  { id: 'changelog', label: 'Changelog' },
]
