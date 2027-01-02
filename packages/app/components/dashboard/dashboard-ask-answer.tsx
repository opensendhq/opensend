import {
  DASHBOARD_ASK_ANSWER_CLASS,
  DASHBOARD_ASK_CHANGE_STATES,
  DASHBOARD_ASK_DISMISS,
  DASHBOARD_ASK_DISMISSED,
  DASHBOARD_ASK_EFFECT_LOOKS,
  DASHBOARD_ASK_OPEN,
  DASHBOARD_ASK_PARAGRAPH,
  DASHBOARD_ASK_ROWS_CLASS,
  DASHBOARD_ASK_SECRET_NOTE,
  DASHBOARD_ASK_STEP_FAILED,
  DASHBOARD_ASK_STEPS_LABEL,
  DASHBOARD_ASK_WAITING_NOTE,
} from '@/constants/dashboard-ask'
import {
  askBatchOutcome,
  askBatchRows,
  askInputRows,
  askLinkOf,
  askRowsWide,
  askSecretsOf,
} from '@/lib/dashboard-ask-answer'
import { DashboardAskFallback } from '@/components/dashboard/dashboard-ask-fallback'
import type { DashboardAskAnswerProps } from '@/types/interfaces/design-system-ask'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { PropertyList } from '@repo/ui/components/property-list'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { CopyField } from '@repo/ui/components/copy-field'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { askChangeTitle } from '@/lib/dashboard-ask'
import { Button } from '@repo/ui/components/button'

export function DashboardAskAnswer({ entry, onConfirm, onDismiss }: DashboardAskAnswerProps) {
  if (entry.off) return <DashboardAskFallback />

  const change = entry.change
  const look = change ? DASHBOARD_ASK_EFFECT_LOOKS[change.effect] : null
  const done = change?.state === DASHBOARD_ASK_CHANGE_STATES.DONE
  const batch = change?.batch
  const rows = change ? (batch ? askBatchRows(batch) : askInputRows(change.input, change.shown)) : []
  const secrets = done ? askSecretsOf(change.result) : []
  const link = done && !batch ? askLinkOf(change.result) : null
  const outcome = done && batch ? askBatchOutcome(change.result) : null

  return (
    <div className={DASHBOARD_ASK_ANSWER_CLASS} data-demo="ask-answer">
      {entry.steps?.length ? (
        <p data-ask-steps className="text-muted-foreground text-support leading-5">
          {DASHBOARD_ASK_STEPS_LABEL()}{' '}
          {entry.steps
            .map((step) =>
              step.ok ? step.title : `${step.title} (${DASHBOARD_ASK_STEP_FAILED()})`,
            )
            .join(', ')}
        </p>
      ) : null}
      {entry.fault ? (
        <p role="alert" className="text-danger-text">
          {entry.fault}
        </p>
      ) : (
        (entry.text ?? '')
          .split(DASHBOARD_ASK_PARAGRAPH)
          .filter(Boolean)
          .map((paragraph) => (
            <p key={paragraph} className="whitespace-pre-wrap">
              {paragraph}
            </p>
          ))
      )}
      {change && look && change.state === DASHBOARD_ASK_CHANGE_STATES.DISMISSED ? (
        <p className="text-muted-foreground">{DASHBOARD_ASK_DISMISSED()}</p>
      ) : null}
      {change && look && change.state !== DASHBOARD_ASK_CHANGE_STATES.DISMISSED ? (
        <AskActionCard
          icon={look.icon}
          title={askChangeTitle(change)}
          description={done ? undefined : DASHBOARD_ASK_WAITING_NOTE()}
          confirmLabel={look.confirm()}
          dismissLabel={DASHBOARD_ASK_DISMISS()}
          doneLabel={look.done()}
          destructive={look.destructive}
          busy={change.state === DASHBOARD_ASK_CHANGE_STATES.BUSY}
          done={done}
          onConfirm={() => onConfirm(entry.id)}
          onDismiss={() => onDismiss(entry.id)}
        >
          {rows.length > 0 ? (
            <ScrollFade className={DASHBOARD_ASK_ROWS_CLASS}>
              <PropertyList
                columns={batch || askRowsWide(rows) ? 1 : 2}
                className="gap-y-3"
                items={rows}
              />
            </ScrollFade>
          ) : null}
        </AskActionCard>
      ) : null}
      {outcome?.map((line) => (
        <p key={line} className="text-muted-foreground text-support leading-5">
          {line}
        </p>
      ))}
      {change?.state === DASHBOARD_ASK_CHANGE_STATES.FAILED && change.fault ? (
        <p role="alert" className="text-danger-text">
          {change.fault}
        </p>
      ) : null}
      {secrets.length > 0 ? (
        <>
          <p>{DASHBOARD_ASK_SECRET_NOTE()}</p>
          {secrets.map((secret) => (
            <CopyField key={secret.id} name={secret.id} value={secret.value} />
          ))}
        </>
      ) : null}
      {link ? (
        <Button asChild variant="outline" size="tiny">
          <a href={link} className="no-underline">
            {DASHBOARD_ASK_OPEN()}
            <ArrowSquareOut />
          </a>
        </Button>
      ) : null}
    </div>
  )
}
