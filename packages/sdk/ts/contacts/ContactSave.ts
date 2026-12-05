export type ContactSave = {
    name?: string
    notes?: string | null
    attributes?: Record<string, string | null>
}