import { existsSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import {
  SERVER_CACHE_ASSETS,
  SERVER_CACHE_PAGE,
  SERVER_SHARED_FOLDERS,
  SERVER_SHARED_HEADERS,
  SERVER_SITE_FALLBACK,
  SERVER_SITE_HEADERS,
  SERVER_SITE_INDEX,
  SERVER_SITE_METHODS,
  SERVER_SITE_MISSING,
  SERVER_SITE_SECURE_HEADERS,
} from '#server/constants/server'
import { SERVER_PATHS } from '#server/constants/server-paths'

export const builtSiteFolder = (): string | null => {
  const folders = [SERVER_PATHS.PACKED_SITE, SERVER_PATHS.SITE].map((place) =>
    join(import.meta.dir, place),
  )
  return folders.find((folder) => existsSync(join(folder, SERVER_SITE_INDEX))) ?? null
}

const isFile = (path: string): boolean => {
  try {
    return statSync(path).isFile()
  } catch {
    return false
  }
}

const pathOf = (request: Request): string | null => {
  try {
    return decodeURIComponent(new URL(request.url).pathname)
  } catch {
    return null
  }
}

export const siteHandler = (
  folder: string | null,
  secure: boolean,
): ((request: Request) => Response) => {
  const root = folder ? resolve(folder) : null
  const index = root ? join(root, SERVER_SITE_INDEX) : null
  const fallback = root ? join(root, SERVER_SITE_FALLBACK) : null
  const headers = secure ? SERVER_SITE_SECURE_HEADERS : SERVER_SITE_HEADERS

  return (request) => {
    if (!root || !index || !isFile(index)) return new Response(SERVER_SITE_MISSING, { status: 404 })
    if (!SERVER_SITE_METHODS.includes(request.method)) return new Response(null, { status: 405 })
    const path = pathOf(request)
    if (path === null) return new Response(null, { status: 400 })
    const target = resolve(root, `.${path}`)
    const inside = target.startsWith(`${root}${sep}`)
    if (inside && isFile(target)) {
      const cached = path.startsWith(SERVER_PATHS.ASSETS) ? SERVER_CACHE_ASSETS : SERVER_CACHE_PAGE
      const shared = SERVER_SHARED_FOLDERS.some((folder) => path.startsWith(folder))
      return new Response(Bun.file(target), {
        headers: { ...headers, 'Cache-Control': cached, ...(shared ? SERVER_SHARED_HEADERS : {}) },
      })
    }
    if (path.startsWith(SERVER_PATHS.ASSETS)) return new Response(null, { status: 404 })
    const page = inside || target === root ? join(target, SERVER_SITE_INDEX) : null
    const shell = fallback && isFile(fallback) ? fallback : index
    return new Response(Bun.file(page && isFile(page) ? page : shell), {
      headers: { ...headers, 'Cache-Control': SERVER_CACHE_PAGE },
    })
  }
}
