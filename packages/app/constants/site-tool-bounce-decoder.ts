import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { BOUNCE_AGAINS } from '@/constants/bounce-codes'
import {
  BOUNCE_EXAMPLE_GMAIL,
  BOUNCE_EXAMPLE_LOG,
  BOUNCE_EXAMPLE_MICROSOFT,
} from '@/constants/bounce-examples'
import { DOCS_BOUNCE_HUB } from '@/constants/docs-bounce-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_TOOL_FINDING_KINDS, SITE_TOOL_IDS } from '@/constants/site-tools'
import { siteToolDocsCell, siteToolFeatureCells } from '@/lib/site-tool-cells'
import { siteToolPostCells } from '@/lib/site-tool-posts'
import type {
  BounceAgainCopy,
  BounceDecoderExample,
  BounceDecoderExampleIds,
} from '@/types/interfaces/site-tool-bounce-decoder'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type { BounceAgain } from '@/types/types/bounce-codes'
import { ClipboardText, ListMagnifyingGlass, ListNumbers, Signpost, Wrench } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_TOOL_BOUNCE_DECODER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.BOUNCE_DECODER,
  lead: () => m['site.tools.bounceDecoder.lead'](),
  rest: () => m['site.tools.bounceDecoder.rest'](),
  stepsLead: () => m['site.tools.bounceDecoder.stepsLead'](),
  stepsRest: () => m['site.tools.bounceDecoder.stepsRest'](),
  steps: [
    {
      id: 'copy',
      icon: ClipboardText,
      title: () => m['site.tools.bounceDecoder.stepCopyTitle'](),
      line: () => m['site.tools.bounceDecoder.stepCopyLine'](),
    },
    {
      id: 'read',
      icon: ListMagnifyingGlass,
      title: () => m['site.tools.bounceDecoder.stepReadTitle'](),
      line: () => m['site.tools.bounceDecoder.stepReadLine'](),
    },
    {
      id: 'fix',
      icon: Wrench,
      title: () => m['site.tools.bounceDecoder.stepFixTitle'](),
      line: () => m['site.tools.bounceDecoder.stepFixLine'](),
    },
  ],
  questions: () => [
    {
      q: m['site.tools.bounceDecoder.questions.whatQuestion'](),
      a: m['site.tools.bounceDecoder.questions.whatAnswer'](),
    },
    {
      q: m['site.tools.bounceDecoder.questions.againQuestion'](),
      a: m['site.tools.bounceDecoder.questions.againAnswer'](),
    },
    {
      q: m['site.tools.bounceDecoder.questions.sameQuestion'](),
      a: m['site.tools.bounceDecoder.questions.sameAnswer'](),
    },
    {
      q: m['site.tools.bounceDecoder.questions.unknownQuestion'](),
      a: m['site.tools.bounceDecoder.questions.unknownAnswer'](),
    },
    {
      q: m['site.tools.bounceDecoder.questions.spamQuestion'](),
      a: m['site.tools.bounceDecoder.questions.spamAnswer'](),
    },
    {
      q: m['site.tools.bounceDecoder.questions.privateQuestion'](),
      a: m['site.tools.bounceDecoder.questions.privateAnswer'](),
    },
  ],
  more: () => [
    siteToolDocsCell(DOCS_BOUNCE_HUB, ListNumbers),
    siteToolDocsCell(DOCS_HEADS.DNS, Signpost),
    ...siteToolFeatureCells('suppressions'),
    ...siteToolPostCells(BLOG_SLUGS.SES_BOUNCES, BLOG_SLUGS.LOOKALIKES, BLOG_SLUGS.VALIDATORS),
  ],
}

export const BOUNCE_DECODER_EXAMPLE_IDS: BounceDecoderExampleIds = {
  GMAIL: 'gmail',
  MICROSOFT: 'microsoft',
  LOG: 'log',
}

export const BOUNCE_DECODER_EXAMPLES: BounceDecoderExample[] = [
  {
    id: BOUNCE_DECODER_EXAMPLE_IDS.GMAIL,
    label: () => m['site.tools.bounceDecoder.exampleGmail'](),
    text: BOUNCE_EXAMPLE_GMAIL,
  },
  {
    id: BOUNCE_DECODER_EXAMPLE_IDS.MICROSOFT,
    label: () => m['site.tools.bounceDecoder.exampleMicrosoft'](),
    text: BOUNCE_EXAMPLE_MICROSOFT,
  },
  {
    id: BOUNCE_DECODER_EXAMPLE_IDS.LOG,
    label: () => m['site.tools.bounceDecoder.exampleLog'](),
    text: BOUNCE_EXAMPLE_LOG,
  },
]

export const BOUNCE_AGAIN_COPY: Record<BounceAgain, BounceAgainCopy> = {
  [BOUNCE_AGAINS.CHANGE]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: () => m['site.tools.bounceDecoder.againNoTitle'](),
    line: () => m['site.tools.bounceDecoder.againNoLine'](),
  },
  [BOUNCE_AGAINS.SIGN_IN]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.bounceDecoder.againSignInTitle'](),
    line: () => m['site.tools.bounceDecoder.againSignInLine'](),
  },
  [BOUNCE_AGAINS.ROOM]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.bounceDecoder.againLateTitle'](),
    line: () => m['site.tools.bounceDecoder.againRoomLine'](),
  },
  [BOUNCE_AGAINS.LIMIT]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.bounceDecoder.againLateTitle'](),
    line: () => m['site.tools.bounceDecoder.againLimitLine'](),
  },
  [BOUNCE_AGAINS.SERVER]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.bounceDecoder.againLateTitle'](),
    line: () => m['site.tools.bounceDecoder.againServerLine'](),
  },
  [BOUNCE_AGAINS.LATER]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.bounceDecoder.againLateTitle'](),
    line: () => m['site.tools.bounceDecoder.againLateLine'](),
  },
  [BOUNCE_AGAINS.WAIT]: {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: () => m['site.tools.bounceDecoder.againWaitTitle'](),
    line: () => m['site.tools.bounceDecoder.againWaitLine'](),
  },
}

export const BOUNCE_DECODER_STANDARD: string = 'RFC 3463'

export const BOUNCE_DECODER_REPLY_STANDARD: string = 'RFC 5321'
