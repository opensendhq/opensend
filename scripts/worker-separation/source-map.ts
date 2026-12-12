import { readFileSync } from 'node:fs'
import { dirname, posix, resolve, sep } from 'node:path'

import {
  SEPARATION_BASE64_VALUES,
  SEPARATION_ENCODING,
  SEPARATION_NODE_MODULES,
  SEPARATION_SOURCE_MAP_FIELDS,
  SEPARATION_SOURCE_MAP_LINE,
  SEPARATION_SOURCE_MAP_SEGMENT,
  SEPARATION_VLQ_CONTINUATION,
  SEPARATION_VLQ_MASK,
  SEPARATION_VLQ_SHIFT,
} from '@/worker-separation/constants'
import { idOf, isRepositorySource, recordOf } from '@/worker-separation/files'
import type { SeparationPosition, SeparationSourceMap, SeparationVlq } from '@/worker-separation/types'

export const readSourceMap = (file: string): SeparationSourceMap | null => {
  try {
    const raw = recordOf(JSON.parse(readFileSync(file, SEPARATION_ENCODING)))
    if (!Array.isArray(raw.sources) || typeof raw.mappings !== 'string') return null
    return {
      sources: raw.sources.map((source) => (typeof source === 'string' ? source : '')),
      sourceRoot: typeof raw.sourceRoot === 'string' ? raw.sourceRoot : '',
      mappings: raw.mappings,
    }
  } catch {
    return null
  }
}

export const vlqAt = (text: string, start: number): SeparationVlq | null => {
  let value = 0
  let shift = 0
  for (let index = start; index < text.length; index += 1) {
    const digit = SEPARATION_BASE64_VALUES[text.charCodeAt(index)] ?? -1
    if (digit < 0) return null
    value += (digit & SEPARATION_VLQ_MASK) * 2 ** shift
    shift += SEPARATION_VLQ_SHIFT
    if ((digit & SEPARATION_VLQ_CONTINUATION) === 0) {
      const magnitude = Math.floor(value / 2)
      return { value: value % 2 === 1 ? -magnitude : magnitude, next: index + 1 }
    }
  }
  return null
}

const isBreak = (code: number): boolean =>
  code === SEPARATION_SOURCE_MAP_LINE || code === SEPARATION_SOURCE_MAP_SEGMENT

export const originalPosition = (
  map: SeparationSourceMap,
  line: number,
  column: number,
): SeparationPosition | null => {
  const { mappings } = map
  let generatedLine = 1
  let generatedColumn = 0
  let source = 0
  let originalLine = 0
  let originalColumn = 0
  let found: SeparationPosition | null = null
  let index = 0
  while (index < mappings.length && generatedLine <= line) {
    const code = mappings.charCodeAt(index)
    if (isBreak(code)) {
      if (code === SEPARATION_SOURCE_MAP_LINE) {
        generatedLine += 1
        generatedColumn = 0
      }
      index += 1
      continue
    }
    const fields: number[] = []
    while (index < mappings.length && !isBreak(mappings.charCodeAt(index))) {
      const read = vlqAt(mappings, index)
      if (read === null) return null
      fields.push(read.value)
      index = read.next
    }
    generatedColumn += fields[0] ?? 0
    const mapped = fields.length >= SEPARATION_SOURCE_MAP_FIELDS
    if (mapped) {
      source += fields[1] ?? 0
      originalLine += fields[2] ?? 0
      originalColumn += fields[3] ?? 0
    }
    if (generatedLine === line && generatedColumn < column) {
      found = mapped
        ? { source: map.sources[source] ?? '', line: originalLine + 1, column: originalColumn + 1 }
        : null
    }
  }
  return found
}

export const sourcePlace = (
  map: SeparationSourceMap,
  mapFile: string,
  source: string,
  root: string,
): string | null => {
  const file = resolve(dirname(mapFile), map.sourceRoot, source)
  const parts = file.split(sep)
  const installed = parts.lastIndexOf(SEPARATION_NODE_MODULES)
  if (installed !== -1) return parts.slice(installed + 1).join(posix.sep)
  return isRepositorySource(file, root) ? idOf(file, root) : null
}
