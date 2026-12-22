import { DOCS_INSIDE } from '@/constants/docs'
import { docsFaceMethods } from '@/constants/docs-faces'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { docsFaceOf, docsFaceResourceOf } from '@/lib/docs'
import { docsMethodMarkdown, docsPageMarkdown, docsResourceMarkdown } from '@/lib/docs-markdown'
import { docsFaceMethodOf, docsMethodsOf } from '@/lib/docs-methods'
import type { DocsPage } from '@/types/interfaces/docs'

export const docsPageOf = (slug: string | undefined): DocsPage | undefined =>
  DOCS_PAGES.find((page) => page.slug === (slug ?? ''))

export const docsMarkdownAt = (pathname: string, origin: string): string | null => {
  const [, topic, resourceId, call] = pathname.split(DOCS_INSIDE).filter((piece) => piece !== '')
  if (resourceId === undefined) {
    const page = docsPageOf(topic)
    return page ? docsPageMarkdown(page, origin) : null
  }
  const face = docsFaceOf(pathname)
  if (call === undefined) {
    const resource = docsFaceResourceOf(face, resourceId)
    return resource
      ? docsResourceMarkdown(
          resource,
          docsFaceMethods(face, docsMethodsOf(resource.id)),
          origin,
          face,
        )
      : null
  }
  const method = docsFaceMethodOf(face, resourceId, call)
  return method ? docsMethodMarkdown(method, resourceId, origin, face) : null
}
