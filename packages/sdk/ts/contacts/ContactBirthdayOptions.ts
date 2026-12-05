import type { RequestScope } from '@/ts/core/RequestScope'

export type ContactBirthdayOptions = RequestScope & {
    from: Date | string
    to: Date | string
    timezone?: string
}