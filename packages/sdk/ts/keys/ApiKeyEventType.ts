import type { API_KEY_EVENT_TYPES } from '@/data/constants/Keys'

export type ApiKeyEventType = (typeof API_KEY_EVENT_TYPES)[keyof typeof API_KEY_EVENT_TYPES]