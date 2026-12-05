export type UpdatedThreadResource = {
    object: 'thread'
    id: string
    addedLabelIds: Array<string>
    removedLabelIds: Array<string>
}