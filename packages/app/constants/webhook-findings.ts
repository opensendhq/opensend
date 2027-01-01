import {
  WEBHOOK_BODY_CHANGES,
  WEBHOOK_BODY_LIMIT,
  WEBHOOK_GAPS,
  WEBHOOK_HASH_USES,
  WEBHOOK_HEADERS_LIMIT,
  WEBHOOK_KEY_USES,
  WEBHOOK_SECRET_NOTES,
  WEBHOOK_WRITINGS,
} from '@/constants/webhook-signature'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { homepageCount } from '@/lib/homepage-pricing'
import type { WebhookEmpty, WebhookFace } from '@/types/interfaces/webhook-signature'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type {
  WebhookBodyChange,
  WebhookGap,
  WebhookHashUse,
  WebhookKeyUse,
  WebhookSecretNote,
  WebhookWriting,
} from '@/types/types/webhook-signature'
import { m } from '@repo/messages/paraglide/messages'

export const WEBHOOK_CHANGE_FACES: Record<WebhookBodyChange, WebhookFace> = {
  [WEBHOOK_BODY_CHANGES.TRIMMED]: {
    title: () => m['site.tools.webhookSignatureChecker.change.trimmedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.trimmedLine'](),
  },
  [WEBHOOK_BODY_CHANGES.LINE]: {
    title: () => m['site.tools.webhookSignatureChecker.change.lineTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.lineLine'](),
  },
  [WEBHOOK_BODY_CHANGES.RETURNS]: {
    title: () => m['site.tools.webhookSignatureChecker.change.returnsTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.returnsLine'](),
  },
  [WEBHOOK_BODY_CHANGES.COMPACT]: {
    title: () => m['site.tools.webhookSignatureChecker.change.compactTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.compactLine'](),
  },
  [WEBHOOK_BODY_CHANGES.SPACED]: {
    title: () => m['site.tools.webhookSignatureChecker.change.spacedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.spacedLine'](),
  },
  [WEBHOOK_BODY_CHANGES.INDENTED]: {
    title: () => m['site.tools.webhookSignatureChecker.change.indentedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.indentedLine'](),
  },
  [WEBHOOK_BODY_CHANGES.REWRITTEN]: {
    title: () => m['site.tools.webhookSignatureChecker.change.rewrittenTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.rewrittenLine'](),
  },
  [WEBHOOK_BODY_CHANGES.SLASHES]: {
    title: () => m['site.tools.webhookSignatureChecker.change.slashesTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.slashesLine'](facts),
  },
  [WEBHOOK_BODY_CHANGES.CODES]: {
    title: () => m['site.tools.webhookSignatureChecker.change.codesTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.codesLine'](facts),
  },
  [WEBHOOK_BODY_CHANGES.CHARACTERS]: {
    title: () => m['site.tools.webhookSignatureChecker.change.charactersTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.charactersLine'](facts),
  },
  [WEBHOOK_BODY_CHANGES.MARKUP]: {
    title: () => m['site.tools.webhookSignatureChecker.change.markupTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.markupLine'](facts),
  },
  [WEBHOOK_BODY_CHANGES.EMPTY]: {
    title: () => m['site.tools.webhookSignatureChecker.change.emptyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.emptyLine'](),
  },
  [WEBHOOK_BODY_CHANGES.UNDEFINED]: {
    title: () => m['site.tools.webhookSignatureChecker.change.undefinedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.change.undefinedLine'](),
  },
  [WEBHOOK_BODY_CHANGES.OBJECT]: {
    title: () => m['site.tools.webhookSignatureChecker.change.objectTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.objectLine'](facts),
  },
  [WEBHOOK_BODY_CHANGES.NO_FIELDS]: {
    title: () => m['site.tools.webhookSignatureChecker.change.noFieldsTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.change.noFieldsLine'](facts),
  },
}

export const WEBHOOK_CHANGE_CODES: Partial<Record<WebhookBodyChange, string>> = {
  [WEBHOOK_BODY_CHANGES.SLASHES]: '\\/',
  [WEBHOOK_BODY_CHANGES.CODES]: '\\u00e9',
  [WEBHOOK_BODY_CHANGES.CHARACTERS]: '\\u00e9',
  [WEBHOOK_BODY_CHANGES.MARKUP]: '\\u003c',
  [WEBHOOK_BODY_CHANGES.OBJECT]: '[object Object]',
  [WEBHOOK_BODY_CHANGES.NO_FIELDS]: '{}',
}

