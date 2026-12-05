export type SubscriptionBatchKeepResource = {
    object: 'subscription_batch_keep'
    kept: boolean
    updated: Array<string>
    skipped: Array<string>
    missing: Array<string>
}