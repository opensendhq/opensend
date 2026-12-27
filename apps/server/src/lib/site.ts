import { existsSync, readFileSync, type Stats, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import {
  SERVER_CACHE_ASSETS,
  SERVER_CACHE_PAGE,
  SERVER_ENCODING_HEADER,
  SERVER_ENCODINGS,
  SERVER_HELD_TAGS_HEADER,
  SERVER_LIST_SEPARATOR,
  SERVER_PACKED_SUFFIX,
  SERVER_SHARED_FOLDERS,
  SERVER_SHARED_HEADERS,
  SERVER_SITE_FALLBACK,
  SERVER_SITE_HEADERS,
  SERVER_SITE_INDEX,
  SERVER_SITE_METHODS,
  SERVER_SITE_MISSING,
  SERVER_SITE_SECURE_HEADERS,
  SERVER_TAG_HEADER,
  SERVER_TYPE_HEADER,
  SERVER_VARIES,
  SERVER_VARIES_HEADER,
  SERVER_WEAK_TAG,
} from '#server/constants/server'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { takesEncoding } from '#server/lib/encodings'
import type { ServerSiteFile } from '#server/types/interfaces/server'

export const builtSiteFolder = (): string | null => {
  const folders = [SERVER_PATHS.PACKED_SITE, SERVER_PATHS.SITE].map((place) =>
    join(import.meta.dir, place),
  )
  return folders.find((folder) => existsSync(join(folder, SERVER_SITE_INDEX))) ?? null
}

const statOf = (path: string): Stats | null => {
  try {
    return statSync(path)
  } catch {
    return null
  }
}

const readFiles = (): ((path: string) => ServerSiteFile | null) => {
  const read = new Map<string, ServerSiteFile>()
  return (path) => {
    const now = statOf(path)
    if (!now?.isFile()) return null
    const held = read.get(path)
    if (held && held.size === now.size && held.changedAt === now.mtimeMs) return held
    const file: ServerSiteFile = {
      path,
      size: now.size,
      changedAt: now.mtimeMs,
      type: Bun.file(path).type,
      tag: Bun.hash(readFileSync(path)).toString(36),
      packed: existsSync(`${path}${SERVER_PACKED_SUFFIX}`),
    }
    read.set(path, file)
    return file
  }
}

const holds = (request: Request, tag: string): boolean =>
  (request.headers.get(SERVER_HELD_TAGS_HEADER) ?? '')
    .split(SERVER_LIST_SEPARATOR)
    .some((held) => held.trim().replace(SERVER_WEAK_TAG, '') === tag)

const answerWith = (
  request: Request,
  file: ServerSiteFile,
  headers: Record<string, string>,
): Response => {
  const packed = file.packed && takesEncoding(request, SERVER_ENCODINGS.BROTLI)
  const tag = `"${file.tag}${packed ? SERVER_PACKED_SUFFIX : ''}"`
  const about = {
    ...headers,
    [SERVER_TAG_HEADER]: tag,
    ...(file.packed ? { [SERVER_VARIES_HEADER]: SERVER_VARIES } : {}),
  }
  if (holds(request, tag)) return new Response(null, { status: 304, headers: about })
  return new Response(Bun.file(packed ? `${file.path}${SERVER_PACKED_SUFFIX}` : file.path), {
    headers: {
      ...about,
      [SERVER_TYPE_HEADER]: file.type,
      ...(packed ? { [SERVER_ENCODING_HEADER]: SERVER_ENCODINGS.BROTLI } : {}),
    },
  })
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
  const fileAt = readFiles()

  return (request) => {
    const home = index ? fileAt(index) : null
    if (!root || !home) return new Response(SERVER_SITE_MISSING, { status: 404 })
    if (!SERVER_SITE_METHODS.includes(request.method)) return new Response(null, { status: 405 })
    const path = pathOf(request)
    if (path === null) return new Response(null, { status: 400 })
    const target = resolve(root, `.${path}`)
    const inside = target.startsWith(`${root}${sep}`)
    const file = inside ? fileAt(target) : null
    if (file) {
      const cached = path.startsWith(SERVER_PATHS.ASSETS) ? SERVER_CACHE_ASSETS : SERVER_CACHE_PAGE
      const shared = SERVER_SHARED_FOLDERS.some((folder) => path.startsWith(folder))
      return answerWith(request, file, {
        ...headers,
        'Cache-Control': cached,
        ...(shared ? SERVER_SHARED_HEADERS : {}),
      })
    }
    if (path.startsWith(SERVER_PATHS.ASSETS)) return new Response(null, { status: 404 })
    const page = inside || target === root ? fileAt(join(target, SERVER_SITE_INDEX)) : null
    const shell = (fallback ? fileAt(fallback) : null) ?? home
    return answerWith(request, page ?? shell, { ...headers, 'Cache-Control': SERVER_CACHE_PAGE })
  }
}