export const WEBHOOK_DECODED_KEY_FACES: Partial<Record<WebhookKeyUse, WebhookFace>> = {
  [WEBHOOK_KEY_USES.TEXT]: {
    title: () => m['site.tools.webhookSignatureChecker.key.wholeTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.key.wholeLine'](),
  },
  [WEBHOOK_KEY_USES.REST]: {
    title: () => m['site.tools.webhookSignatureChecker.key.restTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.key.restLine'](),
  },
}

export const WEBHOOK_KEY_FACES: Partial<Record<WebhookKeyUse, WebhookFace>> = {
  [WEBHOOK_KEY_USES.REST]: {
    title: () => m['site.tools.webhookSignatureChecker.key.cutTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.key.cutLine'](facts),
  },
  [WEBHOOK_KEY_USES.DECODED]: {
    title: () => m['site.tools.webhookSignatureChecker.key.decodedTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.key.decodedLine'](facts),
  },
  [WEBHOOK_KEY_USES.HEX]: {
    title: () => m['site.tools.webhookSignatureChecker.key.hexTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.key.hexLine'](facts),
  },
  [WEBHOOK_KEY_USES.LINE]: {
    title: () => m['site.tools.webhookSignatureChecker.key.spaceTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.key.spaceLine'](),
  },
  [WEBHOOK_KEY_USES.QUOTED]: {
    title: () => m['site.tools.webhookSignatureChecker.key.quotedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.key.quotedLine'](),
  },
}

export const WEBHOOK_HASH_FACES: Partial<Record<WebhookHashUse, WebhookFace>> = {
  [WEBHOOK_HASH_USES.PLAIN]: {
    title: () => m['site.tools.webhookSignatureChecker.hash.plainTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.hash.plainLine'](),
  },
  [WEBHOOK_HASH_USES.JOINED]: {
    title: () => m['site.tools.webhookSignatureChecker.hash.joinedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.hash.joinedLine'](),
  },
  [WEBHOOK_HASH_USES.SWAPPED]: {
    title: () => m['site.tools.webhookSignatureChecker.hash.swappedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.hash.swappedLine'](),
  },
}

export const WEBHOOK_SECRET_FACES: Record<WebhookSecretNote, WebhookFace> = {
  [WEBHOOK_SECRET_NOTES.SPACES]: {
    title: () => m['site.tools.webhookSignatureChecker.find.spacesTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.spacesLine'](),
  },
  [WEBHOOK_SECRET_NOTES.QUOTES]: {
    title: () => m['site.tools.webhookSignatureChecker.find.quotesTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.quotesLine'](),
  },
  [WEBHOOK_SECRET_NOTES.VERSION]: {
    title: () => m['site.tools.webhookSignatureChecker.find.versionTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.versionLine'](),
  },
  [WEBHOOK_SECRET_NOTES.API_KEY]: {
    title: () => m['site.tools.webhookSignatureChecker.find.apiKeyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.apiKeyLine'](),
  },
  [WEBHOOK_SECRET_NOTES.ENDPOINT]: {
    title: () => m['site.tools.webhookSignatureChecker.find.endpointTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.endpointLine'](),
  },
  [WEBHOOK_SECRET_NOTES.PUBLIC_KEY]: {
    title: () => m['site.tools.webhookSignatureChecker.find.publicKeyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.publicKeyLine'](),
  },
  [WEBHOOK_SECRET_NOTES.MASKED]: {
    title: () => m['site.tools.webhookSignatureChecker.find.maskedTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.maskedLine'](),
  },
  [WEBHOOK_SECRET_NOTES.NOT_BASE64]: {
    title: () => m['site.tools.webhookSignatureChecker.find.notBase64Title'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.find.notBase64Line'](facts),
  },
}

export const WEBHOOK_SECRET_KINDS: Partial<Record<WebhookSecretNote, SiteToolFindingKind>> = {
  [WEBHOOK_SECRET_NOTES.SPACES]: SITE_TOOL_FINDING_KINDS.WARN,
  [WEBHOOK_SECRET_NOTES.QUOTES]: SITE_TOOL_FINDING_KINDS.WARN,
  [WEBHOOK_SECRET_NOTES.VERSION]: SITE_TOOL_FINDING_KINDS.INFO,
}

export const WEBHOOK_WRITING_FACES: Record<WebhookWriting, WebhookFace> = {
  [WEBHOOK_WRITINGS.HEX]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownHexTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.ownHexLine'](),
  },
  [WEBHOOK_WRITINGS.CAPITALS]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownCapitalsTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.ownCapitalsLine'](),
  },
  [WEBHOOK_WRITINGS.BASE64]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownBase64Title'](),
    line: () => m['site.tools.webhookSignatureChecker.find.ownBase64Line'](),
  },
  [WEBHOOK_WRITINGS.TWICE]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownTwiceTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.ownTwiceLine'](),
  },
  [WEBHOOK_WRITINGS.SHORT]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownShortTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.find.ownShortLine'](facts),
  },
  [WEBHOOK_WRITINGS.LONG]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownLongTitle'](),
    line: (facts) => m['site.tools.webhookSignatureChecker.find.ownLongLine'](facts),
  },
  [WEBHOOK_WRITINGS.UNREADABLE]: {
    title: () => m['site.tools.webhookSignatureChecker.find.ownUnreadableTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.find.ownUnreadableLine'](),
  },
}

