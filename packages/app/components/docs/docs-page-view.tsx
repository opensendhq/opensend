import { DocsArticle } from '@/components/docs/docs-article'
import { DocsBlocks } from '@/components/docs/docs-blocks'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DOCS_SECTION_CLASS } from '@/constants/docs'
import { docsPageAnchors } from '@/lib/docs'
import type { DocsPageViewProps } from '@/types/interfaces/docs'

export function DocsPageView({ page, start = false }: DocsPageViewProps) {
  return (
    <DocsArticle
      start={start}
      title={page.title}
      lede={page.lede}
      anchors={docsPageAnchors(page)}
      markdown={(origin) =>
        import('@/lib/docs-markdown').then((file) => file.docsPageMarkdown(page, origin))
      }
    >
      {page.sections.map((section) => (
        <section key={section.id} className={DOCS_SECTION_CLASS}>
          <DocsHeading id={section.id}>{section.title}</DocsHeading>
          <DocsBlocks blocks={section.blocks} links={page.links} />
        </section>
      ))}
    </DocsArticle>
  )
}
