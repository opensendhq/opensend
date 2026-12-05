export type ContactCreate = {
    email: string
    name?: string | null
    notes?: string | null
    attributes?: Record<string, string | null>
    audienceIds?: Array<string>
}