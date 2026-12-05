export type TaskMailFilterInput = {
    addresses?: Array<string>
    fromContains?: string | null
    subjectContains?: string | null
}