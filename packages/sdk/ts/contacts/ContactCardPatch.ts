import type { ContactCardCreate } from '@/ts/contacts/ContactCardCreate'

export type ContactCardPatch = Omit<ContactCardCreate, 'addressBook'>