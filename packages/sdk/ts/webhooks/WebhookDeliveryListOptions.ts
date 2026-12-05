import type { LogWindow } from '@/ts/common/LogWindow'
import type { ListOptions } from '@/ts/core/ListOptions'
import type { WebhookDeliveryStatus } from '@/ts/webhooks/WebhookDeliveryStatus'

export type WebhookDeliveryListOptions = ListOptions & LogWindow & {
    status?: WebhookDeliveryStatus
}