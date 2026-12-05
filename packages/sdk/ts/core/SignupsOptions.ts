import type { TransportOptions } from '@/ts/core/TransportOptions'

export type SignupsOptions = Omit<TransportOptions, 'apiKey' | 'accessToken'>