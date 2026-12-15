export const DASHBOARD_KEY_REQUESTS_LIMIT: number = 100

export const DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS: number = 10

export const DASHBOARD_KEY_REQUESTS_BINDING: string = 'KEY_REQUESTS'

export const DASHBOARD_KEY_REQUESTS_BUSY: string = `The API keys of this workspace made more than ${DASHBOARD_KEY_REQUESTS_LIMIT} requests in ${DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS} seconds. Wait for the seconds the Retry-After header gives, then send the request again.`

export const DASHBOARD_RETRY_AFTER_HEADER: string = 'Retry-After'
