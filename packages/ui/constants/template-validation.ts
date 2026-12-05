import type { FieldValueKinds } from '#ui/types/interfaces/template-validation'
export { FONT_FAMILY_PATTERN } from '@repo/api/constants/fonts'

export const FIELD_VALUE_KINDS: FieldValueKinds = {
  URL: 'url',
  TEXT: 'text',
  SIZE: 'size',
}

export const TEMPLATE_URL_SCHEMES: string[] = ['http:', 'https:', 'mailto:', 'tel:', 'cid:']

export const PLACEHOLDER_SAMPLE_TOKEN: string = '{{url}}'

export const WHOLE_PLACEHOLDER_PATTERN: RegExp = /^\{\{\s*[A-Za-z][A-Za-z0-9_]{0,63}\s*\}\}$/

export const PARTIAL_PLACEHOLDER_PATTERN: RegExp = /\{\{\s*[A-Za-z][A-Za-z0-9_]{0,63}\s*\}\}/

export const SIZE_VALUE_PATTERN: RegExp = /^(?:auto|-?[\d.]+(?:px|pt|em|rem|%)?)$/i
