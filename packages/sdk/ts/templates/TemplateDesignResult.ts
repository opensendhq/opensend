export type TemplateDesignResult = {
    subject: string
    notes: Array<string>
    imageProblems: Array<string>
    changes?: {
        edited: number
        added: number
        removed: number
    }
    draftVersion?: number
}