import superjson from 'superjson'
import type { CombinedDataTransformer } from '@trpc/server'
import {
  TRPC_OUTPUT_ANNOTATIONS,
  TRPC_OUTPUT_ESCAPED_SEPARATOR,
  TRPC_OUTPUT_PATH_SEPARATOR,
  TRPC_OUTPUT_UNSAFE_KEYS,
} from '#api/constants/trpc'
import type {
  TrpcOutputMeta,
  TrpcOutputVisit,
  TrpcOutputWalk,
  TrpcOutputWalkState,
} from '#api/types/interfaces/trpc'
import type {
  TrpcOutputAnnotationBranch,
  TrpcOutputAnnotationTree,
  TrpcSerializedOutput,
} from '#api/types/types/trpc'

class OutputNeedsSuperjson extends Error {}

const needsSuperjson = (): never => {
  throw new OutputNeedsSuperjson()
}

const escapedKey = (key: string): string =>
  key.includes(TRPC_OUTPUT_PATH_SEPARATOR)
    ? key.replaceAll(TRPC_OUTPUT_PATH_SEPARATOR, TRPC_OUTPUT_ESCAPED_SEPARATOR)
    : key

const isPlainRecord = (value: object): value is Record<string, unknown> => {
  const prototype: unknown = Object.getPrototypeOf(value)
  return (prototype === Object.prototype || prototype === null) && value !== Object.prototype
}

const isNegativeZero = (value: number): boolean => value === 0 && 1 / value < 0

const pathOf = (visit: TrpcOutputVisit | null): string[] => {
  const path: string[] = []
  for (let at = visit; at?.parent; at = at.parent) path.push(at.key)
  return path.reverse()
}

const withAnnotations = (
  into: TrpcOutputAnnotationBranch | undefined,
  key: string,
  child: TrpcOutputAnnotationTree,
): TrpcOutputAnnotationBranch => {
  const branch = into ?? {}
  if (Array.isArray(child)) {
    branch[key] = child
    return branch
  }
  const prefix = `${escapedKey(key)}${TRPC_OUTPUT_PATH_SEPARATOR}`
  for (const path of Object.keys(child)) branch[`${prefix}${path}`] = child[path] ?? []
  return branch
}

const walkList = (
  list: unknown[],
  state: TrpcOutputWalkState,
  visit: TrpcOutputVisit,
): TrpcOutputWalk | undefined => {
  let copy: unknown[] | undefined
  let annotations: TrpcOutputAnnotationBranch | undefined
  for (let index = 0; index < list.length; index++) {
    const item = list[index]
    if (item === undefined && !(index in list)) return needsSuperjson()
    const walked = walkValue(item, state, visit, index)
    if (!walked) continue
    copy ??= list.slice()
    copy[index] = walked.json
    annotations = withAnnotations(annotations, String(index), walked.annotations)
  }
  return copy && annotations ? { json: copy, annotations } : undefined
}

const walkRecord = (
  record: Record<string, unknown>,
  state: TrpcOutputWalkState,
  visit: TrpcOutputVisit,
): TrpcOutputWalk | undefined => {
  let copy: Record<string, unknown> | undefined
  let annotations: TrpcOutputAnnotationBranch | undefined
  for (const key of Object.keys(record)) {
    if (TRPC_OUTPUT_UNSAFE_KEYS.has(key)) return needsSuperjson()
    const walked = walkValue(record[key], state, visit, key)
    if (!walked) continue
    copy ??= { ...record }
    copy[key] = walked.json
    annotations = withAnnotations(annotations, key, walked.annotations)
  }
  return copy && annotations ? { json: copy, annotations } : undefined
}

const walkFresh = (
  value: object,
  state: TrpcOutputWalkState,
  visit: TrpcOutputVisit,
): TrpcOutputWalk | undefined => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? needsSuperjson()
      : { json: value.toISOString(), annotations: [TRPC_OUTPUT_ANNOTATIONS.DATE] }
  }
  if (Array.isArray(value)) return walkList(value, state, visit)
  return isPlainRecord(value) ? walkRecord(value, state, visit) : needsSuperjson()
}

const walkObject = (
  value: object,
  state: TrpcOutputWalkState,
  parent: TrpcOutputVisit | null,
  key: string | number,
): TrpcOutputWalk | undefined => {
  const known = state.visits.get(value)
  if (known) {
    if (!known.done) return needsSuperjson()
    if (!known.repeats) {
      known.repeats = []
      state.repeated.push(known)
    }
    known.repeats.push([...pathOf(parent), String(key)])
    return known.walked
  }
  const visit: TrpcOutputVisit = {
    parent,
    key: String(key),
    order: state.count++,
    walked: undefined,
    done: false,
    repeats: undefined,
  }
  state.visits.set(value, visit)
  visit.walked = walkFresh(value, state, visit)
  visit.done = true
  return visit.walked
}

const walkValue = (
  value: unknown,
  state: TrpcOutputWalkState,
  parent: TrpcOutputVisit | null,
  key: string | number,
): TrpcOutputWalk | undefined => {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return undefined
  if (typeof value === 'number') {
    return Number.isFinite(value) && !isNegativeZero(value) ? undefined : needsSuperjson()
  }
  if (value === undefined) return { json: null, annotations: [TRPC_OUTPUT_ANNOTATIONS.UNDEFINED] }
  return typeof value === 'object' ? walkObject(value, state, parent, key) : needsSuperjson()
}

const stringifiedPath = (path: string[]): string =>
  path.map(escapedKey).join(TRPC_OUTPUT_PATH_SEPARATOR)

const equalitiesOf = (repeated: TrpcOutputVisit[]): Record<string, string[]> | undefined => {
  if (!repeated.length) return undefined
  const equalities: Record<string, string[]> = {}
  for (const visit of [...repeated].sort((a, b) => a.order - b.order)) {
    const [representative = [], ...identical] = [pathOf(visit), ...(visit.repeats ?? [])].sort(
      (a, b) => a.length - b.length,
    )
    if (!representative.length) return needsSuperjson()
    equalities[stringifiedPath(representative)] = identical.map(stringifiedPath)
  }
  return equalities
}

const metaOf = (
  walked: TrpcOutputWalk | undefined,
  equalities: Record<string, string[]> | undefined,
): TrpcOutputMeta | undefined => {
  if (!walked && !equalities) return undefined
  return {
    ...(walked ? { values: walked.annotations } : {}),
    ...(equalities ? { referentialEqualities: equalities } : {}),
  }
}

export const serializeTrpcOutput = (value: unknown): TrpcSerializedOutput => {
  try {
    const state: TrpcOutputWalkState = { visits: new Map(), repeated: [], count: 0 }
    const walked = walkValue(value, state, null, '')
    const meta = metaOf(walked, equalitiesOf(state.repeated))
    const json = walked ? walked.json : value
    return meta ? { json, meta } : { json }
  } catch (error) {
    if (error instanceof OutputNeedsSuperjson) return superjson.serialize(value)
    throw error
  }
}

export const trpcTransformer: CombinedDataTransformer = {
  input: superjson,
  output: {
    serialize: serializeTrpcOutput,
    deserialize: (payload) => superjson.deserialize(payload),
  },
}
