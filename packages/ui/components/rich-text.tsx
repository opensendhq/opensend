import { RichTextLink } from '#ui/components/rich-text/rich-text-link'
import type { RichTextProps } from '#ui/types/interfaces/ui'
import { Fragment, type ReactNode } from 'react'

export function RichText({ text, links, renderers }: RichTextProps) {
  const pattern = /<([a-z][a-zA-Z0-9]*)>([\s\S]*?)<\/\1>/g
  const nodes: ReactNode[] = []
  let cursor = 0

  for (const match of text.matchAll(pattern)) {
    const [whole, tag = '', inner = ''] = match
    const start = match.index ?? 0
    if (start > cursor) nodes.push(text.slice(cursor, start))

    const render = renderers?.[tag]
    const href = links?.[tag]
    if (render) nodes.push(<Fragment key={start}>{render(inner)}</Fragment>)
    else if (tag === 'b') nodes.push(<strong key={start}>{inner}</strong>)
    else if (href)
      nodes.push(
        <RichTextLink key={start} href={href}>
          {inner}
        </RichTextLink>,
      )
    else nodes.push(inner)

    cursor = start + whole.length
  }

  if (cursor < text.length) nodes.push(text.slice(cursor))

  return <>{nodes}</>
}
