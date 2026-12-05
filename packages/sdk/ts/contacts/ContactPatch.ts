export type ContactPatch = {
    name?: string | null
    notes?: string | null
    attributes?: Record<string, string | null>
}