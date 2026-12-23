import { HOMEPAGE_SEND_ORDER } from '@/constants/homepage-send'
import { HOMEPAGE_SEND_SENDER, HOMEPAGE_TEMPLATE_SUBJECT } from '@/constants/homepage'
import type {
  HomepageProductEntry,
  HomepageProductViews,
} from '@/types/interfaces/homepage-product'
import type { HomepageProductView } from '@/types/types/homepage-product'
import { ChartLine, FlowArrow, Megaphone, PencilRuler, Sparkle } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_DESIGN_KINDS } from '@repo/api/constants/dashboard-design'
import { fillPath } from '@repo/api/constants/paths'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignStyle } from '@repo/api/types/types/dashboard-design'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const HOMEPAGE_PRODUCT_VIEWS: HomepageProductViews = {
  EDITOR: 'editor',
  AUTOMATIONS: 'automations',
  BROADCASTS: 'broadcasts',
  METRICS: 'metrics',
  ASSISTANT: 'assistant',
}

export const HOMEPAGE_PRODUCT_ORDER: HomepageProductView[] = [
  HOMEPAGE_PRODUCT_VIEWS.EDITOR,
  HOMEPAGE_PRODUCT_VIEWS.AUTOMATIONS,
  HOMEPAGE_PRODUCT_VIEWS.BROADCASTS,
  HOMEPAGE_PRODUCT_VIEWS.METRICS,
  HOMEPAGE_PRODUCT_VIEWS.ASSISTANT,
]

export const HOMEPAGE_PRODUCT_CYCLE_MS: number = 9000

export const HOMEPAGE_PRODUCT_SLOT_CLASS: string = 'min-h-[30rem] content-center lg:min-h-[38rem]'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const HOMEPAGE_PRODUCT_ENTRIES: Record<HomepageProductView, HomepageProductEntry> = {
  [HOMEPAGE_PRODUCT_VIEWS.EDITOR]: {
    id: HOMEPAGE_PRODUCT_VIEWS.EDITOR,
    tone: FEATURE_TONES.AMBER,
    icon: PencilRuler,
    label: () => m['homepage.showcase.editor'](),
    lead: () => m['homepage.showcase.editorLead'](),
    rest: () => m['homepage.showcase.editorRest'](),
    more: () => m['homepage.showcase.editorMore'](),
    to: feature('templates'),
  },
  [HOMEPAGE_PRODUCT_VIEWS.AUTOMATIONS]: {
    id: HOMEPAGE_PRODUCT_VIEWS.AUTOMATIONS,
    tone: FEATURE_TONES.VIOLET,
    icon: FlowArrow,
    label: () => m['homepage.pages.automationsTitle'](),
    lead: () => m['homepage.showcase.automationsLead'](),
    rest: () => m['homepage.showcase.automationsRest'](),
    more: () => m['homepage.showcase.automationsMore'](),
    to: feature('automations'),
  },
  [HOMEPAGE_PRODUCT_VIEWS.BROADCASTS]: {
    id: HOMEPAGE_PRODUCT_VIEWS.BROADCASTS,
    tone: FEATURE_TONES.GREEN,
    icon: Megaphone,
    label: () => m['homepage.pages.broadcastsTitle'](),
    lead: () => m['homepage.showcase.broadcastsLead'](),
    rest: () => m['homepage.showcase.broadcastsRest'](),
    more: () => m['homepage.showcase.broadcastsMore'](),
    to: feature('broadcasts'),
  },
  [HOMEPAGE_PRODUCT_VIEWS.METRICS]: {
    id: HOMEPAGE_PRODUCT_VIEWS.METRICS,
    tone: FEATURE_TONES.BLUE,
    icon: ChartLine,
    label: () => m['homepage.pages.metricsTitle'](),
    lead: () => m['homepage.showcase.metricsLead'](),
    rest: () => m['homepage.showcase.metricsRest'](),
    more: () => m['homepage.showcase.metricsMore'](),
    to: feature('metrics'),
  },
  [HOMEPAGE_PRODUCT_VIEWS.ASSISTANT]: {
    id: HOMEPAGE_PRODUCT_VIEWS.ASSISTANT,
    tone: FEATURE_TONES.VIOLET,
    icon: Sparkle,
    label: () => m['homepage.showcase.assistant'](),
    lead: () => m['homepage.agents.runLead'](),
    rest: () => m['homepage.agents.runRest'](),
    more: () => m['homepage.showcase.assistantMore'](),
    to: feature('ask-anything'),
  },
}

export const HOMEPAGE_EDITOR_SELECTED: string = 'title'

export const HOMEPAGE_EDITOR_PREVIEW: string = `Order ${HOMEPAGE_SEND_ORDER} left our warehouse today.`

export const HOMEPAGE_EDITOR_GRID_CLASS: string =
  'grid h-[24rem] min-h-0 grid-cols-1 grid-rows-[minmax(0,1fr)] lg:h-[34rem] lg:grid-cols-[12.5rem_minmax(0,1fr)_16rem]'

export const HOMEPAGE_EDITOR_RAIL_CLASS: string = 'bg-card border-r max-lg:hidden'

export const HOMEPAGE_EDITOR_INSPECTOR_CLASS: string = 'bg-card border-l max-lg:hidden'

export const HOMEPAGE_EDITOR_PAGE: DashboardDesignStyle = {
  backgroundColor: '#f4f4f5',
  maxWidth: '600px',
  fontFamily: 'Helvetica, Arial, sans-serif',
  fontSize: '15px',
  lineHeight: '24px',
  padding: '24px 12px',
}

export const HOMEPAGE_EDITOR_BODY: DashboardDesignBlock[] = [
  {
    kind: DASHBOARD_DESIGN_KINDS.CONTAINER,
    id: 'card',
    style: {
      backgroundColor: '#ffffff',
      maxWidth: '600px',
      padding: '32px',
      borderRadius: '8px',
    },
    children: [
      {
        kind: DASHBOARD_DESIGN_KINDS.HEADING,
        id: 'title',
        as: 'h1',
        text: HOMEPAGE_TEMPLATE_SUBJECT,
        style: { fontSize: '24px', lineHeight: '32px', margin: '0 0 12px' },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'hello',
        text: 'Hi {{NAME}}, order {{ORDER}} left our warehouse today.',
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.BUTTON,
        id: 'track',
        text: 'Track the parcel',
        href: 'https://example.com/orders',
        style: {
          backgroundColor: '#18181b',
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '6px',
          fontSize: '14px',
        },
      },
      {
        kind: DASHBOARD_DESIGN_KINDS.ROW,
        id: 'facts',
        children: [
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'fact-order',
            style: { padding: '0 8px 0 0' },
            children: [
              { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'order', text: 'Order\n{{ORDER}}' },
            ],
          },
          {
            kind: DASHBOARD_DESIGN_KINDS.COLUMN,
            id: 'fact-day',
            style: { padding: '0 0 0 8px' },
            children: [{ kind: DASHBOARD_DESIGN_KINDS.TEXT, id: 'day', text: 'Arrives\nFriday' }],
          },
        ],
      },
      { kind: DASHBOARD_DESIGN_KINDS.HR, id: 'rule' },
      {
        kind: DASHBOARD_DESIGN_KINDS.TEXT,
        id: 'help',
        text: `${HOMEPAGE_SEND_SENDER}. Questions? Reply to this email.`,
        style: { color: '#71717a', fontSize: '13px' },
      },
    ],
  },
]

export const HOMEPAGE_EDITOR_VARIABLES: string[] = ['NAME', 'ORDER']
