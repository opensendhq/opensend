import type { CONTACT_BLOCK_LISTS } from '@/data/constants/Contacts'

export type ContactBlockList = (typeof CONTACT_BLOCK_LISTS)[keyof typeof CONTACT_BLOCK_LISTS]