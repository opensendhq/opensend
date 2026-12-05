export type DeletedAppHostResource = {
    object: 'app_host'
    id: string | null
    host: string | null
    deleted: boolean
}