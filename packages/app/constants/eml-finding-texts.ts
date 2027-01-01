import { EML_FINDING_IDS, EML_LIMITS, EML_SEAL_KINDS } from '@/constants/eml'
import type { EmlFindingId, EmlLimit, EmlSealKind } from '@/types/types/eml'
import type { EmlFindingText } from '@/types/interfaces/eml'
import { m } from '@repo/messages/paraglide/messages'

export const EML_FINDING_TEXTS: Record<EmlFindingId, EmlFindingText> = {
  [EML_FINDING_IDS.CUT]: {
    title: () => m['site.tools.emlViewer.findings.cutTitle'](),
    line: () => m['site.tools.emlViewer.findings.cutLine'](),
  },
  [EML_FINDING_IDS.LIMITS]: {
    title: () => m['site.tools.emlViewer.findings.limitsTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.limitsLine'](values),
  },
  [EML_FINDING_IDS.FROM_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.fromMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.fromMissingLine'](),
  },
  [EML_FINDING_IDS.FROM_NAME]: {
    title: () => m['site.tools.emlViewer.findings.fromNameTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.fromNameLine'](values),
  },
  [EML_FINDING_IDS.FROM_FOREIGN]: {
    title: () => m['site.tools.emlViewer.findings.fromForeignTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.fromForeignLine'](values),
  },
  [EML_FINDING_IDS.DATE_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.dateMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.dateMissingLine'](),
  },
  [EML_FINDING_IDS.ID_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.idMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.idMissingLine'](),
  },
  [EML_FINDING_IDS.TWICE]: {
    title: (values) => m['site.tools.emlViewer.findings.twiceTitle'](values),
    line: () => m['site.tools.emlViewer.findings.twiceLine'](),
  },
  [EML_FINDING_IDS.CHECKS_PASSED]: {
    title: () => m['site.tools.emlViewer.findings.checksPassedTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.checksPassedLine'](values),
  },
  [EML_FINDING_IDS.CHECKS_FAILED]: {
    title: () => m['site.tools.emlViewer.findings.checksFailedTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.checksFailedLine'](values),
  },
  [EML_FINDING_IDS.CHECKS_MIXED]: {
    title: () => m['site.tools.emlViewer.findings.checksMixedTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.checksMixedLine'](values),
  },
  [EML_FINDING_IDS.CHECKS_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.checksMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.checksMissingLine'](),
  },
  [EML_FINDING_IDS.LOCAL]: {
    title: () => m['site.tools.emlViewer.findings.localTitle'](),
    line: () => m['site.tools.emlViewer.findings.localLine'](),
  },
  [EML_FINDING_IDS.SIGNED]: {
    title: () => m['site.tools.emlViewer.findings.signedTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.signedLine'](values),
  },
  [EML_FINDING_IDS.SIGNED_SIBLING]: {
    title: () => m['site.tools.emlViewer.findings.signedSiblingTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.signedSiblingLine'](values),
  },
  [EML_FINDING_IDS.SIGNED_OTHER]: {
    title: () => m['site.tools.emlViewer.findings.signedOtherTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.signedOtherLine'](values),
  },
  [EML_FINDING_IDS.UNSIGNED]: {
    title: () => m['site.tools.emlViewer.findings.unsignedTitle'](),
    line: () => m['site.tools.emlViewer.findings.unsignedLine'](),
  },
  [EML_FINDING_IDS.SIGNED_OLD]: {
    title: () => m['site.tools.emlViewer.findings.signedOldTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.signedOldLine'](values),
  },
  [EML_FINDING_IDS.SIGNED_PARTLY]: {
    title: () => m['site.tools.emlViewer.findings.signedPartlyTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.signedPartlyLine'](values),
  },
  [EML_FINDING_IDS.BODY_SAME]: {
    title: () => m['site.tools.emlViewer.findings.bodySameTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.bodySameLine'](values),
  },
  [EML_FINDING_IDS.BODY_CHANGED]: {
    title: () => m['site.tools.emlViewer.findings.bodyChangedTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.bodyChangedLine'](values),
  },
  [EML_FINDING_IDS.REPLY_OTHER]: {
    title: () => m['site.tools.emlViewer.findings.replyOtherTitle'](),
    line: (values) => m['site.tools.emlViewer.findings.replyOtherLine'](values),
  },
  [EML_FINDING_IDS.ONE_CLICK]: {
    title: () => m['site.tools.emlViewer.findings.oneClickTitle'](),
    line: () => m['site.tools.emlViewer.findings.oneClickLine'](),
  },
  [EML_FINDING_IDS.ONE_CLICK_UNSIGNED]: {
    title: () => m['site.tools.emlViewer.findings.oneClickUnsignedTitle'](),
    line: () => m['site.tools.emlViewer.findings.oneClickUnsignedLine'](),
  },
  [EML_FINDING_IDS.ONE_CLICK_BROKEN]: {
    title: () => m['site.tools.emlViewer.findings.oneClickBrokenTitle'](),
    line: () => m['site.tools.emlViewer.findings.oneClickBrokenLine'](),
  },
  [EML_FINDING_IDS.ONE_CLICK_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.oneClickMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.oneClickMissingLine'](),
  },
  [EML_FINDING_IDS.LEAVE_MISSING]: {
    title: () => m['site.tools.emlViewer.findings.leaveMissingTitle'](),
    line: () => m['site.tools.emlViewer.findings.leaveMissingLine'](),
  },
  [EML_FINDING_IDS.HTML_ONLY]: {
    title: () => m['site.tools.emlViewer.findings.htmlOnlyTitle'](),
    line: () => m['site.tools.emlViewer.findings.htmlOnlyLine'](),
  },
  [EML_FINDING_IDS.TEXT_ONLY]: {
    title: () => m['site.tools.emlViewer.findings.textOnlyTitle'](),
    line: () => m['site.tools.emlViewer.findings.textOnlyLine'](),
  },
  [EML_FINDING_IDS.NO_BODY]: {
    title: () => m['site.tools.emlViewer.findings.noBodyTitle'](),
    line: () => m['site.tools.emlViewer.findings.noBodyLine'](),
  },
  [EML_FINDING_IDS.HTML_LARGE]: {
    title: (values) => m['site.tools.emlViewer.findings.htmlLargeTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.htmlLargeLine'](values),
  },
  [EML_FINDING_IDS.LINK_OTHER]: {
    title: (values) => m['site.tools.emlViewer.findings.linkOtherTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.linkOtherLine'](values),
  },
  [EML_FINDING_IDS.PICTURES_OUTSIDE]: {
    title: (values) => m['site.tools.emlViewer.findings.picturesOutsideTitle'](values),
    line: () => m['site.tools.emlViewer.findings.picturesOutsideLine'](),
  },
  [EML_FINDING_IDS.PIXEL]: {
    title: (values) => m['site.tools.emlViewer.findings.pixelTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.pixelLine'](values),
  },
  [EML_FINDING_IDS.FILE_RISKY]: {
    title: (values) => m['site.tools.emlViewer.findings.fileRiskyTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.fileRiskyLine'](values),
  },
  [EML_FINDING_IDS.LINES_LONG]: {
    title: (values) => m['site.tools.emlViewer.findings.linesLongTitle'](values),
    line: () => m['site.tools.emlViewer.findings.linesLongLine'](),
  },
  [EML_FINDING_IDS.CHARSET_UNKNOWN]: {
    title: (values) => m['site.tools.emlViewer.findings.charsetUnknownTitle'](values),
    line: () => m['site.tools.emlViewer.findings.charsetUnknownLine'](),
  },
  [EML_FINDING_IDS.SEALED]: {
    title: (values) => m['site.tools.emlViewer.findings.sealedTitle'](values),
    line: () => m['site.tools.emlViewer.findings.sealedLine'](),
  },
  [EML_FINDING_IDS.SEAL_PACKED]: {
    title: (values) => m['site.tools.emlViewer.findings.sealPackedTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.sealPackedLine'](values),
  },
  [EML_FINDING_IDS.SEAL_UNCHECKED]: {
    title: (values) => m['site.tools.emlViewer.findings.sealUncheckedTitle'](values),
    line: (values) => m['site.tools.emlViewer.findings.sealUncheckedLine'](values),
  },
  [EML_FINDING_IDS.BOUNCE]: {
    title: () => m['site.tools.emlViewer.findings.bounceTitle'](),
    line: () => m['site.tools.emlViewer.findings.bounceLine'](),
  },
  [EML_FINDING_IDS.MAILBOX]: {
    title: () => m['site.tools.emlViewer.findings.mailboxTitle'](),
    line: () => m['site.tools.emlViewer.findings.mailboxLine'](),
  },
}

export const EML_LIMIT_TEXTS: Record<EmlLimit, () => string> = {
  [EML_LIMITS.PARTS]: () => m['site.tools.emlViewer.limits.parts'](),
  [EML_LIMITS.DEPTH]: () => m['site.tools.emlViewer.limits.depth'](),
  [EML_LIMITS.HEADERS]: () => m['site.tools.emlViewer.limits.headers'](),
  [EML_LIMITS.TEXT]: () => m['site.tools.emlViewer.limits.text'](),
}

export const EML_SEAL_NAMES: Record<EmlSealKind, string> = {
  [EML_SEAL_KINDS.SMIME_SEALED]: 'S/MIME',
  [EML_SEAL_KINDS.SMIME_PACKED]: 'S/MIME',
  [EML_SEAL_KINDS.SMIME_SIGNED]: 'S/MIME',
  [EML_SEAL_KINDS.PGP_SEALED]: 'OpenPGP',
  [EML_SEAL_KINDS.PGP_SIGNED]: 'OpenPGP',
}

export const EML_SERVER_UNKNOWN = (): string => m['site.tools.emlViewer.serverUnknown']()

export const emlLinkText = (shown: string, opened: string): string =>
  m['site.tools.emlViewer.linkPair']({ shown, opened })