export const WEBHOOK_KEY_LINES: Record<WebhookKeyUse, () => string> = {
  [WEBHOOK_KEY_USES.TEXT]: () => m['site.tools.webhookSignatureChecker.find.foundText'](),
  [WEBHOOK_KEY_USES.REST]: () => m['site.tools.webhookSignatureChecker.find.foundRest'](),
  [WEBHOOK_KEY_USES.DECODED]: () => m['site.tools.webhookSignatureChecker.find.foundDecoded'](),
  [WEBHOOK_KEY_USES.HEX]: () => m['site.tools.webhookSignatureChecker.find.foundHex'](),
  [WEBHOOK_KEY_USES.LINE]: () => m['site.tools.webhookSignatureChecker.find.foundSpaced'](),
  [WEBHOOK_KEY_USES.QUOTED]: () => m['site.tools.webhookSignatureChecker.find.foundQuoted'](),
}

export const WEBHOOK_EMPTY_FACES: Record<WebhookGap, WebhookEmpty> = {
  [WEBHOOK_GAPS.EVERYTHING]: {
    title: () => m['site.tools.webhookSignatureChecker.emptyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.emptyLine'](),
  },
  [WEBHOOK_GAPS.SIGNATURE]: {
    title: () => m['site.tools.webhookSignatureChecker.emptySignatureTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.emptySignatureLine'](),
  },
  [WEBHOOK_GAPS.PARTS]: {
    title: () => m['site.tools.webhookSignatureChecker.emptyPartsTitle'](),
    line: ({ names, inBody }) =>
      inBody
        ? m['site.tools.webhookSignatureChecker.emptyPartsBodyLine']({ names })
        : m['site.tools.webhookSignatureChecker.emptyPartsLine']({ names }),
  },
  [WEBHOOK_GAPS.BODY]: {
    title: () => m['site.tools.webhookSignatureChecker.emptyBodyTitle'](),
    line: () => m['site.tools.webhookSignatureChecker.emptyBodyLine'](),
  },
  [WEBHOOK_GAPS.SECRET]: {
    title: () => m['site.tools.webhookSignatureChecker.emptySecretTitle'](),
    line: ({ name, named }) =>
      named
        ? m['site.tools.webhookSignatureChecker.emptySecretLine']({ name })
        : m['site.tools.webhookSignatureChecker.emptySecretAnyLine'](),
  },
  [WEBHOOK_GAPS.LONG]: {
    title: () => m['site.tools.webhookSignatureChecker.emptyLongTitle'](),
    line: () =>
      m['site.tools.webhookSignatureChecker.emptyLongLine']({
        body: homepageCount(WEBHOOK_BODY_LIMIT),
        headers: homepageCount(WEBHOOK_HEADERS_LIMIT),
      }),
  },
}
