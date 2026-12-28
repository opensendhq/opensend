import type { createClient } from '@repo/sdk'

export type DashboardPlatformClient = ReturnType<typeof createClient>

export type DashboardRawSend = Parameters<DashboardPlatformClient['emails']['sendRaw']>[0]

export type DashboardPlatformFetch = typeof fetch
