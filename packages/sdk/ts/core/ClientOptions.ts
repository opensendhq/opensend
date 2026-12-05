import type { TransportOptions } from '@/ts/core/TransportOptions'

export type ClientOptions = TransportOptions & {
    dangerouslyAllowBrowser?: boolean
}