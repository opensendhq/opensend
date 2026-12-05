export type ContactBatchDeleteResource = {
    object: 'contact_batch_delete'
    deleted: number
    saved: number
    invalid: Array<string>
}