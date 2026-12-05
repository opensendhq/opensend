import type { PEOPLE_SORTS } from '@/data/constants/Contacts'

export type PeopleSort = (typeof PEOPLE_SORTS)[keyof typeof PEOPLE_SORTS]