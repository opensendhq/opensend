import { DashboardEmailEvents } from '@/components/dashboard/dashboard-email-events'
import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_EMAIL_PROPERTIES, DASHBOARD_TEST_EMAIL_LABEL } from '@/constants/dashboard'
import { DASHBOARD_DOMAIN_TITLE_CLASS } from '@/constants/dashboard-domain-copy'
import { DASHBOARD_EMAIL_LOOKS, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import {
  DASHBOARD_EMAIL_CANCEL,
  DASHBOARD_EMAIL_DESCRIPTION,
  DASHBOARD_EMAIL_EYEBROW,
  DASHBOARD_EMAIL_RESCHEDULE,
} from '@/constants/dashboard-mail-copy'
import {
  DOCS_SCENE_EMAIL_EVENTS,
  DOCS_SCENE_SCHEDULED_FACTS,
  DOCS_SCENE_TEST_EMAIL_EVENTS,
  DOCS_SCENE_TEST_EMAIL_FACTS,
  DOCS_SCENE_TOPIC_EMAIL_FACTS,
} from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_EMAIL_SUBJECT,
  DOCS_SCENE_FACT_COLUMNS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENE_TEST_EMAIL_SUBJECT,
  DOCS_SCENE_TOPIC_EMAIL_SUBJECT,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneEmailProps } from '@/types/types/docs'
import { CalendarBlank, Prohibit } from '@phosphor-icons/react'
import { DASHBOARD_EMAIL_STATUSES } from '@repo/api/constants/dashboard-sets'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function DocsSceneEmail({ scene, mark, step }: DocsSceneEmailProps) {
  const scheduled = scene === DOCS_SCENES.EMAIL_SCHEDULED
  const test = scene === DOCS_SCENES.EMAIL_TEST
  const topic = scene === DOCS_SCENES.EMAIL_TOPIC
  const subject = test
    ? DOCS_SCENE_TEST_EMAIL_SUBJECT
    : topic
      ? DOCS_SCENE_TOPIC_EMAIL_SUBJECT
      : DOCS_SCENE_EMAIL_SUBJECT
  const look =
    DASHBOARD_EMAIL_LOOKS()[
      scheduled
        ? DASHBOARD_EMAIL_STATUSES.SCHEDULED
        : test
          ? DASHBOARD_EMAIL_STATUSES.BOUNCED
          : DASHBOARD_EMAIL_STATUSES.DELIVERED
    ]

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={DASHBOARD_EMAIL_EYEBROW()}
        description={DASHBOARD_EMAIL_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
        title={
          <span className={DASHBOARD_DOMAIN_TITLE_CLASS}>
            {subject}
            <Badge variant={look.badge}>{look.label}</Badge>
            {test ? (
              <DocsWalkthroughMark id={DOCS_SCENE_MARKS.TEST_EMAIL} mark={mark} step={step}>
                <Badge variant="neutral">{DASHBOARD_TEST_EMAIL_LABEL()}</Badge>
              </DocsWalkthroughMark>
            ) : null}
          </span>
        }
        actions={
          scheduled ? (
            <>
              <DocsWalkthroughMark id={DOCS_SCENE_MARKS.MOVE_EMAIL} mark={mark} step={step}>
                <Button type="button" size="sm" variant="outline">
                  <CalendarBlank />
                  {DASHBOARD_EMAIL_RESCHEDULE()}
                </Button>
              </DocsWalkthroughMark>
              <DocsWalkthroughMark id={DOCS_SCENE_MARKS.CANCEL_EMAIL} mark={mark} step={step}>
                <Button type="button" size="sm" variant="outline">
                  <Prohibit />
                  {DASHBOARD_EMAIL_CANCEL()}
                </Button>
              </DocsWalkthroughMark>
            </>
          ) : undefined
        }
      >
        <div className={DASHBOARD_PAGE_STACK_CLASS}>
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.EMAIL_FACTS}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DashboardFactsCard
              items={
                scheduled
                  ? DOCS_SCENE_SCHEDULED_FACTS()
                  : test
                    ? DOCS_SCENE_TEST_EMAIL_FACTS()
                    : topic
                      ? DOCS_SCENE_TOPIC_EMAIL_FACTS()
                      : DASHBOARD_EMAIL_PROPERTIES()
              }
              columns={DOCS_SCENE_FACT_COLUMNS}
            />
          </DocsWalkthroughMark>
          {scheduled ? null : (
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.EMAIL_EVENTS}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <DashboardEmailEvents
                items={test ? DOCS_SCENE_TEST_EMAIL_EVENTS : DOCS_SCENE_EMAIL_EVENTS}
              />
            </DocsWalkthroughMark>
          )}
        </div>
      </ShellPage>
    </DocsSceneWindow>
  )
}
