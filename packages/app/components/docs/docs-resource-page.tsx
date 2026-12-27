import { DocsArticle } from '@/components/docs/docs-article'
import { DocsFaceSwitch } from '@/components/docs/docs-face-switch'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsText } from '@/components/docs/docs-text'
import {
  DOCS_CELL_CLASS,
  DOCS_CELLS_CLASS,
  DOCS_ENDPOINTS_ID,
  DOCS_FACES,
  DOCS_PARAGRAPH_CLASS,
  DOCS_SECTION_CLASS,
} from '@/constants/docs'
import {
  DOCS_EFFECT_BADGES,
  DOCS_EFFECT_LABELS,
  DOCS_FACE_LIST_TITLES,
  docsFaceMethodPath,
  docsFaceMethods,
  docsFaceName,
} from '@/constants/docs-faces'
import { docsMethodSummary, docsResourceNote } from '@/lib/docs'
import { docsMethodsLoading } from '@/lib/docs-methods'
import type { DocsResourcePageProps } from '@/types/interfaces/docs'
import { ArrowRight } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { MethodTag } from '@repo/ui/components/method-tag'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsResourcePage({ resource, face }: DocsResourcePageProps) {
  const methods = useKeptPromise(docsMethodsLoading(resource.id))
  const listed = docsFaceMethods(face, methods)

  return (
    <DocsArticle
      title={resource.title}
      lede={resource.summary}
      anchors={[]}
      markdown={(origin) =>
        import('@/lib/docs-markdown').then((file) =>
          file.docsResourceMarkdown(resource, listed, origin, face),
        )
      }
      header={
        <DocsFaceSwitch face={face} resource={resource.id} methods={methods} className="mt-7" />
      }
    >
      <section className={DOCS_SECTION_CLASS}>
        <DocsHeading id={DOCS_ENDPOINTS_ID}>{DOCS_FACE_LIST_TITLES[face]()}</DocsHeading>
        <ul className={cn(DOCS_CELLS_CLASS, 'grid-cols-1')}>
          {listed.map((method) => {
            const effect = DOCS_EFFECT_LABELS[method.effect]

            return (
              <li key={method.name} className="grid min-w-0">
                <Link
                  to={docsFaceMethodPath(face, resource.id, method.call)}
                  className={cn(DOCS_CELL_CLASS, 'group/cell items-center gap-3 px-4 py-3')}
                >
                  {face === DOCS_FACES.REST ? (
                    <span className="flex w-14 shrink-0">
                      <MethodTag method={method.verb} size="bar" />
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="text-foreground block truncate text-sm font-medium">
                      {method.title}
                    </span>
                    <code className="text-muted-foreground block truncate font-mono text-xs">
                      {docsFaceName(face, method)}
                    </code>
                    <span className="text-muted-foreground mt-1 block text-[13px] leading-5">
                      {docsMethodSummary(method)}
                    </span>
                  </span>
                  {(face === DOCS_FACES.MCP || face === DOCS_FACES.CLI) && effect ? (
                    <Badge variant={DOCS_EFFECT_BADGES[method.effect]} className="max-sm:hidden">
                      {effect()}
                    </Badge>
                  ) : null}
                  <ArrowRight
                    aria-hidden
                    className="text-muted-foreground size-4 shrink-0 transition-hover group-hover/cell:translate-x-0.5"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
        <p className={DOCS_PARAGRAPH_CLASS}>
          <DocsText text={docsResourceNote(face)} />
        </p>
      </section>
    </DocsArticle>
  )
}
