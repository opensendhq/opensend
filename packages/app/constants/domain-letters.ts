export const DOMAIN_CODED_START: string = 'xn--'

export const DOMAIN_CODE_BREAK: string = '-'

export const PUNYCODE_BASE: number = 36

export const PUNYCODE_LEAST: number = 1

export const PUNYCODE_MOST: number = 26

export const PUNYCODE_RANGE: number = PUNYCODE_BASE - PUNYCODE_LEAST

export const PUNYCODE_SKEW: number = 38

export const PUNYCODE_DAMP: number = 700

export const PUNYCODE_BIAS: number = 72

export const PUNYCODE_FIRST: number = 128

export const PUNYCODE_LETTERS_MOST: number = 63

export const DOMAIN_PLAIN: RegExp = /^\p{ASCII}*$/u

export const DOMAIN_LATIN: RegExp = /\p{Script=Latin}/u

export const DOMAIN_NOT_LATIN: RegExp = /(?!\p{Script=Latin})\p{L}/u
