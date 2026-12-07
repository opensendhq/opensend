export const INPUT_TYPE_WORDS: Readonly<Record<string, string>> = {
  string: 'text',
  number: 'a number',
  integer: 'a whole number',
  int: 'a whole number',
  float: 'a decimal number',
  bigint: 'a whole number',
  boolean: 'true or false',
  array: 'a list',
  object: 'an object',
  record: 'an object',
  tuple: 'a list',
  date: 'a date',
  null: 'null',
  undefined: 'nothing',
  nan: 'something that is not a number',
  map: 'an object',
  set: 'a list',
}

export const INPUT_UNKNOWN_TYPE_WORDS: string = 'another kind of value'

export const INPUT_CHOICE_SEPARATOR: string = ' | '

export const INPUT_CHOICE_QUOTES: RegExp = /^'|'$/g

export const INPUT_VALUE_SUBJECT: string = 'The value'

export const INPUT_DATETIME_EXAMPLE: string = '2026-10-13T09:00:00Z'

export const MAX_INPUT_OPTIONS_SHOWN: number = 16

export const INPUT_RECEIVED: RegExp = /received (\S+)$/

export const INPUT_STOCK_TYPE_MESSAGE: RegExp = /^Invalid input: expected \S+, received \S+$/

export const INPUT_WHOLE: string = 'int'

export const INPUT_NUMBER: string = 'number'

export const INPUT_DECIMAL: string = 'float'

export const INPUT_MISSING_SUFFIX: string = ', received undefined'
