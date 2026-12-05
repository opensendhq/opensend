import type { AudienceBuiltin } from '@/ts/audiences/AudienceBuiltin'

export type AudienceResource = {
    object: 'audience'
    id: string
    name: string
    description: string | null
    builtin: AudienceBuiltin | (string & {}) | null
    showOnPreferences: boolean
    contactCount: number
    lastContactAt: string | null
    createdAt: string
    updatedAt: string
}