import { DocsCopyPage } from '@/components/docs/docs-copy-page'
import { DocsPager } from '@/components/docs/docs-pager'
import { DocsStartHero } from '@/components/docs/docs-start-hero'
import { DocsStartLinks } from '@/components/docs/docs-start-links'
import { DocsText } from '@/components/docs/docs-text'
import { DocsToc } from '@/components/docs/docs-toc'
import { DocsTocInline } from '@/components/docs/docs-toc-inline'
import {
  DOCS_ARTICLE_CLASS,
  DOCS_COLUMN_CLASS,
  DOCS_LEDE_CLASS,
  DOCS_TITLE_CLASS,
} from '@/constants/docs'
import { useDocsScroll } from '@/hooks/use-docs-scroll'
import { docsCrumbsOf, docsPlaceOf } from '@/lib/docs'
import type { DocsArticleProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Separator } from '@repo/ui/components/separator'
import { cn } from '@repo/ui/lib/utils'
import { useLocation } from 'react-router'

export function DocsArticle({
  title,
  lede,
  anchors,
  markdown,
  header,
  start = false,
  children,
}: DocsArticleProps) {
  useDocsScroll()
  const { pathname } = useLocation()

  return (
    <div className="flex min-w-0 flex-1 xl:grid xl:grid-cols-[minmax(0,1fr)_15rem]">
      <article className={DOCS_ARTICLE_CLASS}>
        <div className={DOCS_COLUMN_CLASS}>
          <header>
            <div className="flex min-h-8 items-center justify-between gap-4">
              <Breadcrumbs
                ancestors
                aria-label={m['docs.crumbs.label']()}
                items={docsCrumbsOf(docsPlaceOf(pathname))}
                className="overflow-hidden"
              />
              <DocsCopyPage markdown={markdown} />
            </div>
            {start ? (
              <DocsStartHero title={title} lede={lede}>
                <DocsStartLinks />
              </DocsStartHero>
            ) : (
              <>
                <h1 className={cn(DOCS_TITLE_CLASS, 'mt-4')}>{title}</h1>
                <p className={DOCS_LEDE_CLASS}>
                  <DocsText text={lede} />
                </p>
              </>
            )}
            {header}
            <DocsTocInline anchors={anchors} />
            <Separator className="mt-8" />
          </header>
          <div className="mt-12 grid grid-cols-1 gap-14">{children}</div>
          <DocsPager path={pathname} />
        </div>
      </article>
      <DocsToc anchors={anchors} />
    </div>
  )
}
