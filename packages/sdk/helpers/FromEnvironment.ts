import type { GlobalScope } from '@/ts'

const FromEnvironment = (name: string): string | undefined => {
    const scope = globalThis as GlobalScope

    try {
        const value = scope.process?.env?.[name] ?? scope.Deno?.env?.get(name)

        return value && value.length > 0 ? value : undefined
    }

    catch {
        return undefined
    }
}

export default FromEnvironment