import {
  Code,
  DownloadSimple,
  EnvelopeOpen,
  FileArrowDown,
  ListMagnifyingGlass,
  Paperclip,
  Path,
  TextAlignLeft,
  Tray,
  Tag,
} from '@phosphor-icons/react'
import type {
  EmlViewerAction,
  EmlViewerExample,
  EmlViewerExampleIds,
  EmlViewerSlot,
  EmlViewerViews,
} from '@/types/interfaces/site-tool-eml-viewer'
import {
  EML_EXAMPLE_FORGED,
  EML_EXAMPLE_FORWARDED,
  EML_EXAMPLE_ORDER,
} from '@/constants/eml-examples'
import { siteToolDocsCell, siteToolFeatureCells } from '@/lib/site-tool-cells'
import { EML_GMAIL_BLOCKED, EML_OUTLOOK_BLOCKED } from '@/constants/eml-files'
import type { EmlError, EmlFindingId, EmlRisk } from '@/types/types/eml'
import { EML_ERRORS, EML_FINDING_IDS, EML_RISKS } from '@/constants/eml'
import type { EmlViewerView } from '@/types/types/site-tool-eml-viewer'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import { SITE_TOOL_IDS } from '@/constants/site-tools'
import { m } from '@repo/messages/paraglide/messages'
import { DOCS_HEADS } from '@/constants/docs-heads'

export const EML_VIEWER_VIEWS: EmlViewerViews = {
  MESSAGE: 'message',
  TEXT: 'text',
  FILES: 'files',
  HEADERS: 'headers',
  ROUTE: 'route',
  SOURCE: 'source',
}

export const EML_VIEWER_EXAMPLE_IDS: EmlViewerExampleIds = {
  ORDER: 'order',
  FORGED: 'forged',
  FORWARDED: 'forwarded',
}

export const EML_VIEWER_EXAMPLES: EmlViewerExample[] = [
  {
    id: EML_VIEWER_EXAMPLE_IDS.ORDER,
    label: () => m['site.tools.emlViewer.exampleOrder'](),
    text: EML_EXAMPLE_ORDER,
  },
  {
    id: EML_VIEWER_EXAMPLE_IDS.FORGED,
    label: () => m['site.tools.emlViewer.exampleForged'](),
    text: EML_EXAMPLE_FORGED,
  },
  {
    id: EML_VIEWER_EXAMPLE_IDS.FORWARDED,
    label: () => m['site.tools.emlViewer.exampleForwarded'](),
    text: EML_EXAMPLE_FORWARDED,
  },
]

export const EML_VIEWER_ACCEPT: string = '.eml,.emlx,.mbox,.msg,.txt,message/rfc822,text/plain'

export const EML_VIEWER_SAVE_TYPE: string = 'application/octet-stream'

export const EML_VIEWER_SOURCE_MOST: number = 262_144

export const EML_VIEWER_PEOPLE_MOST: number = 20

export const EML_VIEWER_FIRST_STEP: string = '1'

export const EML_VIEWER_ROUTE_WIDTH: string = 'min-w-[860px]'

export const EML_VIEWER_NAME_CLASS: string = 'w-[200px]'

export const EML_VIEWER_NAME_ABOVE_CLASS: string =
  'text-foreground mb-1 text-[13px] font-medium leading-5 @xl:hidden'

export const EML_VIEWER_TOP_CELL: string = 'align-top'

export const EML_VIEWER_REST_WIDTH: string = 'w-full'

export const EML_VIEWER_REST_CELL: string = 'max-w-0 align-top whitespace-normal'

export const EML_VIEWER_SERVER_WIDTH: string = 'w-1/2'

export const EML_VIEWER_FILE_CLASS: string =
  'grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)_auto]'

export const EML_VIEWER_MONO_CLASS: string =
  'text-foreground whitespace-pre-wrap font-mono text-[13px] leading-5 [overflow-wrap:anywhere]'

export const EML_VIEWER_LOCALE: string = 'en-GB'

