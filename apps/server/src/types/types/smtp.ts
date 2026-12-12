import type {
  SmtpBodyTypes,
  SmtpKeyChecks,
  SmtpMechanisms,
  SmtpPhases,
  SmtpVerbs,
} from '#server/types/interfaces/smtp'

export type SmtpPhase = SmtpPhases[keyof SmtpPhases]

export type SmtpVerb = SmtpVerbs[keyof SmtpVerbs]

export type SmtpMechanism = SmtpMechanisms[keyof SmtpMechanisms]

export type SmtpBodyType = SmtpBodyTypes[keyof SmtpBodyTypes]

export type SmtpKeyCheck = SmtpKeyChecks[keyof SmtpKeyChecks]

export type SmtpWaiter = () => void

export type SmtpApi = (path: string, init: RequestInit, peer: string) => Promise<Response>
