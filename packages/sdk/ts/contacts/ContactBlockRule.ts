import type { ContactBlockList } from '@/ts/contacts/ContactBlockList'

export type ContactBlockRule = {
    rule: string
    list: ContactBlockList | (string & {})
}