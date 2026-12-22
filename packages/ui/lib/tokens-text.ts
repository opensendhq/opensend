import type { Token } from '#ui/types/types/docs'

export const tokensText = (tokens: Token[]): string => tokens.map((token) => token.text).join('')
