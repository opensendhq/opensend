export type EventStreamRecord = {
    id: string | null
    event: string
    data: string | null
    retry: number | null
}