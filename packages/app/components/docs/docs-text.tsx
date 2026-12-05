import {
  DOCS_CODE_CLASS,
  DOCS_CODE_SPAN,
  DOCS_CODE_TAG,
  DOCS_LINK_CLASS,
} from '@/constants/docs'
import { DOCS_LINKS } from '@/constants/docs-nav'
import type { DocsTextProps } from '@/types/interfaces/docs'
import { RichText } from '@repo/ui/components/rich-text'

const coded = (inner: string) => <code className={DOCS_CODE_CLASS}>{inner}</code>

export function DocsText({ text, links }: DocsTextProps) {
  return (
    <span className={DOCS_LINK_CLASS}>
      <RichText
        text={text.replace(DOCS_CODE_SPAN, DOCS_CODE_TAG)}
        links={links ? { ...DOCS_LINKS, ...links } : DOCS_LINKS}
        renderers={{ c: coded }}
      />
    </span>
  )
}
