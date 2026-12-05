export type SubscriptionBatchMoveResource = {
    object: 'subscription_batch_move'
    moved: number
    updated: Array<string>
    failed: Array<string>
    missing: Array<string>
}