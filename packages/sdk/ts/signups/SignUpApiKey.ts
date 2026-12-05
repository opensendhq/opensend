export type SignUpApiKey = {
    object: 'api_key'
    id: string
    name: string
    scopes: Array<string>
    token: string
}