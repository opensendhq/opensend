import type { GlobalScope } from '@/ts'

const IsBrowser = (): boolean => {
    const scope = globalThis as GlobalScope

    if (scope.Deno !== undefined) return false

    return typeof scope.window !== 'undefined' && typeof scope.document !== 'undefined'
}

export default IsBrowser