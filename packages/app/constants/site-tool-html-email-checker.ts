import { DOCS_HEADS } from '@/constants/docs-heads'
import { HTML_EXAMPLE_CLEAN, HTML_EXAMPLE_MISTAKES } from '@/constants/html-email-examples'
import { EMAIL_CLIENTS, EMAIL_SUPPORT } from '@/constants/html-email-support'
import { SITE_TOOL_IDS } from '@/constants/site-tools'
import { htmlExampleLong } from '@/lib/html-email-examples'
import { siteToolDocsCell, siteToolFeatureCells } from '@/lib/site-tool-cells'
import type {
  HtmlCheckerErrorText,
  HtmlCheckerErrors,
  HtmlCheckerExample,
  HtmlCheckerExampleIds,
  HtmlCheckerViews,
} from '@/types/interfaces/site-tool-html-email-checker'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type { EmailClient, EmailSupport } from '@/types/types/html-email'
import type { HtmlCheckerError, HtmlCheckerView } from '@/types/types/site-tool-html-email-checker'
import {
  CheckCircle,
  ClipboardText,
  Devices,
  EnvelopeOpen,
  Flask,
  Image,
  Link,
  ListChecks,
  MinusCircle,
  TextAlignLeft,
  XCircle,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const HTML_CHECKER_VIEWS: HtmlCheckerViews = {
  APPS: 'apps',
  PREVIEW: 'preview',
  TEXT: 'text',
  LINKS: 'links',
  PICTURES: 'pictures',
}

export const HTML_CHECKER_ERRORS: HtmlCheckerErrors = {
  TOO_LARGE: 'too-large',
  NOT_HTML: 'not-html',
  WHOLE: 'whole',
  UNREADABLE: 'unreadable',
}

export const HTML_CHECKER_EXAMPLE_IDS: HtmlCheckerExampleIds = {
  MISTAKES: 'mistakes',
  LONG: 'long',
  CLEAN: 'clean',
}

export const HTML_CHECKER_NO_TEXT: HtmlCheckerErrorText = {
  title: () => m['site.tools.htmlEmailChecker.emptyTitle'](),
  line: () => m['site.tools.htmlEmailChecker.emptyLine'](),
}

export const HTML_CHECKER_ERROR_TEXTS: Record<HtmlCheckerError, HtmlCheckerErrorText> = {
  [HTML_CHECKER_ERRORS.TOO_LARGE]: {
    title: () => m['site.tools.htmlEmailChecker.tooLargeTitle'](),
    line: () => m['site.tools.htmlEmailChecker.tooLargeLine'](),
  },
  [HTML_CHECKER_ERRORS.NOT_HTML]: {
    title: () => m['site.tools.htmlEmailChecker.notHtmlTitle'](),
    line: () => m['site.tools.htmlEmailChecker.notHtmlLine'](),
  },
  [HTML_CHECKER_ERRORS.WHOLE]: {
    title: () => m['site.tools.htmlEmailChecker.wholeTitle'](),
    line: () => m['site.tools.htmlEmailChecker.wholeLine'](),
  },
  [HTML_CHECKER_ERRORS.UNREADABLE]: {
    title: () => m['site.tools.htmlEmailChecker.unreadableTitle'](),
    line: () => m['site.tools.htmlEmailChecker.unreadableLine'](),
  },
}

export const HTML_CHECKER_ACCEPT: string = '.html,.htm,.txt,text/html,text/plain'

export const HTML_CHECKER_WHOLE: RegExp =
  /^\s{0,20}(?:arc-seal|authentication-results|content-type|date|delivered-to|dkim-signature|from|message-id|mime-version|received|return-path|subject|to|x-[\w-]{1,60}):\s/i

export const HTML_CHECKER_LINE_ENDS: RegExp = /\r\n?/g

export const HTML_CHECKER_PLACES_SHOWN: number = 8

export const HTML_CHECKER_NEAR_COLUMN: number = 120

export const HTML_CHECKER_LETTER: string = '0'

export const HTML_CHECKER_LOOK_SHARE: number = 3

export const HTML_CHECKER_EXAMPLES: HtmlCheckerExample[] = [
  {
    id: HTML_CHECKER_EXAMPLE_IDS.MISTAKES,
    label: () => m['site.tools.htmlEmailChecker.exampleMistakes'](),
    html: () => HTML_EXAMPLE_MISTAKES,
  },
  {
    id: HTML_CHECKER_EXAMPLE_IDS.LONG,
    label: () => m['site.tools.htmlEmailChecker.exampleLong'](),
    html: htmlExampleLong,
  },
  {
    id: HTML_CHECKER_EXAMPLE_IDS.CLEAN,
    label: () => m['site.tools.htmlEmailChecker.exampleClean'](),
    html: () => HTML_EXAMPLE_CLEAN,
  },
]

export const HTML_CHECKER_VIEW_ITEMS: PageTabItem<HtmlCheckerView>[] = [
  {
    value: HTML_CHECKER_VIEWS.APPS,
    label: () => m['site.tools.htmlEmailChecker.viewApps'](),
    icon: Devices,
  },
  {
    value: HTML_CHECKER_VIEWS.PREVIEW,
    label: () => m['site.tools.htmlEmailChecker.viewPreview'](),
    icon: EnvelopeOpen,
  },
  {
    value: HTML_CHECKER_VIEWS.TEXT,
    label: () => m['site.tools.htmlEmailChecker.viewText'](),
    icon: TextAlignLeft,
  },
  {
    value: HTML_CHECKER_VIEWS.LINKS,
    label: () => m['site.tools.htmlEmailChecker.viewLinks'](),
    icon: Link,
  },
  {
    value: HTML_CHECKER_VIEWS.PICTURES,
    label: () => m['site.tools.htmlEmailChecker.viewPictures'](),
    icon: Image,
  },
]

export const HTML_CHECKER_SUPPORT_ICONS: Record<EmailSupport, Icon> = {
  [EMAIL_SUPPORT.YES]: CheckCircle,
  [EMAIL_SUPPORT.PART]: MinusCircle,
  [EMAIL_SUPPORT.NO]: XCircle,
}

export const HTML_CHECKER_SUPPORT_CLASSES: Record<EmailSupport, string> = {
  [EMAIL_SUPPORT.YES]: 'text-success-text',
  [EMAIL_SUPPORT.PART]: 'text-warning-text',
  [EMAIL_SUPPORT.NO]: 'text-danger-text',
}

export const HTML_CHECKER_SUPPORT_LABELS: Record<EmailSupport, () => string> = {
  [EMAIL_SUPPORT.YES]: () => m['site.tools.htmlEmailChecker.apps.yes'](),
  [EMAIL_SUPPORT.PART]: () => m['site.tools.htmlEmailChecker.apps.part'](),
  [EMAIL_SUPPORT.NO]: () => m['site.tools.htmlEmailChecker.apps.no'](),
}

export const HTML_CHECKER_CLIENT_NAMES: Record<EmailClient, () => string> = {
  [EMAIL_CLIENTS.GMAIL]: () => m['site.tools.htmlEmailChecker.apps.gmail'](),
  [EMAIL_CLIENTS.OUTLOOK_WINDOWS]: () => m['site.tools.htmlEmailChecker.apps.outlookWindows'](),
  [EMAIL_CLIENTS.OUTLOOK]: () => m['site.tools.htmlEmailChecker.apps.outlook'](),
  [EMAIL_CLIENTS.APPLE]: () => m['site.tools.htmlEmailChecker.apps.apple'](),
  [EMAIL_CLIENTS.YAHOO]: () => m['site.tools.htmlEmailChecker.apps.yahoo'](),
}

export const HTML_CHECKER_TYPE_MOST: number = 60

export const HTML_CHECKER_TYPE_END: RegExp = /[:;,]/

export const HTML_CHECKER_PLACE_CLASS: string =
  'text-muted-foreground hover:text-foreground hover:border-foreground/40 focus-visible:ring-ring inline-flex h-6 shrink-0 cursor-pointer items-center rounded-md border px-1.5 font-mono text-xs tabular-nums outline-none transition-hover focus-visible:ring-2'

export const HTML_CHECKER_CODE_CLASS: string =
  'text-foreground break-words font-mono text-[13px]'

export const HTML_CHECKER_ADDRESS_CLASS: string =
  'text-foreground block min-w-0 truncate font-mono text-[13px]'

export const HTML_CHECKER_WIDE_WIDTH: string = 'w-full'

export const HTML_CHECKER_WIDE_CELL: string = 'max-w-0'

export const HTML_CHECKER_LIST_WIDTH: string = 'min-w-[680px]'

export const SITE_TOOL_HTML_EMAIL_CHECKER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.HTML_EMAIL_CHECKER,
  lead: () => m['site.tools.htmlEmailChecker.lead'](),
  rest: () => m['site.tools.htmlEmailChecker.rest'](),
  stepsLead: () => m['site.tools.htmlEmailChecker.stepsLead'](),
  stepsRest: () => m['site.tools.htmlEmailChecker.stepsRest'](),
  steps: [
    {
      id: 'paste',
      icon: ClipboardText,
      title: () => m['site.tools.htmlEmailChecker.stepPasteTitle'](),
      line: () => m['site.tools.htmlEmailChecker.stepPasteLine'](),
    },
    {
      id: 'fix',
      icon: ListChecks,
      title: () => m['site.tools.htmlEmailChecker.stepFixTitle'](),
      line: () => m['site.tools.htmlEmailChecker.stepFixLine'](),
    },
    {
      id: 'text',
      icon: TextAlignLeft,
      title: () => m['site.tools.htmlEmailChecker.stepTextTitle'](),
      line: () => m['site.tools.htmlEmailChecker.stepTextLine'](),
    },
  ],
  questions: () => [
    {
      q: m['site.tools.htmlEmailChecker.questions.sizeQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.sizeAnswer'](),
    },
    {
      q: m['site.tools.htmlEmailChecker.questions.styleQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.styleAnswer'](),
    },
    {
      q: m['site.tools.htmlEmailChecker.questions.outlookQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.outlookAnswer'](),
    },
    {
      q: m['site.tools.htmlEmailChecker.questions.textQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.textAnswer'](),
    },
    {
      q: m['site.tools.htmlEmailChecker.questions.testQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.testAnswer'](),
    },
    {
      q: m['site.tools.htmlEmailChecker.questions.trustQuestion'](),
      a: m['site.tools.htmlEmailChecker.questions.trustAnswer'](),
    },
  ],
  more: () => [
    siteToolDocsCell(DOCS_HEADS.SANDBOX, Flask),
    siteToolDocsCell(DOCS_HEADS.SENDING, EnvelopeOpen),
    ...siteToolFeatureCells('templates', 'template-gallery'),
  ],
}
