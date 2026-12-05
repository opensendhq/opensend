import type { CONTACT_THREAD_SORTS } from '@/data/constants/Contacts'

export type ContactThreadSort = (typeof CONTACT_THREAD_SORTS)[keyof typeof CONTACT_THREAD_SORTS]