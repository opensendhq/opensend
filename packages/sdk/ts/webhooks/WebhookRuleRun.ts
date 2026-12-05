import type { RuleFiledFolder } from '@/ts/webhooks/RuleFiledFolder'
import type { WebhookRuleMatch } from '@/ts/webhooks/WebhookRuleMatch'

export type WebhookRuleRun = {
    filed: RuleFiledFolder | null
    stopped: boolean
    matched: Array<WebhookRuleMatch>
}