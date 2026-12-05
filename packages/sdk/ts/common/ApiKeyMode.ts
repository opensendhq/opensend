import type { API_KEY_MODES } from '@/data/constants/Client'

export type ApiKeyMode = (typeof API_KEY_MODES)[keyof typeof API_KEY_MODES]