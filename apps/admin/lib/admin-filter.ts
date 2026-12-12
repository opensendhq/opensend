import { ADMIN_FILTER_ANY } from '@/constants/admin-data'

export const adminFilterShown = (value: string): string => value || ADMIN_FILTER_ANY

export const adminFilterKept = (value: string): string => (value === ADMIN_FILTER_ANY ? '' : value)
