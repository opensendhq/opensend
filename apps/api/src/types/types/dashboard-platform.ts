import type { createClient } from '@repo/sdk'

export type DashboardPlatformClient = ReturnType<typeof createClient>

export type DashboardPlatformFetch = typeof fetch
