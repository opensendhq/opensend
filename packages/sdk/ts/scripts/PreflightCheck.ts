export type PreflightCheck = {
    name: string
    run: () => Promise<{ ok: boolean, detail: string }>
}