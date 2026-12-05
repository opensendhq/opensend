export type GlobalScope = {
    window?: unknown
    document?: unknown
    crypto?: Crypto
    process?: { env?: Record<string, string | undefined> }
    Deno?: { env?: { get: (key: string) => string | undefined } }
}