export type AudienceImportResource = {
    object: 'audience_import'
    audienceId: string
    created: number
    added: number
    skipped: number
    invalid: Array<string>
}