export type AudienceImportRow = {
    email: string
    name?: string | null
    attributes?: Record<string, string> | null
}