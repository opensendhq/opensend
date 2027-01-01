export const DASHBOARD_HELD_PER_TICK: number = 100

export const DASHBOARD_HELD_LANES: number = 5

export const DASHBOARD_HELD_ROUNDS_MAX: number = 100

export const DASHBOARD_HELD_LEASE_MS: number = 300_000

export const DASHBOARD_HELD_TICK_MS: number = 30_000

export const DASHBOARD_HELD_RETRY_MS: number = 60_000

export const DASHBOARD_HELD_GIVE_UP_MS: number = 86_400_000

export const DASHBOARD_HELD_ORPHAN_MS: number = 600_000

export const DASHBOARD_HELD_FILES_ROOT: string = 'held'

export const DASHBOARD_HELD_FILES_JOIN: string = '/'

export const DASHBOARD_HELD_FILE_TYPE: string = 'text/plain'

export const DASHBOARD_EMAIL_HELD_DETAIL: string =
  'Scheduled. It is sent at the time you set, to those who still get its topic then.'

export const DASHBOARD_EMAIL_HANDED_DETAIL: string =
  'Queued at its time, after a second look at its topic.'

export const DASHBOARD_EMAIL_DUE_DETAIL: string = 'Queued at its time.'

export const DASHBOARD_EMAIL_TOPIC_GONE: string = 'Not sent, because its topic is gone.'

export const DASHBOARD_EMAIL_SENDER_GONE: string =
  'Not sent, because the domain it was to come from is no longer verified in this workspace.'

export const DASHBOARD_EMAIL_FILES_GONE: string =
  'Not sent, because a file it carried could not be read back.'

export const DASHBOARD_EMAIL_UNREACHED: string =
  'Not sent, because the sending platform could not be reached for a day after its time.'
