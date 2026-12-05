export type AudienceBatchRemoveResource = {
    object: 'audience_batch'
    audienceId: string
    removed: number
    notInAudience: Array<string>
    missing: Array<string>
}