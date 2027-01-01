import type {
  CssMistakeKinds,
  CssRuleKinds,
  EmailClients,
  EmailSupports,
  HtmlEmailCheckIds,
  HtmlEmailLinkKinds,
  HtmlEmailPictureKinds,
  HtmlTokenKinds,
} from '@/types/interfaces/html-email'

export type HtmlTokenKind = HtmlTokenKinds[keyof HtmlTokenKinds]

export type CssRuleKind = CssRuleKinds[keyof CssRuleKinds]

export type CssMistakeKind = CssMistakeKinds[keyof CssMistakeKinds]

export type EmailSupport = EmailSupports[keyof EmailSupports]

export type EmailClient = EmailClients[keyof EmailClients]

export type EmailClientSupport = Record<EmailClient, EmailSupport>

export type GmailProperties = ReadonlySet<string>

export type HtmlEmailPictureKind = HtmlEmailPictureKinds[keyof HtmlEmailPictureKinds]

export type HtmlEmailLinkKind = HtmlEmailLinkKinds[keyof HtmlEmailLinkKinds]

export type HtmlEmailCheckId = HtmlEmailCheckIds[keyof HtmlEmailCheckIds]