export const EML_VIEWER_DAY: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
}

export const EML_VIEWER_CLOCK: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZone: 'UTC',
}

export const EML_VIEWER_NO_TEXT: EmlViewerSlot = {
  title: () => m['site.tools.emlViewer.emptyTitle'](),
  line: () => m['site.tools.emlViewer.emptyLine'](),
}

export const EML_VIEWER_ERROR_TEXTS: Record<EmlError, EmlViewerSlot> = {
  [EML_ERRORS.EMPTY]: {
    title: () => m['site.tools.emlViewer.errors.emptyTitle'](),
    line: () => m['site.tools.emlViewer.errors.emptyLine'](),
  },
  [EML_ERRORS.TOO_LARGE]: {
    title: () => m['site.tools.emlViewer.errors.tooLargeTitle'](),
    line: () => m['site.tools.emlViewer.errors.tooLargeLine'](),
  },
  [EML_ERRORS.OUTLOOK]: {
    title: () => m['site.tools.emlViewer.errors.outlookTitle'](),
    line: () => m['site.tools.emlViewer.errors.outlookLine'](),
  },
  [EML_ERRORS.HTML]: {
    title: () => m['site.tools.emlViewer.errors.htmlTitle'](),
    line: () => m['site.tools.emlViewer.errors.htmlLine'](),
  },
  [EML_ERRORS.NOT_A_MESSAGE]: {
    title: () => m['site.tools.emlViewer.errors.otherTitle'](),
    line: () => m['site.tools.emlViewer.errors.otherLine'](),
  },
  [EML_ERRORS.UNREADABLE]: {
    title: () => m['site.tools.emlViewer.errors.unreadableTitle'](),
    line: () => m['site.tools.emlViewer.errors.unreadableLine'](),
  },
}

export const EML_VIEWER_VIEW_ITEMS: PageTabItem<EmlViewerView>[] = [
  {
    value: EML_VIEWER_VIEWS.MESSAGE,
    label: () => m['site.tools.emlViewer.viewMessage'](),
    icon: EnvelopeOpen,
  },
  {
    value: EML_VIEWER_VIEWS.TEXT,
    label: () => m['site.tools.emlViewer.viewText'](),
    icon: TextAlignLeft,
  },
  {
    value: EML_VIEWER_VIEWS.FILES,
    label: () => m['site.tools.emlViewer.viewFiles'](),
    icon: Paperclip,
  },
  {
    value: EML_VIEWER_VIEWS.HEADERS,
    label: () => m['site.tools.emlViewer.viewHeaders'](),
    icon: Tag,
  },
  {
    value: EML_VIEWER_VIEWS.ROUTE,
    label: () => m['site.tools.emlViewer.viewRoute'](),
    icon: Path,
  },
  {
    value: EML_VIEWER_VIEWS.SOURCE,
    label: () => m['site.tools.emlViewer.viewSource'](),
    icon: Code,
  },
]

export const EML_VIEWER_RESULT_BADGES: ReadonlyMap<string, BadgeProps['variant']> = new Map<
  string,
  BadgeProps['variant']
>([
  ['pass', 'success'],
  ['bestguesspass', 'success'],
  ['fail', 'danger'],
  ['hardfail', 'danger'],
  ['permerror', 'danger'],
  ['softfail', 'warning'],
  ['policy', 'warning'],
  ['temperror', 'warning'],
])

export const EML_VIEWER_ACTIONS: ReadonlyMap<EmlFindingId, EmlViewerAction> = new Map<
  EmlFindingId,
  EmlViewerAction
>([
  [
    EML_FINDING_IDS.HTML_LARGE,
    {
      tool: SITE_TOOL_IDS.HTML_EMAIL_CHECKER,
      label: () => m['site.tools.emlViewer.errors.htmlAction'](),
    },
  ],
  [
    EML_FINDING_IDS.BOUNCE,
    {
      tool: SITE_TOOL_IDS.BOUNCE_DECODER,
      label: () => m['site.tools.emlViewer.bounceAction'](),
    },
  ],
])

