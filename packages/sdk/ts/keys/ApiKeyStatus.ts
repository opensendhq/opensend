import type { API_KEY_STATUSES } from '@/data/constants/Keys'

export type ApiKeyStatus = (typeof API_KEY_STATUSES)[keyof typeof API_KEY_STATUSES]