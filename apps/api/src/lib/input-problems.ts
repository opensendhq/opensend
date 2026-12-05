import { z, type ZodError, type ZodIssue } from 'zod'
import { INPUT_CHOICE_QUOTES, INPUT_CHOICE_SEPARATOR, INPUT_DATETIME_EXAMPLE, INPUT_TYPE_WORDS, INPUT_UNKNOWN_TYPE_WORDS, INPUT_VALUE_SUBJECT, MAX_INPUT_OPTIONS_SHOWN } from '#api/constants/input-problems'
import type { InputProblem, InputProblemOptions } from '#api/types/interfaces/input-problems'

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

const fieldOf = (root: string, path: readonly (string | number)[]): string =>
  [root, ...path].filter((part) => part !== '').join('.')

const counted = (amount: number | bigint, one: string, many: string): string =>
  `${amount} ${Number(amount) === 1 ? one : many}`

const sizeWords = (issue: z.ZodTooSmallIssue | z.ZodTooBigIssue, name: string): string => {
  const small = issue.code === z.ZodIssueCode.too_small
  const limit = issue.code === z.ZodIssueCode.too_small ? issue.minimum : issue.maximum
  const bound = issue.exact ? 'exactly' : small ? 'at least' : 'at most'
  if (issue.type === 'string') {
    if (small && !issue.exact && Number(limit) === 1) return `${name} cannot be empty.`
    return `${name} takes ${bound} ${counted(limit, 'character', 'characters')}.`
  }
  if (issue.type === 'array' || issue.type === 'set') {
    return `${name} takes ${bound} ${counted(limit, 'item', 'items')}.`
  }
  if (issue.type === 'date') return `${name} is too ${small ? 'early' : 'late'}.`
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

const formatWords = (issue: z.ZodInvalidStringIssue, name: string): string => {
  const check = issue.validation
  if (typeof check !== 'string') {
    if ('includes' in check) return `${name} has to contain "${check.includes}".`
    if ('startsWith' in check) return `${name} has to start with "${check.startsWith}".`
    return `${name} has to end with "${check.endsWith}".`
  }
  if (check === 'email') return `${name} is not an email address.`
  if (check === 'url') return `${name} is not a web address.`
  if (check === 'datetime') {
    return `${name} has to be a time with its offset, such as ${INPUT_DATETIME_EXAMPLE}.`
  }
  return `${name} is not in the format this takes.`
}

const wordsFor = (issue: ZodIssue, name: string): string => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      return issue.received === z.ZodParsedType.undefined
        ? `${name} is missing. It takes ${typeWords(issue.expected)}.`
        : `${name} has to be ${typeWords(issue.expected)}, not ${typeWords(issue.received)}.`
    case z.ZodIssueCode.invalid_literal:
      return `${name} has to be ${JSON.stringify(issue.expected)}.`
    case z.ZodIssueCode.unrecognized_keys:
      return `${name} does not take ${listed(issue.keys.map((key) => `"${key}"`))}.`
    case z.ZodIssueCode.invalid_union_discriminator:
    case z.ZodIssueCode.invalid_enum_value:
      return `${name} has to be one of: ${listed(issue.options)}.`
    case z.ZodIssueCode.invalid_string:
      return formatWords(issue, name)
    case z.ZodIssueCode.too_small:
    case z.ZodIssueCode.too_big:
      return sizeWords(issue, name)
    case z.ZodIssueCode.invalid_date:
      return `${name} is not a date.`
    case z.ZodIssueCode.not_multiple_of:
      return `${name} has to be a multiple of ${issue.multipleOf}.`
    case z.ZodIssueCode.not_finite:
      return `${name} has to be a finite number.`
    default:
      return `${name} is not valid.`
  }
}

const isStockMessage = (issue: ZodIssue): boolean =>
  z.defaultErrorMap(issue, { data: undefined, defaultError: issue.message }).message ===
  issue.message

const closestBranch = (errors: readonly ZodError[]): readonly ZodIssue[] =>
  errors.reduce<readonly ZodIssue[] | null>(
    (best, entry) => (best === null || entry.issues.length < best.length ? entry.issues : best),
    null,
  ) ?? []

const problemsOf = (issue: ZodIssue, root: string, subject: string): InputProblem[] => {
  if (issue.code === z.ZodIssueCode.invalid_union) {
    const nested = closestBranch(issue.unionErrors).flatMap((entry) =>
      problemsOf(entry, root, subject),
    )
    if (nested.length > 0) return nested
  }
  const field = fieldOf(root, issue.path)
  return [
    { field, message: isStockMessage(issue) ? wordsFor(issue, field || subject) : issue.message },
  ]
}

export const inputProblemOf = (issue: ZodIssue, options: InputProblemOptions = {}): InputProblem => {
  const [first] = problemsOf(issue, options.root ?? '', options.subject ?? INPUT_VALUE_SUBJECT)
  return first ?? { field: fieldOf(options.root ?? '', issue.path), message: issue.message }
}

export const inputProblemText = (issue: ZodIssue, options: InputProblemOptions = {}): string => {
  const found = inputProblemOf(issue, options)
  return isStockMessage(issue) || !found.field ? found.message : `${found.field}: ${found.message}`
}
