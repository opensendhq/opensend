import type { EmailTransports } from '@/data/constants/Emails'

export type EmailTransport = EmailTransports[keyof EmailTransports]