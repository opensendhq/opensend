import type {
  WebhookBodyChanges,
  WebhookFormatIds,
  WebhookGaps,
  WebhookHashUses,
  WebhookKeyUses,
  WebhookSecretNotes,
  WebhookShapes,
  WebhookSignedTexts,
  WebhookSpellings,
  WebhookWritings,
} from '@/types/interfaces/webhook-signature'

export type WebhookFormatId = WebhookFormatIds[keyof WebhookFormatIds]

export type WebhookShape = WebhookShapes[keyof WebhookShapes]

export type WebhookSpelling = WebhookSpellings[keyof WebhookSpellings]

export type WebhookWriting = WebhookWritings[keyof WebhookWritings]

export type WebhookKeyUse = WebhookKeyUses[keyof WebhookKeyUses]

export type WebhookSignedText = WebhookSignedTexts[keyof WebhookSignedTexts]

export type WebhookBodyChange = WebhookBodyChanges[keyof WebhookBodyChanges]

export type WebhookHashUse = WebhookHashUses[keyof WebhookHashUses]

export type WebhookSecretNote = WebhookSecretNotes[keyof WebhookSecretNotes]

export type WebhookGap = WebhookGaps[keyof WebhookGaps]

export type WebhookHeaders = Map<string, string>
