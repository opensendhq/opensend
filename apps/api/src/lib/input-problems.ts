import { z } from 'zod'
import {
  INPUT_CHOICE_QUOTES,
  INPUT_CHOICE_SEPARATOR,
  INPUT_DATETIME_EXAMPLE,
  INPUT_DECIMAL,
  INPUT_MISSING_SUFFIX,
  INPUT_NUMBER,
  INPUT_RECEIVED,
  INPUT_STOCK_TYPE_MESSAGE,
  INPUT_TYPE_WORDS,
  INPUT_UNKNOWN_TYPE_WORDS,
  INPUT_VALUE_SUBJECT,
  INPUT_WHOLE,
  MAX_INPUT_OPTIONS_SHOWN,
} from '#api/constants/input-problems'
import type { InputProblem, InputProblemOptions } from '#api/types/interfaces/input-problems'
import type { InputIssue, InputIssuePath } from '#api/types/types/input-problems'

const listed = (options: readonly unknown[]): string => {
  const shown = options.slice(0, MAX_INPUT_OPTIONS_SHOWN).map(String).join(', ')
  const rest = options.length - MAX_INPUT_OPTIONS_SHOWN
  return rest > 0 ? `${shown} and ${rest} more` : shown
}

const typeWords = (type: string): string => {
  const known = INPUT_TYPE_WORDS[type]
  if (known) return known
  if (!type.includes(INPUT_CHOICE_SEPARATOR)) return INPUT_UNKNOWN_TYPE_WORDS
  const choices = type
    .split(INPUT_CHOICE_SEPARATOR)
    .map((choice) => choice.trim().replace(INPUT_CHOICE_QUOTES, ''))
  return `one of: ${listed(choices)}`
}

const fieldOf = (root: string, path: InputIssuePath): string =>
  [root, ...path.map(String)].filter((part) => part !== '').join('.')

const counted = (amount: number | bigint, one: string, many: string): string =>
  `${amount} ${Number(amount) === 1 ? one : many}`

const sizeWords = (
  issue: z.core.$ZodIssueTooSmall | z.core.$ZodIssueTooBig,
  name: string,
): string => {
  const small = issue.code === 'too_small'
  const limit = issue.code === 'too_small' ? issue.minimum : issue.maximum
  const bound = issue.exact ? 'exactly' : small ? 'at least' : 'at most'
  if (issue.origin === 'string') {
    if (small && !issue.exact && Number(limit) === 1) return `${name} cannot be empty.`
    return `${name} takes ${bound} ${counted(limit, 'character', 'characters')}.`
  }
  if (issue.origin === 'array' || issue.origin === 'set') {
    return `${name} takes ${bound} ${counted(limit, 'item', 'items')}.`
  }
  if (issue.origin === 'date') return `${name} is too ${small ? 'early' : 'late'}.`
  const edge = issue.exact
    ? 'exactly'
    : small
      ? issue.inclusive
        ? 'at least'
        : 'more than'
      : issue.inclusive
        ? 'at most'
        : 'less than'
  return `${name} has to be ${edge} ${limit}.`
}

const formatWords = (issue: z.core.$ZodIssueInvalidStringFormat, name: string): string => {
  if ('includes' in issue) return `${name} has to contain "${issue.includes}".`
  if ('prefix' in issue) return `${name} has to start with "${issue.prefix}".`
  if ('suffix' in issue) return `${name} has to end with "${issue.suffix}".`
  if (issue.format === 'email') return `${name} is not an email address.`
  if (issue.format === 'url') return `${name} is not a web address.`
  if (issue.format === 'datetime') {
    return `${name} has to be a time with its offset, such as ${INPUT_DATETIME_EXAMPLE}.`
  }
  return `${name} is not in the format this takes.`
}

const receivedOf = (issue: z.core.$ZodIssueInvalidType): string => {
  const received = INPUT_RECEIVED.exec(issue.message)?.[1] ?? INPUT_UNKNOWN_TYPE_WORDS
  return issue.expected === INPUT_WHOLE && received === INPUT_NUMBER ? INPUT_DECIMAL : received
}

