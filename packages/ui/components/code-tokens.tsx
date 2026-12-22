import { TOKEN_CLASS } from '#ui/constants/docs'
import type { CodeTokensProps } from '#ui/types/interfaces/docs'
import { Fragment } from 'react'

export function CodeTokens({ tokens, breakable = false }: CodeTokensProps) {
  return tokens.map((token, index) => (
    // eslint-disable-next-line no-array-index-key
    <Fragment key={index}>
      <span className={TOKEN_CLASS[token.kind]}>{token.text}</span>
      {breakable ? <wbr /> : null}
    </Fragment>
  ))
}
