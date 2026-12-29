export const LOG_CAUSES_MAX: number = 3

export const LOG_MESSAGE_MAX: number = 300

export const LOG_MESSAGE_READ: number = 10_000

export const LOG_TRACE_MAX: number = 5

export const LOG_TRACE_START: string = 'at '

export const LOG_LINE_BREAK: string = '\n'

export const LOG_WORD_GAPS: RegExp = /([\s<>"'(),;:]+)/

export const LOG_ADDRESS_SIGN: string = '@'

export const LOG_ADDRESS_HIDDEN: string = '(address)'

export const LOG_QUOTING_ERRORS: RegExp = /^(?:SyntaxError$|AI_(?!APICallError$))/
