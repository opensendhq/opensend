import type { SmtpKeyChecks, SmtpPhases } from '#server/types/interfaces/smtp'

export type SmtpPhase = SmtpPhases[keyof SmtpPhases]

export type SmtpKeyCheck = SmtpKeyChecks[keyof SmtpKeyChecks]

export type SmtpWaiter = () => void

export type SmtpApi = (path: string, init: RequestInit, peer: string) => Promise<Response>
