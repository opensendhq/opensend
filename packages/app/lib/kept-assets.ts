import {
  KEPT_ASSETS_ALL_WAIT_MS,
  KEPT_ASSETS_AT_ONCE,
  KEPT_ASSETS_DAY_MS,
  KEPT_ASSETS_DAYS,
  KEPT_ASSETS_MAX,
  KEPT_ASSETS_NAME,
  KEPT_ASSETS_PAGE_TYPE,
  KEPT_ASSETS_REDIRECT,
  KEPT_ASSETS_WAIT_MS,
} from '@/constants/kept-assets'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import type { KeepAssetsOptions } from '@/types/interfaces/kept-assets'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const isListed = (entry: [name: string, time: unknown]): entry is [name: string, time: string] =>
  KEPT_ASSETS_NAME.test(entry[0]) &&
  typeof entry[1] === 'string' &&
  !Number.isNaN(Date.parse(entry[1]))

export const keptAssetsRead = (value: unknown): Record<string, string> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).filter(isListed))
    : {}

export const keptAssetsWanted = (
  built: string[],
  held: Record<string, string>,
  now: Date,
): string[] => {
  const own = new Set(built)
  const oldest = now.getTime() - KEPT_ASSETS_DAYS * KEPT_ASSETS_DAY_MS
  return Object.entries(held)
    .filter(([name, time]) => !own.has(name) && Date.parse(time) >= oldest)
    .sort(
      ([name, time], [other, otherTime]) =>
        Date.parse(otherTime) - Date.parse(time) || name.localeCompare(other),
    )
    .slice(0, KEPT_ASSETS_MAX)
    .map(([name]) => name)
}

const answered = async (address: string, until: AbortSignal): Promise<Response | null> => {
  try {
    const signal = AbortSignal.any([until, AbortSignal.timeout(KEPT_ASSETS_WAIT_MS)])
    const answer = await fetch(address, { signal, redirect: KEPT_ASSETS_REDIRECT })
    const page = answer.headers.get('content-type')?.startsWith(KEPT_ASSETS_PAGE_TYPE)
    return answer.ok && !page ? answer : null
  } catch {
    return null
  }
}

const heldAt = async (origin: string, until: AbortSignal): Promise<Record<string, string>> => {
  const answer = await answered(`${origin}${APP_PATHS.KEPT_ASSETS}`, until)
  return keptAssetsRead(await answer?.json().catch(() => null))
}

export const keepAssets = async ({ origin, folder, now }: KeepAssetsOptions): Promise<string> => {
  const until = AbortSignal.timeout(KEPT_ASSETS_ALL_WAIT_MS)
  const assets = join(folder, SYSTEM_PATHS.ASSETS_DIR)
  const built = readdirSync(assets).filter((name) => KEPT_ASSETS_NAME.test(name))
  const held = await heldAt(origin, until)
  const wanted = keptAssetsWanted(built, held, now)
  const waiting = [...wanted]
  const kept: string[] = []

  const take = async (): Promise<void> => {
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      const answer = await answered(`${origin}/${SYSTEM_PATHS.ASSETS_DIR}/${name}`, until)
      const bytes = await answer?.bytes().catch(() => null)
      if (!bytes?.length) continue
      writeFileSync(join(assets, name), bytes)
      kept.push(name)
    }
  }
  await Promise.all(Array.from({ length: KEPT_ASSETS_AT_ONCE }, take))

  const listed = [
    ...built.map((name) => [name, now.toISOString()]),
    ...kept.map((name) => [name, held[name] ?? now.toISOString()]),
  ]
  writeFileSync(
    join(folder, SYSTEM_PATHS.KEPT_ASSETS_FILE),
    JSON.stringify(Object.fromEntries(listed.sort(([one = ''], [other = '']) => one.localeCompare(other)))),
  )
  return `${built.length} files of this build, ${kept.length} of ${wanted.length} older ones kept for pages that are still open`
}
