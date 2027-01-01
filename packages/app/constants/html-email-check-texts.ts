import type { HtmlEmailCheckText } from '@/types/interfaces/html-email'
import type { HtmlEmailCheckId } from '@/types/types/html-email'
import { HTML_EMAIL_CHECK_IDS } from '@/constants/html-email'
import { m } from '@repo/messages/paraglide/messages'

export const HTML_EMAIL_CHECK_TEXTS: Record<HtmlEmailCheckId, HtmlEmailCheckText> = {
  [HTML_EMAIL_CHECK_IDS.SIZE_FINE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.sizeFineTitle'](values),
    line: (values) => m['site.tools.htmlEmailChecker.checks.sizeFineLine'](values),
  },
  [HTML_EMAIL_CHECK_IDS.SIZE_NEAR]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.sizeNearTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.sizeNearLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.SIZE_OVER]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.sizeOverTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.sizeOverLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.STYLE_FINE]: {
    title: () => m['site.tools.htmlEmailChecker.checks.styleFineTitle'](),
    line: (values) => m['site.tools.htmlEmailChecker.checks.styleFineLine'](values),
  },
  [HTML_EMAIL_CHECK_IDS.STYLE_OVER]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.styleOverTitle'](values),
    line: (values) => m['site.tools.htmlEmailChecker.checks.styleOverLine'](values),
  },
  [HTML_EMAIL_CHECK_IDS.STYLE_BODY]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.styleBodyTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.styleBodyLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.STYLE_MISTAKE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.styleMistakeTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.styleMistakeLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.STYLE_SYNTAX]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.styleSyntaxTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.styleSyntaxLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.INLINE_SYNTAX]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.inlineSyntaxTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.inlineSyntaxLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.GMAIL_PROPERTIES]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.gmailPropertiesTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.gmailPropertiesLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.SCRIPT]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.scriptTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.scriptLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.IFRAME]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.iframeTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.iframeLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.HANDLERS]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.handlersTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.handlersLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.UNCLOSED]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.unclosedTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.unclosedLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURES_FINE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.picturesFineTitle'](values),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURE_ADDRESS]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.pictureAddressTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.pictureAddressLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURE_ALT]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.pictureAltTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.pictureAltLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURE_WIDTH]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.pictureWidthTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.pictureWidthLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURE_HTTP]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.pictureHttpTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.pictureHttpLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PICTURE_MOSTLY]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.pictureMostlyTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.pictureMostlyLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINKS_FINE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linksFineTitle'](values),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_NONE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkNoneTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkNoneLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_LOCAL]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkLocalTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkLocalLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_SCRIPT]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkScriptTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkScriptLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_HTTP]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkHttpTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkHttpLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_OTHER]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkOtherTitle'](values),
    line: (values) => m['site.tools.htmlEmailChecker.checks.linkOtherLine'](values),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_SHORT]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkShortTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkShortLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LINK_NAMELESS]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.linkNamelessTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.linkNamelessLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.UNSUBSCRIBE_MISSING]: {
    title: () => m['site.tools.htmlEmailChecker.checks.unsubscribeMissingTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.unsubscribeMissingLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.UNSUBSCRIBE_THERE]: {
    title: () => m['site.tools.htmlEmailChecker.checks.unsubscribeThereTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.unsubscribeThereLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.FRAGMENT]: {
    title: () => m['site.tools.htmlEmailChecker.checks.fragmentTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.fragmentLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.DOCTYPE]: {
    title: () => m['site.tools.htmlEmailChecker.checks.doctypeTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.doctypeLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.LANG]: {
    title: () => m['site.tools.htmlEmailChecker.checks.langTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.langLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.TITLE]: {
    title: () => m['site.tools.htmlEmailChecker.checks.titleTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.titleLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.CHARSET]: {
    title: () => m['site.tools.htmlEmailChecker.checks.charsetTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.charsetLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.CHARSET_OTHER]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.charsetOtherTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.charsetOtherLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.VIEWPORT]: {
    title: () => m['site.tools.htmlEmailChecker.checks.viewportTitle'](),
    line: () => m['site.tools.htmlEmailChecker.checks.viewportLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PREVIEW]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.previewTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.previewLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.PREVIEW_BROWSER]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.previewBrowserTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.previewBrowserLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.TABLE_ROLE]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.tableRoleTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.tableRoleLine'](),
  },
  [HTML_EMAIL_CHECK_IDS.CONTRAST]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.contrastTitle'](values),
    line: (values) => m['site.tools.htmlEmailChecker.checks.contrastLine'](values),
  },
  [HTML_EMAIL_CHECK_IDS.PLACEHOLDERS]: {
    title: (values) => m['site.tools.htmlEmailChecker.checks.placeholdersTitle'](values),
    line: () => m['site.tools.htmlEmailChecker.checks.placeholdersLine'](),
  },
}
