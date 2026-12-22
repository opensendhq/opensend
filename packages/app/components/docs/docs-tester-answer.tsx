import {
  DOCS_FIELD_LABEL_CLASS,
  DOCS_JSON,
  DOCS_STATUS_BROKEN_MIN,
  DOCS_STATUS_OK_MAX,
  DOCS_TEXT,
} from '@/constants/docs'
import { DOCS_TESTER_HINT_CLASS, DOCS_TESTER_SECTION_CLASS } from '@/constants/docs-tester'
import type { DocsTesterAnswerProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { Spinner } from '@repo/ui/components/spinner'

export function DocsTesterAnswer({ run, url, problem }: DocsTesterAnswerProps) {
  const { answer } = run

  return (
    <div className={DOCS_TESTER_SECTION_CLASS} aria-live="polite">
      <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1">
        <p className={DOCS_FIELD_LABEL_CLASS}>{m['docs.tester.answer']()}</p>
        {run.pending ? <Spinner className="text-muted-foreground" /> : null}
        {answer ? (
          <>
            <Badge
              variant={
                answer.status <= DOCS_STATUS_OK_MAX
                  ? 'success'
                  : answer.status >= DOCS_STATUS_BROKEN_MIN
                    ? 'danger'
                    : 'warning'
              }
            >
              {answer.status} {answer.statusText}
            </Badge>
            <AnimatedNumber
              value={m['docs.tester.took']({ ms: answer.durationMs })}
              className="text-muted-foreground text-xs"
            />
            {answer.requestId ? (
              <code className="text-muted-foreground ml-auto truncate font-mono text-xs">
                {answer.requestId}
              </code>
            ) : null}
          </>
        ) : null}
      </div>
      {answer ? (
        <CodeFigure
          code={answer.body || m['docs.tester.emptyBody']()}
          language={answer.json ? DOCS_JSON : DOCS_TEXT}
          plain={!answer.body}
          caption={m['docs.tester.answerBody']()}
          actions={<CopyButton value={answer.body} label={m['docs.blocks.copy']()} />}
        />
      ) : (
        <div className="bg-card grid min-h-40 place-items-center rounded-xl border border-dashed px-6 py-10 text-center">
          <p className={DOCS_TESTER_HINT_CLASS}>
            {run.failed
              ? m['docs.tester.failed']({ url })
              : run.pending
                ? m['docs.tester.waiting']()
                : (problem ?? m['docs.tester.idle']())}
          </p>
        </div>
      )}
    </div>
  )
}
