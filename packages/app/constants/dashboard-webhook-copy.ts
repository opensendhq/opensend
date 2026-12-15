import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_WEBHOOKS_DESCRIPTION = (): string =>
  m['dashboard.webhookCopy.webhooksDescription']()

export const DASHBOARD_WEBHOOKS_SEARCH_LABEL = (): string =>
  m['dashboard.webhookCopy.webhooksSearchLabel']()

export const DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER = (): string =>
  m['dashboard.webhookCopy.webhooksSearchPlaceholder']()

export const DASHBOARD_WEBHOOK_ADD_TITLE = (): string =>
  m['dashboard.webhookCopy.webhookAddTitle']()

export const DASHBOARD_WEBHOOK_ADD_DESCRIPTION = (): string =>
  m['dashboard.webhookCopy.webhookAddDescription']()

export const DASHBOARD_WEBHOOK_SECRET_TITLE = (): string =>
  m['dashboard.webhookCopy.webhookSecretTitle']()

export const DASHBOARD_WEBHOOK_SECRET_DESCRIPTION = (): string =>
  m['dashboard.webhookCopy.webhookSecretDescription']()

export const DASHBOARD_WEBHOOK_SECRET_NOTICE = (): string =>
  m['dashboard.webhookCopy.webhookSecretNotice']()

export const DASHBOARD_WEBHOOK_DELIVERIES_TITLE = (): string =>
  m['dashboard.webhookCopy.webhookDeliveriesTitle']()

export const DASHBOARD_WEBHOOK_DELIVERIES_CLOSE = (): string => m['common.actions.close']()

export const DASHBOARD_WEBHOOK_REDELIVER = (): string => m['dashboard.webhookCopy.redeliver']()

export const dashboardDeliveryActionsLabel = (event: string): string =>
  m['dashboard.webhookCopy.deliveryActions']({ event })

export const DASHBOARD_WEBHOOK_EVENTS_ACTION = (): string =>
  m['dashboard.webhookCopy.webhookEventsAction']()

export const DASHBOARD_WEBHOOK_EVENTS_TITLE = (): string =>
  m['dashboard.webhookCopy.webhookEventsTitle']()

export const DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION = (): string =>
  m['dashboard.webhookCopy.webhookEventsDescription']()

export const dashboardWebhookOwnEvents = (count: number): string =>
  count === 1
    ? m['dashboard.webhookCopy.webhookOwnEvents']()
    : m['dashboard.webhookCopy.webhookOwnEvents2']({ count })

export const DASHBOARD_WEBHOOK_EVENTS_SUBMIT = (): string =>
  m['dashboard.webhookCopy.webhookEventsSubmit']()

export const DASHBOARD_WEBHOOK_EVENTS_SAVED = (): string =>
  m['dashboard.webhookCopy.webhookEventsSavedTitle']()

export const dashboardWebhookEventsSaved = (count: number): string =>
  count === 1
    ? m['dashboard.webhookCopy.webhookEventsSaved']()
    : m['dashboard.webhookCopy.webhookEventsSaved2']({ count })

export const DASHBOARD_WEBHOOK_EVENTS_FAILED = (): string =>
  m['dashboard.webhookCopy.webhookEventsFailed']()
