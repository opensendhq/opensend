import type { FetchLike, RegistryPackage, UnrefTimer } from '@/ts'

import { NPM_REGISTRY_URL, UPDATE_NOTICE, VERSION, VERSION_TAG_PREFIX } from '@/data/runtime'

let checked = false

const Parts = (value: string): Array<number> => value
    .trim()
    .replace(VERSION_TAG_PREFIX, '')
    .split('.')
    .map(part => Number.parseInt(part, 10))

const IsNewer = (candidate: string, current: string): boolean => {
    const left = Parts(candidate)
    const right = Parts(current)

    if (left.length !== 3 || right.length !== 3) return false
    if (left.some(Number.isNaN) || right.some(Number.isNaN)) return false

    for (let index = 0; index < 3; index++) {
        if (left[index] > right[index]) return true
        if (left[index] < right[index]) return false
    }

    return false
}

const Disabled = (): boolean => {
    if (typeof process === 'undefined') return true

    const value = process.env?.[UPDATE_NOTICE.ENV_DISABLE]

    if (value && value.length > 0) return true

    return process.stdout?.isTTY !== true
}

const LatestVersion = async (fetchImpl: FetchLike = globalThis.fetch): Promise<string | null> => {
    const controller = new AbortController()

    const timer = setTimeout(() => controller.abort(), UPDATE_NOTICE.TIMEOUT_MS) as unknown as UnrefTimer

    timer.unref?.()

    try {
        const response = await fetchImpl(NPM_REGISTRY_URL, { signal: controller.signal })

        if (!response.ok) return null

        const payload = await response.json() as RegistryPackage

        const latest = payload?.['dist-tags']?.latest

        return typeof latest === 'string' ? latest : null
    }

    catch {
        return null
    }

    finally {
        clearTimeout(timer as unknown as ReturnType<typeof setTimeout>)
    }
}

const UpdateNotice = (fetchImpl?: FetchLike): void => {
    if (checked || Disabled()) return

    checked = true

    void LatestVersion(fetchImpl)
        .then(latest => {
            if (!latest || !IsNewer(latest, VERSION)) return

            console.warn(`${UPDATE_NOTICE.ICON} ${UPDATE_NOTICE.PACKAGE} ${latest} is available, you are on ${VERSION}. ${UPDATE_NOTICE.CHANGELOG_URL}.`)
        })
        .catch(() => undefined)
}

export default UpdateNotice