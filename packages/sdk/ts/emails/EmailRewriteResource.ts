import type { RewriteTarget } from '@/ts/emails/RewriteTarget'

export type EmailRewriteResource = {
    object: 'rewrite'
    target: RewriteTarget
    variations: Array<string>
}