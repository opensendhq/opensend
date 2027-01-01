import { API_PATHS } from '#api/constants/api-paths'

export const ROBOTS_TYPE: string = 'text/plain; charset=utf-8'

export const ROBOTS_EVERYONE: string = 'User-agent: *'

export const ROBOTS_CLOSED: string = 'Disallow:'

export const ROBOTS_GROUP_PARTS: number = 3

export const ROBOTS_KEYED_PATHS: string[] = [API_PATHS.DASHBOARD_RESEND, API_PATHS.DASHBOARD_TRPC]
