import { DocsCopyPage } from '@/components/docs/docs-copy-page'
import { DocsEndpoint } from '@/components/docs/docs-endpoint'
import { DocsFaceSwitch } from '@/components/docs/docs-face-switch'
import { DocsFields } from '@/components/docs/docs-fields'
import { DocsHeading } from '@/components/docs/docs-heading'
import { DocsPager } from '@/components/docs/docs-pager'
import { DocsSameMethod } from '@/components/docs/docs-same-method'
import { DocsTester } from '@/components/docs/docs-tester'
import { DocsText } from '@/components/docs/docs-text'
import {
  DOCS_COLUMN_CLASS,
  DOCS_FACES,
  DOCS_JSON,
  DOCS_LEDE_CLASS,
  DOCS_META_ROW_CLASS,
  DOCS_PARAGRAPH_CLASS,
  DOCS_RETURNS_ID,
  DOCS_SECTION_CLASS,
  DOCS_TITLE_CLASS,
  docsFaceSamples,
} from '@/constants/docs'
import { DOCS_EFFECT_BADGES, DOCS_EFFECT_LABELS, docsSdkTakesId } from '@/constants/docs-faces'
import { useDocsScroll } from '@/hooks/use-docs-scroll'
import { docsCrumbsOf, docsFieldSections, docsPlaceOf, docsReturnsNote } from '@/lib/docs'
import type { DocsMethodPageProps } from '@/types/interfaces/docs'
import { Play } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Breadcrumbs } from '@repo/ui/components/breadcrumbs'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeSamples } from '@repo/ui/components/code-samples'
import { CopyButton } from '@repo/ui/components/copy-button'
import { ScopeChip } from '@repo/ui/components/scope-chip'
import { Separator } from '@repo/ui/components/separator'
import { useScrollTrap } from '@repo/ui/hooks/use-scroll-trap'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'
import { useLocation } from 'react-router'

export function DocsMethodPage({ method, face, resource }: DocsMethodPageProps) {
  useDocsScroll()
  const { pathname } = useLocation()
  const [trying, setTrying] = useState(false)
  const examples = useScrollTrap<HTMLDivElement>()
  const sections = docsFieldSections(face, method)
  const overHttp = face === DOCS_FACES.REST
  const tried = overHttp && !method.signedIn
  const effect = DOCS_EFFECT_LABELS[method.effect]
  const note = docsReturnsNote(face)

  return (
    <div className="grid min-w-0 flex-1 grid-cols-1 content-start xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
      <header className="min-w-0 px-6 pt-10 pb-8 sm:px-10 lg:px-14 lg:pt-12">
        <div className={DOCS_COLUMN_CLASS}>
          <div className="flex min-h-8 items-center justify-between gap-4">
            <Breadcrumbs
              ancestors
              aria-label={m['docs.crumbs.label']()}
              items={docsCrumbsOf(docsPlaceOf(pathname))}
              className="overflow-hidden"
            />
            <DocsCopyPage
              markdown={(origin) =>
                import('@/lib/docs-markdown').then((file) =>
                  file.docsMethodMarkdown(method, resource, origin, face),
                )
              }
            />
          </div>
          <h1 className={cn(DOCS_TITLE_CLASS, 'mt-4')}>{method.title}</h1>
          <p className={DOCS_LEDE_CLASS}>
            <DocsText text={method.description} />
          </p>
          <DocsFaceSwitch
            face={face}
            resource={resource}
            methods={[method]}
            call={method.call}
            className="mt-7"
          />
          <div className="mt-3">
            <DocsEndpoint
              method={method}
              face={face}
              action={
                tried ? (
                  <Button type="button" size="sm" onClick={() => setTrying(true)}>
                    <Play />
                    {m['docs.tester.open']()}
                  </Button>
                ) : null
              }
            />
          </div>
          <DocsSameMethod method={method} face={face} resource={resource} className="mt-3" />
          <div className={cn(DOCS_META_ROW_CLASS, 'mt-4')}>
            <span>{m['docs.method.scope']()}</span>
            <ScopeChip scope={method.scope} />
            {method.alsoNeeds ? <ScopeChip scope={method.alsoNeeds} /> : null}
            {(face === DOCS_FACES.MCP || face === DOCS_FACES.CLI) && effect ? (
              <Badge variant={DOCS_EFFECT_BADGES[method.effect]}>{effect()}</Badge>
            ) : null}
            {method.signedIn ? (
              <Badge variant="outlineWarn">{m['docs.method.signedIn']()}</Badge>
            ) : null}
          </div>
          {method.signedIn ? (
            <p className={cn(DOCS_PARAGRAPH_CLASS, 'mt-4')}>
              {overHttp ? m['docs.method.signedInBody']() : m['docs.method.signedInCall']()}
            </p>
          ) : null}
          <Separator className="mt-8" />
        </div>
      </header>
      <aside
        aria-label={m['docs.method.example']()}
        className="min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:border-l"
      >
        <div
          ref={examples}
          className="grid grid-cols-1 gap-4 px-6 pb-4 sm:px-10 lg:px-14 xl:sticky xl:top-14 xl:max-h-[calc(100dvh-3.5rem)] xl:overflow-y-auto xl:overscroll-contain xl:p-6">
          <CodeSamples samples={docsFaceSamples(face, method)} />
          <CodeFigure
            code={method.example.response}
            language={DOCS_JSON}
            caption={
              face === DOCS_FACES.MCP ? m['docs.method.toolCaption']() : m['docs.method.answer']()
            }
            actions={
              <CopyButton value={method.example.response} label={m['docs.blocks.copy']()} />
            }
          />
        </div>
      </aside>
      <div className="min-w-0 px-6 pt-6 pb-24 sm:px-10 lg:px-14">
        <div className={cn(DOCS_COLUMN_CLASS, 'grid grid-cols-1 gap-12')}>
          {sections.map((section) => (
            <section key={section.id} className={DOCS_SECTION_CLASS}>
              <DocsHeading id={section.id} minor>
                {section.title()}
              </DocsHeading>
              {face === DOCS_FACES.SDK && docsSdkTakesId(method) ? (
                <p className={DOCS_PARAGRAPH_CLASS}>
                  <DocsText text={m['docs.method.sdkId']()} />
                </p>
              ) : null}
              <DocsFields
                label={m['docs.method.parametersOf']({ method: method.title })}
                fields={section.fields}
                input
              />
            </section>
          ))}
          {sections.length === 0 ? (
            <p className={DOCS_PARAGRAPH_CLASS}>
              {face === DOCS_FACES.MCP
                ? m['docs.method.noArguments']()
                : m['docs.method.noParameters']()}
            </p>
          ) : null}
          <section className={DOCS_SECTION_CLASS}>
            <DocsHeading id={DOCS_RETURNS_ID} minor>
              {m['docs.method.returns']()}
            </DocsHeading>
            {note ? (
              <p className={DOCS_PARAGRAPH_CLASS}>
                <DocsText text={note} />
              </p>
            ) : null}
            <DocsFields
              label={m['docs.method.returnsOf']({ method: method.title })}
              fields={method.output}
              input={false}
            />
          </section>
          <DocsPager path={pathname} />
        </div>
      </div>
      {tried ? <DocsTester method={method} open={trying} onOpenChange={setTrying} /> : null}
    </div>
  )
}
