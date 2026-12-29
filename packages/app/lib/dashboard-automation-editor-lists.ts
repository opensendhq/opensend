import { DASHBOARD_EDITOR_SOURCES } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_WEBHOOK_OFF,
  editorEventReceived,
  editorSubscribedCount,
} from '@/constants/dashboard-automation-editor-copy'
import { DASHBOARD_SYSTEM_EVENT_LABELS } from '@/constants/dashboard-automation-text'
import { editorStepTitle } from '@/lib/dashboard-automation-editor'
import type { DashboardEditorLists } from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiAudience,
  DashboardApiAutomationStep,
  DashboardApiEvent,
  DashboardApiTemplate,
  DashboardApiTopic,
  DashboardApiWebhook,
} from '@/types/types/dashboard-api'
import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_SYSTEM_EVENT_PREFIXES,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_WEBHOOK_STATUSES } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'

export const editorListsOf = (
  audiences: DashboardApiAudience[],
  templates: DashboardApiTemplate[],
  webhooks: DashboardApiWebhook[],
  events: DashboardApiEvent[],
  topics: DashboardApiTopic[],
  steps: DashboardApiAutomationStep[],
  aiSteps: number,
): DashboardEditorLists => {
  const system = valuesOf(DASHBOARD_SYSTEM_EVENTS)
  const builtIn = new Set<string>(system)
  return {
    names: {
      audiences: Object.fromEntries(audiences.map((audience) => [audience.id, audience.name])),
      templates: Object.fromEntries(
        templates.flatMap((template) => [
          [template.id, template.name],
          ...(template.alias ? [[template.alias, template.name]] : []),
        ]),
      ),
      webhooks: Object.fromEntries(webhooks.map((webhook) => [webhook.id, webhook.url])),
      steps: Object.fromEntries(steps.map((step) => [step.id, editorStepTitle(step)])),
    },
    options: {
      [DASHBOARD_EDITOR_SOURCES.AUDIENCES]: audiences.map((audience) => ({
        value: audience.id,
        label: audience.name,
        description: editorSubscribedCount(audience.subscribed),
      })),
      [DASHBOARD_EDITOR_SOURCES.TEMPLATES]: templates.map((template) => ({
        value: template.id,
        label: template.name,
        description: template.alias,
      })),
      [DASHBOARD_EDITOR_SOURCES.WEBHOOKS]: webhooks.map((webhook) => ({
        value: webhook.id,
        label: webhook.url,
        description:
          webhook.status === DASHBOARD_WEBHOOK_STATUSES.ENABLED
            ? ''
            : DASHBOARD_EDITOR_WEBHOOK_OFF(),
      })),
      [DASHBOARD_EDITOR_SOURCES.TOPICS]: topics.map((topic) => ({
        value: topic.id,
        label: topic.name,
        description: topic.description,
      })),
      [DASHBOARD_EDITOR_SOURCES.EVENTS]: [
        ...system.map((name) => ({
          value: name,
          label: DASHBOARD_SYSTEM_EVENT_LABELS[name]?.(),
          description: '',
        })),
        ...events
          .filter((event) => !builtIn.has(event.name))
          .map((event) => ({
            value: event.name,
            label: editorEventReceived(event.received),
            description: '',
          })),
      ],
      [DASHBOARD_EDITOR_SOURCES.OWN_EVENTS]: events
        .filter(
          (event) =>
            !DASHBOARD_SYSTEM_EVENT_PREFIXES.some((prefix) => event.name.startsWith(prefix)),
        )
        .map((event) => ({
          value: event.name,
          label: editorEventReceived(event.received),
          description: '',
        })),
      [DASHBOARD_EDITOR_SOURCES.LOOP_STEPS]: [],
      [DASHBOARD_EDITOR_SOURCES.EMAIL_STEPS]: steps
        .filter((step) => step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL)
        .map((step) => ({
          value: step.id,
          label: editorStepTitle(step),
          description: step.subject ?? '',
        })),
    },
    templates: templates.map((template) => ({
      id: template.id,
      alias: template.alias,
      name: template.name,
      variables: template.variables,
    })),
    aiSteps,
  }
}
