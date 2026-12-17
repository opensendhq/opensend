import { DocsTesterAccess } from '@/components/docs/docs-tester-access'
import { DocsTesterAnswer } from '@/components/docs/docs-tester-answer'
import { DocsTesterBody } from '@/components/docs/docs-tester-body'
import { DocsTesterFields } from '@/components/docs/docs-tester-fields'
import { ANALYTICS_MASKED } from '@/constants/analytics'
import { DOCS_BASH, DOCS_FIELD_PLACES } from '@/constants/docs'
import {
  DOCS_TESTER_DIALOG_CLASS,
  DOCS_TESTER_EFFECT_NOTES,
  DOCS_TESTER_FRAME_CLASS,
  DOCS_TESTER_HINT_CLASS,
} from '@/constants/docs-tester'
import { useDocsTester } from '@/hooks/use-docs-tester'
import type { DocsTesterContentProps } from '@/types/interfaces/docs'
import { PaperPlaneRight, Warning } from '@phosphor-icons/react'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DialogClose, DialogContent, DialogTitle } from '@repo/ui/components/dialog'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { MethodTag } from '@repo/ui/components/method-tag'
import { Notice } from '@repo/ui/components/notice'

export function DocsTesterContent({ method }: DocsTesterContentProps) {
  const session = dashboardAuth.useSession()
  const email = session.data?.user.email ?? null
  const tester = useDocsTester(method, email !== null)
  const note = DOCS_TESTER_EFFECT_NOTES[method.effect]

  return (
    <DialogContent
      framed={false}
      hideClose
      onFormSubmit={tester.send}
      aria-describedby={undefined}
      className={DOCS_TESTER_DIALOG_CLASS}
    >
      <div className={DOCS_TESTER_FRAME_CLASS} {...ANALYTICS_MASKED}>
        <div className="flex shrink-0 items-center gap-2 border-b p-3">
          <DialogTitle className="sr-only">
            {m['docs.tester.title']({ method: method.title })}
          </DialogTitle>
          <div className="bg-background flex h-9 min-w-0 flex-1 items-center gap-3 rounded-lg border px-3">
            <MethodTag method={method.verb} size="bar" decorative={false} />
            <code className="text-foreground min-w-0 flex-1 truncate font-mono text-[13px]">
              {tester.request.url}
            </code>
          </div>
          <Button
            type="submit"
            defaultAction
            variant={method.effect === DASHBOARD_EFFECTS.DESTROY ? 'destructive' : 'default'}
            disabled={!tester.ready}
            isLoading={tester.run.pending}
          >
            <PaperPlaneRight />
            {m['docs.tester.send']()}
          </Button>
          <DialogClose asChild>
            <EscapeCloseButton />
          </DialogClose>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:overflow-hidden">
          <div className="grid content-start gap-6 p-4 md:min-h-0 md:overflow-y-auto md:border-r">
            <DocsTesterAccess auth={tester.auth} email={email} />
            {tester.groups.map((group) =>
              group.place === DOCS_FIELD_PLACES.BODY ? (
                <DocsTesterBody
                  key={group.place}
                  value={tester.draft.body}
                  changed={tester.draft.body !== tester.sample.body}
                  onChange={tester.setBody}
                  onReset={() => tester.setBody(tester.sample.body)}
                />
              ) : (
                <DocsTesterFields
                  key={group.place}
                  place={group.place}
                  fields={group.fields}
                  values={
                    group.place === DOCS_FIELD_PLACES.PATH ? tester.draft.path : tester.draft.query
                  }
                  samples={
                    group.place === DOCS_FIELD_PLACES.PATH
                      ? tester.sample.path
                      : tester.sample.query
                  }
                  onChange={
                    group.place === DOCS_FIELD_PLACES.PATH ? tester.setPath : tester.setQuery
                  }
                />
              ),
            )}
            {note ? (
              <Notice tone="warn" icon={Warning}>
                <p className="min-w-0 text-[13px] leading-5">{note()}</p>
              </Notice>
            ) : null}
            {tester.problem && tester.run.answer ? (
              <p role="status" className={DOCS_TESTER_HINT_CLASS}>
                {tester.problem}
              </p>
            ) : null}
          </div>
          <div className="bg-background grid content-start gap-5 border-t p-4 md:min-h-0 md:overflow-y-auto md:border-t-0">
            <DocsTesterAnswer run={tester.run} url={tester.request.url} problem={tester.problem} />
            <CodeFigure
              code={tester.curl}
              language={DOCS_BASH}
              caption={m['docs.tester.curl']()}
              actions={<CopyButton value={tester.curl} label={m['docs.blocks.copy']()} />}
            />
          </div>
        </div>
      </div>
    </DialogContent>
  )
}
