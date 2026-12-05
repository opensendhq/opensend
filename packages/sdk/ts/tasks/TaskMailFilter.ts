export type TaskMailFilter = {
    addresses: Array<string>
    fromContains: string | null
    subjectContains: string | null
}