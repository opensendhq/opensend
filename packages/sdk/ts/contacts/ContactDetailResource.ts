import type { ContactAudienceResource } from '@/ts/contacts/ContactAudienceResource'
import type { ContactResource } from '@/ts/contacts/ContactResource'
import type { ContactSignUp } from '@/ts/contacts/ContactSignUp'

export type ContactDetailResource = ContactResource & {
    audiences: Array<ContactAudienceResource>
    signUps?: Array<ContactSignUp>
}