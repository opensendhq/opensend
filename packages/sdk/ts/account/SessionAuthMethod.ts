import type { SessionAuthMethods } from '@/data/constants/Account'

export type SessionAuthMethod = SessionAuthMethods[keyof SessionAuthMethods]