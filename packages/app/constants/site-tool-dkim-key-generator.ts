import { BLOG_SLUGS } from '@/constants/blog-slugs'
import {
  DKIM_FORMS,
  DKIM_KEY_TYPES,
  DKIM_SERVERS,
  DKIM_VALUE_LENGTHS,
} from '@/constants/dkim-key'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_TOOL_FINDING_KINDS, SITE_TOOL_IDS } from '@/constants/site-tools'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { siteToolDocsCell, siteToolFeatureCells } from '@/lib/site-tool-cells'
import { siteToolPostCells } from '@/lib/site-tool-posts'
import type {
  SiteToolDkimExample,
  SiteToolDkimFields,
  SiteToolDkimFormFace,
  SiteToolDkimServerFace,
  SiteToolDkimTypeFace,
} from '@/types/interfaces/site-tool-dkim-key-generator'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type { DkimKeyError, DkimKeyType, DkimNameError } from '@/types/types/dkim-key'
import {
  BookOpenText,
  ClockCounterClockwise,
  Code,
  EnvelopeSimple,
  Globe,
  Key,
  Plant,
  ShieldCheck,
  Signature,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_TOOL_DKIM_KEY_GENERATOR_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.DKIM_KEY_GENERATOR,
  lead: () => m['site.tools.dkimKeyGenerator.lead'](),
  rest: () => m['site.tools.dkimKeyGenerator.rest'](),
  stepsLead: () => m['site.tools.dkimKeyGenerator.stepsLead'](),
  stepsRest: () => m['site.tools.dkimKeyGenerator.stepsRest'](),
  steps: [
    {
      id: 'pair',
      icon: Key,
      title: () => m['site.tools.dkimKeyGenerator.stepPairTitle'](),
      line: () => m['site.tools.dkimKeyGenerator.stepPairLine'](),
    },
    {
      id: 'record',
      icon: Globe,
      title: () => m['site.tools.dkimKeyGenerator.stepRecordTitle'](),
      line: () => m['site.tools.dkimKeyGenerator.stepRecordLine'](),
    },
    {
      id: 'sign',
      icon: Signature,
      title: () => m['site.tools.dkimKeyGenerator.stepSignTitle'](),
      line: () => m['site.tools.dkimKeyGenerator.stepSignLine'](),
    },
  ],
  questions: () => [
    {
      q: m['site.tools.dkimKeyGenerator.questions.needQuestion'](),
      a: m['site.tools.dkimKeyGenerator.questions.needAnswer']({ name: PRODUCT_NAME }),
    },
    {
      q: m['site.tools.dkimKeyGenerator.questions.lengthQuestion'](),
      a: m['site.tools.dkimKeyGenerator.questions.lengthAnswer']({
        length: DKIM_VALUE_LENGTHS['rsa-2048'],
      }),
    },
    {
      q: m['site.tools.dkimKeyGenerator.questions.reuseQuestion'](),
      a: m['site.tools.dkimKeyGenerator.questions.reuseAnswer'](),
    },
    {
      q: m['site.tools.dkimKeyGenerator.questions.leakQuestion'](),
      a: m['site.tools.dkimKeyGenerator.questions.leakAnswer'](),
    },
    {
      q: m['site.tools.dkimKeyGenerator.questions.seenQuestion'](),
      a: m['site.tools.dkimKeyGenerator.questions.seenAnswer'](),
    },
  ],
  more: () => [
    siteToolDocsCell(DOCS_HEADS.DNS, BookOpenText),
    ...siteToolFeatureCells('domains'),
    ...siteToolPostCells(BLOG_SLUGS.SELF_HOSTED),
  ],
}

export const SITE_TOOL_DKIM_TYPE_PARAM: string = 'type'

export const SITE_TOOL_DKIM_READ_ON: string = '2027-01-01'

export const SITE_TOOL_DKIM_TYPES_REST = (): string =>
  m['site.tools.dkimKeyGenerator.typesRest']({ date: dashboardLongDay(SITE_TOOL_DKIM_READ_ON) })

export const SITE_TOOL_DKIM_FIELDS: SiteToolDkimFields = {
  DOMAIN: 'domain',
  SELECTOR: 'selector',
}

