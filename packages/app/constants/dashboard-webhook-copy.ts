export const DASHBOARD_WEBHOOKS_DESCRIPTION: string = 'Events posted to your own endpoints.'

export const DASHBOARD_WEBHOOKS_SEARCH_LABEL: string = 'Search webhooks'

export const DASHBOARD_WEBHOOKS_SEARCH_PLACEHOLDER: string = 'Search by endpoint or event'

export const DASHBOARD_WEBHOOK_ADD_TITLE: string = 'Add webhook'

export const DASHBOARD_WEBHOOK_ADD_DESCRIPTION: string = 'We post each event to this address.'

export const DASHBOARD_WEBHOOK_SECRET_TITLE: string = 'Signing secret'

export const DASHBOARD_WEBHOOK_SECRET_DESCRIPTION: string = 'Copy it now. It is not shown again.'

export const DASHBOARD_WEBHOOK_SECRET_NOTICE: string =
  'Check each request against this secret, so nobody else can post to your endpoint.'

export const DASHBOARD_WEBHOOK_DELIVERIES_TITLE: string = 'Deliveries'

export const DASHBOARD_WEBHOOK_DELIVERIES_CLOSE: string = 'Close'

export const DASHBOARD_WEBHOOK_EVENTS_ACTION: string = 'Change events'

export const DASHBOARD_WEBHOOK_EVENTS_TITLE: string = 'Change events'

export const DASHBOARD_WEBHOOK_EVENTS_DESCRIPTION: string =
  'Pick what this endpoint is told about from now on.'

export const dashboardWebhookOwnEvents = (count: number): string =>
  `This endpoint gets ${count === 1 ? '1 event' : `${count} events`} now, a list of its own. Pick what it is told about from now on.`

export const DASHBOARD_WEBHOOK_EVENTS_SUBMIT: string = 'Save events'

export const DASHBOARD_WEBHOOK_EVENTS_SAVED: string = 'Events changed'

export const dashboardWebhookEventsSaved = (count: number): string =>
  count === 1 ? 'It is told about one event now.' : `It is told about ${count} events now.`

export const DASHBOARD_WEBHOOK_EVENTS_FAILED: string = 'Events not changed'