const wordsFor = (issue: InputIssue, name: string): string => {
  switch (issue.code) {
    case 'invalid_type': {
      const received = receivedOf(issue)
      return received === 'undefined'
        ? `${name} is missing. It takes ${typeWords(issue.expected)}.`
        : `${name} has to be ${typeWords(issue.expected)}, not ${typeWords(received)}.`
    }
    case 'invalid_value':
      if (issue.values.length === 1) return `${name} has to be ${JSON.stringify(issue.values[0])}.`
      return isMissing(issue)
        ? `${name} is missing. It takes one of: ${listed(issue.values)}.`
        : `${name} has to be one of: ${listed(issue.values)}.`
    case 'unrecognized_keys':
      return `${name} does not take ${listed(issue.keys.map((key) => `"${key}"`))}.`
    case 'invalid_union':
      return 'options' in issue && Array.isArray(issue.options) && issue.options.length > 0
        ? `${name} has to be one of: ${listed(issue.options)}.`
        : `${name} is not valid.`
    case 'invalid_format':
      return formatWords(issue, name)
    case 'too_small':
    case 'too_big':
      return sizeWords(issue, name)
    case 'not_multiple_of':
      return `${name} has to be a multiple of ${issue.divisor}.`
    default:
      return `${name} is not valid.`
  }
}

const localeMessageOf = (issue: z.core.$ZodRawIssue): string | undefined => {
  const made = z.config().localeError?.(issue)
  return typeof made === 'string' ? made : made?.message
}

const missingMessageOf = (issue: z.core.$ZodRawIssue): string | undefined => {
  if (issue.code !== 'invalid_value' || issue.input !== undefined) return undefined
  const stock = localeMessageOf(issue)
  return stock === undefined ? undefined : `${stock}${INPUT_MISSING_SUFFIX}`
}

z.config({ customError: missingMessageOf })

const stockMessageOf = (issue: InputIssue): string | undefined =>
  localeMessageOf(issue as unknown as z.core.$ZodRawIssue)

const isMissing = (issue: InputIssue): boolean => issue.message.endsWith(INPUT_MISSING_SUFFIX)

const isStockMessage = (issue: InputIssue): boolean => {
  if (issue.code === 'invalid_type') return INPUT_STOCK_TYPE_MESSAGE.test(issue.message)
  const stock = stockMessageOf(issue)
  return stock === issue.message || `${stock}${INPUT_MISSING_SUFFIX}` === issue.message
}

const closestBranch = (branches: readonly (readonly InputIssue[])[]): readonly InputIssue[] =>
  branches.reduce<readonly InputIssue[] | null>(
    (best, entry) => (best === null || entry.length < best.length ? entry : best),
    null,
  ) ?? []

const problemsOf = (issue: InputIssue, root: string, subject: string): InputProblem[] => {
  if (issue.code === 'invalid_union') {
    const nested = closestBranch(issue.errors).flatMap((entry) =>
      problemsOf({ ...entry, path: [...issue.path, ...entry.path] }, root, subject),
    )
    if (nested.length > 0) return nested
  }
  const field = fieldOf(root, issue.path)
  return [
    { field, message: isStockMessage(issue) ? wordsFor(issue, field || subject) : issue.message },
  ]
}

export const inputProblemOf = (
  issue: InputIssue,
  options: InputProblemOptions = {},
): InputProblem => {
  const [first] = problemsOf(issue, options.root ?? '', options.subject ?? INPUT_VALUE_SUBJECT)
  return first ?? { field: fieldOf(options.root ?? '', issue.path), message: issue.message }
}

export const inputProblemText = (issue: InputIssue, options: InputProblemOptions = {}): string => {
  const found = inputProblemOf(issue, options)
  return isStockMessage(issue) || !found.field ? found.message : `${found.field}: ${found.message}`
}
