export type Page<T> = {
    items: Array<T>
    hasMore: boolean
    nextCursor: string | null
}