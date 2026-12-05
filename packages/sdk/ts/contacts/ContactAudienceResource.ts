import type { AudienceBuiltin } from '@/ts/audiences/AudienceBuiltin'

export type ContactAudienceResource = {
    id: string
    name: string
    builtin: AudienceBuiltin | null
}