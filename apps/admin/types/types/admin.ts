import type {
  AdminAccepted,
  AdminNavIds,
  AdminRefused,
  AdminSignInSteps,
} from '@/types/interfaces/admin'

export type AdminAnswer<T> = AdminAccepted<T> | AdminRefused

export type AdminSignInStep = AdminSignInSteps[keyof AdminSignInSteps]

export type AdminNavId = AdminNavIds[keyof AdminNavIds]

export type AdminKeyedMessages = Record<string, () => string>

export type AdminSentBody = Record<string, string>

export type AdminHeaders = Record<string, string>
