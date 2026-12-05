import {
  FIELD_VALUE_KINDS,
  FONT_FAMILY_PATTERN,
  PARTIAL_PLACEHOLDER_PATTERN,
  PLACEHOLDER_SAMPLE_TOKEN,
  SIZE_VALUE_PATTERN,
  TEMPLATE_URL_SCHEMES,
  WHOLE_PLACEHOLDER_PATTERN,
} from '#ui/constants/template-validation'
import { isCssColour, parseLength, readLengthText } from '#ui/lib/css-values'
import { m } from '@repo/messages/paraglide/messages'
import type { FieldValueRule } from '#ui/types/interfaces/templates'
import type { LengthRules } from '#ui/types/interfaces/lib'

const urlProblem = (value: string): string | null => {
  if (WHOLE_PLACEHOLDER_PATTERN.test(value)) return null
  if (PARTIAL_PLACEHOLDER_PATTERN.test(value))
    return m['app.templates.validation.urlPlaceholder']({ token: PLACEHOLDER_SAMPLE_TOKEN })

  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    return m['app.templates.validation.urlAbsolute']()
  }
  if (TEMPLATE_URL_SCHEMES.includes(parsed.protocol)) return null
  return m['app.templates.validation.urlScheme']({
    schemes: TEMPLATE_URL_SCHEMES.map((scheme) => scheme.replace(':', '')).join(', '),
  })
}

export const fieldValueProblem = (rule: FieldValueRule, text: string): string | null => {
  const trimmed = text.trim()
  if (!trimmed) return rule.required ? m['app.templates.validation.required']() : null
  if (trimmed.length > rule.max) return m['app.templates.validation.tooLong']({ max: rule.max })
  if (rule.kind === FIELD_VALUE_KINDS.URL) return urlProblem(trimmed)
  if (rule.kind === FIELD_VALUE_KINDS.SIZE && !SIZE_VALUE_PATTERN.test(trimmed))
    return m['app.templates.validation.size']()
  return null
}

export const fieldValueBlocked = (rule: FieldValueRule, text: string): boolean => {
  const trimmed = text.trim()
  if (!trimmed) return Boolean(rule.required)
  if (trimmed.length > rule.max) return true
  return rule.kind === FIELD_VALUE_KINDS.URL && urlProblem(trimmed) !== null
}

export const lengthValueProblem = (text: string, rules: LengthRules): string | null => {
  const trimmed = text.trim()
  if (!trimmed) return null

  const reading = readLengthText(trimmed, rules)
  if (!reading.ok) {
    const units = rules.units.filter(Boolean).join(', ')
    return rules.keywords && rules.keywords.length > 0
      ? m['app.templates.validation.unitsKeywords']({ units, keywords: rules.keywords.join(', ') })
      : m['app.templates.validation.units']({ units })
  }

  const parsed = parseLength(trimmed)
  if (rules.min !== undefined && parsed && parsed.amount < rules.min)
    return m['app.templates.validation.min']({ min: rules.min })
  return null
}

export const colourValueProblem = (text: string): string | null => {
  const trimmed = text.trim()
  if (!trimmed) return null
  return isCssColour(trimmed) ? null : m['app.templates.validation.colour']()
}

export const fontFamilyProblem = (value: string | undefined): string | null =>
  !value || FONT_FAMILY_PATTERN.test(value) ? null : m['app.templates.validation.fontFamily']()