export const SITE_TOOL_DKIM_TYPE_FACES: Record<DkimKeyType, SiteToolDkimTypeFace> = {
  'rsa-2048': {
    label: () => m['site.tools.dkimKeyGenerator.types.rsa2048'](),
    line: () => m['site.tools.dkimKeyGenerator.typeLines.rsa2048'](),
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: () => m['site.tools.dkimKeyGenerator.findings.rsa2048Title'](),
    note: (length, strings) =>
      m['site.tools.dkimKeyGenerator.findings.rsa2048Line']({ length, strings }),
  },
  'rsa-4096': {
    label: () => m['site.tools.dkimKeyGenerator.types.rsa4096'](),
    line: () => m['site.tools.dkimKeyGenerator.typeLines.rsa4096'](),
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dkimKeyGenerator.findings.rsa4096Title'](),
    note: () => m['site.tools.dkimKeyGenerator.findings.rsa4096Line'](),
  },
  ed25519: {
    label: () => m['site.tools.dkimKeyGenerator.types.ed25519'](),
    line: () => m['site.tools.dkimKeyGenerator.typeLines.ed25519'](),
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dkimKeyGenerator.findings.ed25519Title'](),
    note: () => m['site.tools.dkimKeyGenerator.findings.ed25519Line'](),
  },
  'rsa-1024': {
    label: () => m['site.tools.dkimKeyGenerator.types.rsa1024'](),
    line: () => m['site.tools.dkimKeyGenerator.typeLines.rsa1024'](),
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dkimKeyGenerator.findings.rsa1024Title'](),
    note: () => m['site.tools.dkimKeyGenerator.findings.rsa1024Line'](),
  },
}

export const SITE_TOOL_DKIM_KEY_ERROR_LINES: Record<DkimKeyError, () => string> = {
  'no-crypto': () => m['site.tools.dkimKeyGenerator.errors.noCrypto'](),
  'no-ed25519': () => m['site.tools.dkimKeyGenerator.errors.noEd25519'](),
  failed: () => m['site.tools.dkimKeyGenerator.errors.failed'](),
}

export const SITE_TOOL_DKIM_NAME_ERROR_LINES: Record<DkimNameError, () => string> = {
  'no-domain': () => m['site.tools.dkimKeyGenerator.errors.noDomain'](),
  domain: () => m['site.tools.dkimKeyGenerator.errors.domain'](),
  'no-selector': () => m['site.tools.dkimKeyGenerator.errors.noSelector'](),
  selector: () => m['site.tools.dkimKeyGenerator.errors.selector'](),
  'too-long': () => m['site.tools.dkimKeyGenerator.errors.tooLong'](),
}

export const SITE_TOOL_DKIM_EXAMPLES: SiteToolDkimExample[] = [
  {
    id: 'rsa',
    label: () => m['site.tools.dkimKeyGenerator.exampleRsa'](),
    domain: 'example.com',
    type: DKIM_KEY_TYPES.RSA_2048,
  },
  {
    id: 'ed25519',
    label: () => m['site.tools.dkimKeyGenerator.exampleEd25519'](),
    domain: 'mail.example.com',
    type: DKIM_KEY_TYPES.ED25519,
  },
]

export const SITE_TOOL_DKIM_FORM_FACES: SiteToolDkimFormFace[] = [
  {
    value: DKIM_FORMS.PKCS8,
    label: () => m['site.tools.dkimKeyGenerator.private.pkcs8'](),
    icon: Key,
    line: (type) =>
      type === DKIM_KEY_TYPES.ED25519
        ? m['site.tools.dkimKeyGenerator.private.pkcs8Ed25519']()
        : m['site.tools.dkimKeyGenerator.private.pkcs8Rsa'](),
  },
  {
    value: DKIM_FORMS.PKCS1,
    label: () => m['site.tools.dkimKeyGenerator.private.pkcs1'](),
    icon: ClockCounterClockwise,
    line: () => m['site.tools.dkimKeyGenerator.private.pkcs1Line'](),
  },
  {
    value: DKIM_FORMS.SEED,
    label: () => m['site.tools.dkimKeyGenerator.private.seed'](),
    icon: Plant,
    line: () => m['site.tools.dkimKeyGenerator.private.seedLine'](),
  },
]

export const SITE_TOOL_DKIM_SERVER_FACES: SiteToolDkimServerFace[] = [
  { value: DKIM_SERVERS.OPENDKIM, label: 'OpenDKIM', icon: EnvelopeSimple },
  { value: DKIM_SERVERS.RSPAMD, label: 'Rspamd', icon: ShieldCheck },
  { value: DKIM_SERVERS.NODEMAILER, label: 'Nodemailer', icon: Code },
]

export const SITE_TOOL_DKIM_FILE_TYPE: string = 'application/octet-stream'

export const SITE_TOOL_DKIM_MASK: string = '•'.repeat(44)

export const SITE_TOOL_DKIM_MASK_LINES: number = 3
