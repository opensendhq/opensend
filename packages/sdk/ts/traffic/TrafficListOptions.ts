import type { LogWindow } from '@/ts/common/LogWindow'
import type { ListOptions } from '@/ts/core/ListOptions'
import type { TrafficDirection } from '@/ts/traffic/TrafficDirection'
import type { TrafficOutcome } from '@/ts/traffic/TrafficOutcome'

export type TrafficListOptions = ListOptions & LogWindow & {
    domainId?: string
    direction?: TrafficDirection
    outcomes?: Array<TrafficOutcome>
    address?: string
    recipient?: string
}