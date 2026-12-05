import type { NextmailNetworkError } from '@/core/Errors'

export type TransportAttempt = { response: Response, text: string, bytes?: Uint8Array } | NextmailNetworkError