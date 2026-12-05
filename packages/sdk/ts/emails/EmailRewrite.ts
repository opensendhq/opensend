import type { RewriteAction } from '@/ts/emails/RewriteAction'
import type { RewriteTarget } from '@/ts/emails/RewriteTarget'

export type EmailRewrite = {
    text: string
    action: RewriteAction
    target?: RewriteTarget
    instruction?: string
    count?: number
    threadId?: string
}