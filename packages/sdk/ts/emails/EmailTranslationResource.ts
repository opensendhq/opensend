export type EmailTranslationResource = {
    language: string
    languageName: string
    detectedSourceLanguage: string | null
    subject: boolean
    includeOriginal: boolean
}