import { SITE_SETTING_SIGN } from '@/constants/site'
import { TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { Token, TokenKind } from '@repo/ui/types/types/docs'

export const siteSettingTokens = (
  name: string,
  value: string,
  kind: TokenKind = TOKEN_KINDS.HOLE,
): Token[] => [
  { text: name, kind: TOKEN_KINDS.KEY },
  { text: SITE_SETTING_SIGN, kind: TOKEN_KINDS.PUNCT },
  { text: value, kind },
]
