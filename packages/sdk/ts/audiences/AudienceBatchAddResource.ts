export type AudienceBatchAddResource = {
    object: 'audience_batch'
    audienceId: string
    added: number
    unchanged: number
    missing: Array<string>
}