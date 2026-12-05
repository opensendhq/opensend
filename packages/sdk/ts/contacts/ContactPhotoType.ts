import type { CONTACT_PHOTO_TYPES } from '@/data/constants/Contacts'

export type ContactPhotoType = (typeof CONTACT_PHOTO_TYPES)[keyof typeof CONTACT_PHOTO_TYPES]