const emlBlockedText = (ending: string): string => {
  if (!EML_OUTLOOK_BLOCKED.has(ending)) return m['site.tools.emlViewer.risks.gmail']({ ending })
  return EML_GMAIL_BLOCKED.has(ending)
    ? m['site.tools.emlViewer.risks.both']({ ending })
    : m['site.tools.emlViewer.risks.outlook']({ ending })
}

export const EML_VIEWER_RISK_TEXTS: Record<EmlRisk, (ending: string) => string> = {
  [EML_RISKS.REVERSED]: () => m['site.tools.emlViewer.risks.reversed'](),
  [EML_RISKS.DOUBLE]: (ending) => m['site.tools.emlViewer.risks.double']({ ending }),
  [EML_RISKS.BLOCKED]: (ending) => emlBlockedText(ending),
  [EML_RISKS.PAGE]: () => m['site.tools.emlViewer.risks.page'](),
  [EML_RISKS.PROGRAM]: () => m['site.tools.emlViewer.risks.program'](),
}

export const EML_VIEWER_RISK_CLASSES: Record<EmlRisk, string> = {
  [EML_RISKS.REVERSED]: 'text-danger-text',
  [EML_RISKS.DOUBLE]: 'text-danger-text',
  [EML_RISKS.PROGRAM]: 'text-danger-text',
  [EML_RISKS.BLOCKED]: 'text-warning-text',
  [EML_RISKS.PAGE]: 'text-warning-text',
}

export const SITE_TOOL_EML_VIEWER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.EML_VIEWER,
  lead: () => m['site.tools.emlViewer.lead'](),
  rest: () => m['site.tools.emlViewer.rest'](),
  stepsLead: () => m['site.tools.emlViewer.stepsLead'](),
  stepsRest: () => m['site.tools.emlViewer.stepsRest'](),
  steps: [
    {
      id: 'open',
      icon: FileArrowDown,
      title: () => m['site.tools.emlViewer.stepOpenTitle'](),
      line: () => m['site.tools.emlViewer.stepOpenLine'](),
    },
    {
      id: 'read',
      icon: ListMagnifyingGlass,
      title: () => m['site.tools.emlViewer.stepReadTitle'](),
      line: () => m['site.tools.emlViewer.stepReadLine'](),
    },
    {
      id: 'save',
      icon: DownloadSimple,
      title: () => m['site.tools.emlViewer.stepSaveTitle'](),
      line: () => m['site.tools.emlViewer.stepSaveLine'](),
    },
  ],
  questions: () => [
    {
      q: m['site.tools.emlViewer.questions.openQuestion'](),
      a: m['site.tools.emlViewer.questions.openAnswer'](),
    },
    {
      q: m['site.tools.emlViewer.questions.uploadQuestion'](),
      a: m['site.tools.emlViewer.questions.uploadAnswer'](),
    },
    {
      q: m['site.tools.emlViewer.questions.msgQuestion'](),
      a: m['site.tools.emlViewer.questions.msgAnswer'](),
    },
    {
      q: m['site.tools.emlViewer.questions.picturesQuestion'](),
      a: m['site.tools.emlViewer.questions.picturesAnswer'](),
    },
    {
      q: m['site.tools.emlViewer.questions.passQuestion'](),
      a: m['site.tools.emlViewer.questions.passAnswer'](),
    },
    {
      q: m['site.tools.emlViewer.questions.filesQuestion'](),
      a: m['site.tools.emlViewer.questions.filesAnswer']({
        gmail: EML_GMAIL_BLOCKED.size,
        outlook: EML_OUTLOOK_BLOCKED.size,
      }),
    },
  ],
  more: () => [
    siteToolDocsCell(DOCS_HEADS.RECEIVING, Tray),
    siteToolDocsCell(DOCS_HEADS.INBOXES, EnvelopeOpen),
    ...siteToolFeatureCells('inbound', 'inboxes'),
  ],
}
