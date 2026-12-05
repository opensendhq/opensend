export interface FormStatuses {
    DRAFT: 'draft'
    LIVE: 'live'
    PAUSED: 'paused'
}

export const FORM_STATUSES: FormStatuses = {
    DRAFT: 'draft',
    LIVE: 'live',
    PAUSED: 'paused'
}

export interface FormSubmissionStatuses {
    PENDING: 'pending'
    ADDED: 'added'
}

export const FORM_SUBMISSION_STATUSES: FormSubmissionStatuses = {
    PENDING: 'pending',
    ADDED: 'added'
}

export interface FormFieldTypes {
    EMAIL: 'email'
    TEXT: 'text'
    TEXTAREA: 'textarea'
    NUMBER: 'number'
    PHONE: 'phone'
    URL: 'url'
    DATE: 'date'
    SELECT: 'select'
    RADIO: 'radio'
    CHECKBOXES: 'checkboxes'
    CHECKBOX: 'checkbox'
    CONSENT: 'consent'
    AUDIENCES: 'audiences'
    HIDDEN: 'hidden'
    HEADING: 'heading'
    PARAGRAPH: 'paragraph'
    DIVIDER: 'divider'
}

export const FORM_FIELD_TYPES: FormFieldTypes = {
    EMAIL: 'email',
    TEXT: 'text',
    TEXTAREA: 'textarea',
    NUMBER: 'number',
    PHONE: 'phone',
    URL: 'url',
    DATE: 'date',
    SELECT: 'select',
    RADIO: 'radio',
    CHECKBOXES: 'checkboxes',
    CHECKBOX: 'checkbox',
    CONSENT: 'consent',
    AUDIENCES: 'audiences',
    HIDDEN: 'hidden',
    HEADING: 'heading',
    PARAGRAPH: 'paragraph',
    DIVIDER: 'divider'
}

export interface FormStarterSlugs {
    BLANK: 'blank'
    NEWSLETTER: 'newsletter'
    WAITLIST: 'waitlist'
    EVENT: 'event'
    EARLY_ACCESS: 'early-access'
    CONTACT: 'contact'
}

export const FORM_STARTER_SLUGS: FormStarterSlugs = {
    BLANK: 'blank',
    NEWSLETTER: 'newsletter',
    WAITLIST: 'waitlist',
    EVENT: 'event',
    EARLY_ACCESS: 'early-access',
    CONTACT: 'contact'
}

export interface FormConfirmSources {
    LINK: 'link'
    APPROVAL: 'approval'
}

export const FORM_CONFIRM_SOURCES: FormConfirmSources = {
    LINK: 'link',
    APPROVAL: 'approval'
}

export interface FormContactFields {
    EMAIL: 'email'
    FIRST_NAME: 'firstName'
    LAST_NAME: 'lastName'
    NAME: 'name'
    PHONE: 'phone'
    COMPANY: 'company'
    JOB_TITLE: 'jobTitle'
    WEBSITE: 'website'
    BIRTHDAY: 'birthday'
}

export const FORM_CONTACT_FIELDS: FormContactFields = {
    EMAIL: 'email',
    FIRST_NAME: 'firstName',
    LAST_NAME: 'lastName',
    NAME: 'name',
    PHONE: 'phone',
    COMPANY: 'company',
    JOB_TITLE: 'jobTitle',
    WEBSITE: 'website',
    BIRTHDAY: 'birthday'
}

export interface FormFieldWidths {
    FULL: 'full'
    HALF: 'half'
}

export const FORM_FIELD_WIDTHS: FormFieldWidths = {
    FULL: 'full',
    HALF: 'half'
}

export interface FormFonts {
    SYSTEM: 'system'
    SANS: 'sans'
    SERIF: 'serif'
    MONO: 'mono'
}

export const FORM_FONTS: FormFonts = {
    SYSTEM: 'system',
    SANS: 'sans',
    SERIF: 'serif',
    MONO: 'mono'
}

export interface FormRadii {
    NONE: 'none'
    SM: 'sm'
    MD: 'md'
    LG: 'lg'
    FULL: 'full'
}

export const FORM_RADII: FormRadii = {
    NONE: 'none',
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
    FULL: 'full'
}

export interface FormWidths {
    NARROW: 'narrow'
    NORMAL: 'normal'
    WIDE: 'wide'
}

export const FORM_WIDTHS: FormWidths = {
    NARROW: 'narrow',
    NORMAL: 'normal',
    WIDE: 'wide'
}

export interface FormLayouts {
    CARD: 'card'
    PLAIN: 'plain'
}

export const FORM_LAYOUTS: FormLayouts = {
    CARD: 'card',
    PLAIN: 'plain'
}

export interface FormAligns {
    LEFT: 'left'
    CENTER: 'center'
}

export const FORM_ALIGNS: FormAligns = {
    LEFT: 'left',
    CENTER: 'center'
}

export interface FormSuccessActions {
    MESSAGE: 'message'
    REDIRECT: 'redirect'
}

export const FORM_SUCCESS_ACTIONS: FormSuccessActions = {
    MESSAGE: 'message',
    REDIRECT: 'redirect'
}

export interface FormSenderIssues {
    MISSING: 'missing'
    NOT_SENDABLE: 'not_sendable'
    NOT_ALLOWED: 'not_allowed'
}

export const FORM_SENDER_ISSUES: FormSenderIssues = {
    MISSING: 'missing',
    NOT_SENDABLE: 'not_sendable',
    NOT_ALLOWED: 'not_allowed'
}

export interface FormFieldErrors {
    REQUIRED: 'required'
    EMAIL: 'email'
    NUMBER: 'number'
    MIN: 'min'
    MAX: 'max'
    TOO_SHORT: 'too_short'
    TOO_LONG: 'too_long'
    URL: 'url'
    DATE: 'date'
    PHONE: 'phone'
    OPTION: 'option'
    UNDELIVERABLE: 'undeliverable'
    DISPOSABLE: 'disposable'
    MAILBOX_NOT_FOUND: 'mailbox_not_found'
}

export const FORM_FIELD_ERRORS: FormFieldErrors = {
    REQUIRED: 'required',
    EMAIL: 'email',
    NUMBER: 'number',
    MIN: 'min',
    MAX: 'max',
    TOO_SHORT: 'too_short',
    TOO_LONG: 'too_long',
    URL: 'url',
    DATE: 'date',
    PHONE: 'phone',
    OPTION: 'option',
    UNDELIVERABLE: 'undeliverable',
    DISPOSABLE: 'disposable',
    MAILBOX_NOT_FOUND: 'mailbox_not_found'
}

export interface FormSubscribeOutcomes {
    ADDED: 'added'
    PENDING: 'pending'
}

export const FORM_SUBSCRIBE_OUTCOMES: FormSubscribeOutcomes = {
    ADDED: 'added',
    PENDING: 'pending'
}