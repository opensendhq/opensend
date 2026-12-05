import type { LogWindow } from '@/ts/common/LogWindow'
import type { ListOptions } from '@/ts/core/ListOptions'
import type { WebhookDeadLetterFilter } from '@/ts/webhooks/WebhookDeadLetterFilter'

export type WebhookDeadLetterListOptions = ListOptions & LogWindow & {
    status?: WebhookDeadLetterFilter
}