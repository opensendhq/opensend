import { DASHBOARD_ERROR_STATUS, DASHBOARD_ERROR_TYPES } from '#api/constants/dashboard'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_SDK_NULL,
  DASHBOARD_SDK_NUMBER,
  DASHBOARD_SDK_NUMBERS,
  DASHBOARD_SURFACE_FILE,
  DASHBOARD_SURFACE_FOLDER,
} from '#api/constants/dashboard-sdk'
import { DASHBOARD_ERROR_CODES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SURFACE_BOUND_TYPES,
  DASHBOARD_SURFACE_BOUNDS,
  DASHBOARD_SURFACE_CEILINGS,
  DASHBOARD_SURFACE_INTEGER,
  DASHBOARD_SURFACE_ITEMS_MARK,
  DASHBOARD_SURFACE_KEYS_MARK,
  DASHBOARD_SURFACE_MARKS_END,
  DASHBOARD_SURFACE_PARTS,
  DASHBOARD_SURFACE_STEP,
  DASHBOARD_SURFACE_STRING,
  DASHBOARD_SURFACE_TEXT_RULES,
  DASHBOARD_SURFACE_TEXT_TYPES,
  DASHBOARD_SURFACE_VALUES_MARK,
  DASHBOARD_SURFACE_VERSION_RADIX,
  DASHBOARD_SURFACE_VERSION_STEP,
} from '#api/constants/dashboard-surfaces'
import { valuesOf } from '#api/constants/sets'
import { dashboardToolName, methodSchemaOf } from '#api/lib/dashboard/catalog'
import { dashboardSdkMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { sdkFieldKind, sdkIdOnly } from '#api/lib/dashboard/sdk-files'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardJsonSchema,
  DashboardSurface,
  DashboardSurfaceAdditions,
  DashboardSurfaceCli,
  DashboardSurfaceCode,
  DashboardSurfaceField,
  DashboardSurfaceLimits,
  DashboardSurfaceMethod,
  DashboardSurfacePosition,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardErrorCode } from '#api/types/types/dashboard-sets'
import type {
  DashboardSurfaceBound,
  DashboardSurfacePart,
  DashboardSurfaceTextRule,
  DashboardSurfaceValue,
} from '#api/types/types/dashboard-surfaces'
import {
  CLI_BUILT_IN_SPECS,
  CLI_GLOBAL_SWITCHES,
  CLI_GLOBAL_VALUES,
  CLI_VERSION,
} from '@open-send/cli/constants/cli'
import { CLI_EXIT_LINES } from '@open-send/cli/constants/cli-copy'
import { commandMethods, commandOf } from '@open-send/cli/names'
import {
  OPENSEND_ERROR_CODES,
  OPENSEND_ID_FIELD,
  OPENSEND_VERSION,
} from '@open-send/sdk/constants/client'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const surfaceFolder = (): string => join(import.meta.dir, DASHBOARD_SURFACE_FOLDER)

const typesOf = (schema: DashboardJsonSchema): string[] => {
  if (Array.isArray(schema.type)) return schema.type
  return schema.type ? [schema.type] : []
}

const isSchema = (value: unknown): value is DashboardJsonSchema =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const branchesOf = (schema: DashboardJsonSchema): DashboardJsonSchema[] =>
  Array.isArray(schema.anyOf) ? schema.anyOf.filter(isSchema).flatMap(branchesOf) : [schema]

const itemsOf = (branch: DashboardJsonSchema): DashboardJsonSchema[] => {
  if (Array.isArray(branch.items)) return branch.items.filter(isSchema).flatMap(branchesOf)
  return isSchema(branch.items) ? branchesOf(branch.items) : []
}

const partOf = (value: unknown): DashboardJsonSchema[] => (isSchema(value) ? branchesOf(value) : [])

const onlyNull = (branch: DashboardJsonSchema): boolean => {
  const types = typesOf(branch)
  return types.length > 0 && types.every((type) => type === DASHBOARD_SDK_NULL)
}

const literalsOf = (branch: DashboardJsonSchema): unknown[] | null => {
  if (Array.isArray(branch.enum)) return branch.enum
  return 'const' in branch ? [branch.const] : null
}

const isValue = (value: unknown): value is DashboardSurfaceValue =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'

const takes = (branch: DashboardJsonSchema, types: readonly string[]): boolean => {
  const own = typesOf(branch)
  return own.length === 0 || own.some((type) => types.includes(type))
}

const boundOf = (
  free: readonly DashboardJsonSchema[],
  bound: DashboardSurfaceBound,
): number | undefined => {
  const bounded = free.filter((branch) => takes(branch, DASHBOARD_SURFACE_BOUND_TYPES[bound]))
  const found = bounded
    .map((branch) => branch[bound])
    .filter((value): value is number => typeof value === 'number')
  if (bounded.length === 0 || found.length < bounded.length) return undefined
  return DASHBOARD_SURFACE_CEILINGS.includes(bound) ? Math.max(...found) : Math.min(...found)
}

const ruleOf = (
  free: readonly DashboardJsonSchema[],
  rule: DashboardSurfaceTextRule,
): string | undefined => {
  const texts = free.filter((branch) => takes(branch, DASHBOARD_SURFACE_TEXT_TYPES))
  const found = texts
    .map((branch) => branch[rule])
    .filter((value): value is string => typeof value === 'string')
  if (texts.length === 0 || found.length < texts.length) return undefined
  return found.every((value) => value === found[0]) ? found[0] : undefined
}

const wholeOnly = (free: readonly DashboardJsonSchema[]): boolean => {
  const numbers = free.filter((branch) => takes(branch, DASHBOARD_SDK_NUMBERS))
  return (
    numbers.length > 0 &&
    numbers.every(
      (branch) =>
        typesOf(branch).includes(DASHBOARD_SURFACE_INTEGER) &&
        !typesOf(branch).includes(DASHBOARD_SDK_NUMBER),
    )
  )
}

const limitsOf = (branches: readonly DashboardJsonSchema[]): DashboardSurfaceLimits => {
  const kept = branches.filter((branch) => !onlyNull(branch))
  const free = kept.filter((branch) => literalsOf(branch) === null)
  const values = kept.flatMap((branch) => literalsOf(branch) ?? []).filter(isValue)
  const limits: DashboardSurfaceLimits = {}
  for (const bound of valuesOf(DASHBOARD_SURFACE_BOUNDS)) {
    const value = boundOf(free, bound)
    if (value !== undefined) limits[bound] = value
  }
  for (const rule of valuesOf(DASHBOARD_SURFACE_TEXT_RULES)) {
    const value = ruleOf(free, rule)
    if (value !== undefined) limits[rule] = value
  }
  if (wholeOnly(free)) limits.integer = true
  if (values.length > 0 && free.length === 0) limits.values = values
  if (values.length > 0 && free.length > 0) limits.extraValues = values
  return limits
}

const stepOf = (path: string, name: string): string =>
  path ? `${path}${DASHBOARD_SURFACE_STEP}${name}` : name

const positionsOf = (
  path: string,
  branches: DashboardJsonSchema[],
  required: boolean,
): DashboardSurfacePosition[] => {
  const objects = branches.filter((branch) => isSchema(branch.properties))
  const names = [...new Set(objects.flatMap((branch) => Object.keys(branch.properties ?? {})))]
  const items = branches.flatMap(itemsOf)
  const keys = branches.flatMap((branch) => partOf(branch.propertyNames))
  const values = branches.flatMap((branch) => partOf(branch.additionalProperties))
  return [
    { path, branches, required },
    ...names.flatMap((name) =>
      positionsOf(
        stepOf(path, name),
        objects.flatMap((branch) => partOf(branch.properties?.[name])),
        objects.every((branch) => branch.required?.includes(name) ?? false),
      ),
    ),
    ...(items.length > 0
      ? positionsOf(`${path}${DASHBOARD_SURFACE_ITEMS_MARK}`, items, false)
      : []),
    ...(keys.length > 0 ? positionsOf(`${path}${DASHBOARD_SURFACE_KEYS_MARK}`, keys, false) : []),
    ...(values.length > 0
      ? positionsOf(`${path}${DASHBOARD_SURFACE_VALUES_MARK}`, values, false)
      : []),
  ]
}

const nestedOf = (schema: DashboardJsonSchema): DashboardSurfacePosition[] =>
  positionsOf('', branchesOf(schema), true).slice(1)

const isProperty = (path: string): boolean => !DASHBOARD_SURFACE_MARKS_END.test(path)

const ownerOf = (path: string): string => {
  const cut = path.lastIndexOf(DASHBOARD_SURFACE_STEP)
  return cut < 0 ? '' : path.slice(0, cut).replace(DASHBOARD_SURFACE_MARKS_END, '')
}

const fieldOf = (position: DashboardSurfacePosition): DashboardSurfaceField => ({
  name: position.path,
  kind: sdkFieldKind({ anyOf: position.branches }),
  required: position.required,
  limits: limitsOf(position.branches),
})

const takesIdFirst = (input: DashboardJsonSchema): boolean => {
  const id = input.properties?.[OPENSEND_ID_FIELD]
  return (
    id !== undefined &&
    (input.required?.includes(OPENSEND_ID_FIELD) ?? false) &&
    branchesOf(id).every(
      (branch) =>
        typesOf(branch).length > 0 &&
        typesOf(branch).every((type) => type === DASHBOARD_SURFACE_STRING),
    )
  )
}

const methodOf = (
  method: DashboardMethod,
  tools: readonly DashboardMethod[],
): DashboardSurfaceMethod => {
  const input = methodSchemaOf(method.input)
  return {
    name: method.name,
    verb: method.http.method,
    path: method.http.path,
    tool: tools.includes(method) ? dashboardToolName(method) : null,
    scope: method.scope,
    ...(method.alsoNeeds ? { alsoNeeds: method.alsoNeeds } : {}),
    idOnly: sdkIdOnly(method),
    idFirst: takesIdFirst(input),
    fields: nestedOf(input).map(fieldOf),
    answers: nestedOf(methodSchemaOf(method.output))
      .map((position) => position.path)
      .filter(isProperty),
  }
}

const codeOf = (code: string, kind: DashboardErrorCode): DashboardSurfaceCode => ({
  code,
  type: DASHBOARD_ERROR_TYPES[kind],
  status: DASHBOARD_ERROR_STATUS[kind],
})

export const dashboardSurface = (): DashboardSurface => {
  const tools = dashboardToolMethods()
  return {
    sdk: OPENSEND_VERSION,
    cli: CLI_VERSION,
    methods: dashboardSdkMethods().map((method) => methodOf(method, tools)),
    commandLine: {
      commands: commandMethods().map(commandOf),
      builtIns: Object.entries(CLI_BUILT_IN_SPECS).map(([command, spec]) => ({
        command,
        switches: [...spec.switches],
        values: [...spec.values],
      })),
      globalSwitches: [...CLI_GLOBAL_SWITCHES],
      globalValues: [...CLI_GLOBAL_VALUES],
      exits: CLI_EXIT_LINES.map((line) => ({ code: line.code, error: line.error })),
    },
    sdkCodes: valuesOf(OPENSEND_ERROR_CODES),
    apiCodes: [
      ...valuesOf(DASHBOARD_ERROR_CODES).map((kind) => codeOf(kind, kind)),
      ...valuesOf(DASHBOARD_REFUSALS).map((refusal) =>
        codeOf(refusal, DASHBOARD_REFUSAL_DETAILS[refusal].kind),
      ),
    ],
  }
}

export const publishedSurface = (): DashboardSurface | null => {
  const path = join(surfaceFolder(), DASHBOARD_SURFACE_FILE)
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as DashboardSurface) : null
}

export const sdkPartRecorded = (surface: DashboardSurface | null): surface is DashboardSurface =>
  surface !== null &&
  typeof surface.sdk === 'string' &&
  Array.isArray(surface.methods) &&
  surface.methods.length > 0 &&
  Array.isArray(surface.sdkCodes) &&
  Array.isArray(surface.apiCodes)

export const surfaceWithPart = (
  part: DashboardSurfacePart,
  version: string,
  current: DashboardSurface,
  recorded: DashboardSurface | null,
): DashboardSurface | null => {
  if (part === DASHBOARD_SURFACE_PARTS.SDK) {
    return {
      ...current,
      sdk: version,
      cli: recorded?.cli ?? null,
      commandLine: recorded?.commandLine ?? null,
    }
  }
  return sdkPartRecorded(recorded)
    ? { ...recorded, cli: version, commandLine: current.commandLine }
    : null
}

const versionOf = (version: string): number[] =>
  version
    .split(DASHBOARD_SURFACE_VERSION_STEP)
    .map((part) => Number.parseInt(part, DASHBOARD_SURFACE_VERSION_RADIX))

export const minorRaised = (recorded: string, current: string): boolean => {
  const [major = 0, minor = 0] = versionOf(current)
  const [recordedMajor = 0, recordedMinor = 0] = versionOf(recorded)
  return major > recordedMajor || (major === recordedMajor && minor > recordedMinor)
}

const missing = (before: readonly string[], after: readonly string[]): string[] =>
  before.filter((entry) => !after.includes(entry))

const ownerKnown = (known: readonly string[], path: string): boolean => {
  const owner = ownerOf(path)
  return owner === '' || known.includes(owner)
}

const newcomers = (before: readonly string[], after: readonly string[]): string[] =>
  after.filter((entry) => !before.includes(entry) && ownerKnown(before, entry))

const fits = (limits: DashboardSurfaceLimits, value: DashboardSurfaceValue): boolean => {
  if (typeof value === 'string') {
    return (
      value.length >= (limits.minLength ?? 0) &&
      value.length <= (limits.maxLength ?? value.length) &&
      (limits.pattern === undefined || new RegExp(limits.pattern).test(value)) &&
      limits.format === undefined
    )
  }
  if (typeof value === 'number') {
    return (
      value >= (limits.minimum ?? value) &&
      value <= (limits.maximum ?? value) &&
      (limits.exclusiveMinimum === undefined || value > limits.exclusiveMinimum) &&
      (limits.exclusiveMaximum === undefined || value < limits.exclusiveMaximum) &&
      (!limits.integer || Number.isInteger(value))
    )
  }
  return true
}

const accepts = (limits: DashboardSurfaceLimits, value: DashboardSurfaceValue): boolean => {
  if (limits.values) return limits.values.includes(value)
  return (limits.extraValues?.includes(value) ?? false) || fits(limits, value)
}

const valueBreaks = (
  method: string,
  name: string,
  before: DashboardSurfaceLimits,
  after: DashboardSurfaceLimits,
): string[] => {
  if (!before.values && after.values) {
    return [
      `${method} takes only ${after.values.map((value) => JSON.stringify(value)).join(', ')} as ${name} now`,
    ]
  }
  return (before.values ?? before.extraValues ?? [])
    .filter((value) => !accepts(after, value))
    .map((value) => `${method} no longer takes ${JSON.stringify(value)} as ${name}`)
}

const limitBreaks = (
  method: string,
  name: string,
  before: DashboardSurfaceLimits,
  after: DashboardSurfaceLimits,
): string[] => [
  ...valuesOf(DASHBOARD_SURFACE_BOUNDS).flatMap((bound) => {
    const now = after[bound]
    const then = before[bound]
    if (now === undefined || now === then) return []
    if (then === undefined) return [`${method} limits ${name} to ${bound} ${now} now`]
    const tighter = DASHBOARD_SURFACE_CEILINGS.includes(bound) ? now < then : now > then
    return tighter ? [`${method} limits ${name} to ${bound} ${now}, not ${then}`] : []
  }),
  ...valuesOf(DASHBOARD_SURFACE_TEXT_RULES).flatMap((rule) => {
    const now = after[rule]
    const then = before[rule]
    if (now === undefined || now === then) return []
    return [
      then === undefined
        ? `${method} limits ${name} to the ${rule} ${now} now`
        : `${method} limits ${name} to the ${rule} ${now}, not ${then}`,
    ]
  }),
  ...(after.integer && !before.integer
    ? [`${method} takes only whole numbers as ${name} now`]
    : []),
  ...valueBreaks(method, name, before, after),
]

const fieldBreaks = (
  method: string,
  before: readonly DashboardSurfaceField[],
  after: readonly DashboardSurfaceField[],
): string[] => {
  const known = before.map((field) => field.name)
  return [
    ...before.flatMap((field) => {
      const now = after.find((candidate) => candidate.name === field.name)
      if (!now) return [`${method} no longer takes ${field.name}`]
      return [
        ...(now.kind === field.kind
          ? []
          : [`${method} reads ${field.name} as ${now.kind}, not ${field.kind}`]),
        ...(now.required && !field.required ? [`${method} needs ${field.name} now`] : []),
        ...limitBreaks(method, field.name, field.limits, now.limits),
      ]
    }),
    ...after
      .filter(
        (field) => field.required && !known.includes(field.name) && ownerKnown(known, field.name),
      )
      .map((field) => `${method} needs the new field ${field.name}`),
  ]
}

const callBreaks = (before: DashboardSurfaceMethod, after: DashboardSurfaceMethod): string[] => [
  ...(before.idOnly && !after.idOnly
    ? [`${before.name} takes more than the id now, which breaks a call (id, options)`]
    : []),
  ...(!before.idOnly && after.idOnly
    ? [`${before.name} takes the id alone now, which breaks a call (id, input, options)`]
    : []),
  ...(before.idFirst && !after.idFirst
    ? [`${before.name} no longer takes the id first, which breaks a call (id, ...)`]
    : []),
  ...(!before.idFirst && after.idFirst ? [`${before.name} takes the id first now`] : []),
]

const toolBreaks = (before: DashboardSurfaceMethod, after: DashboardSurfaceMethod): string[] => {
  if (before.tool === null || after.tool === before.tool) return []
  return [
    after.tool === null
      ? `${before.name} is no longer the tool ${before.tool}`
      : `${before.name} is the tool ${after.tool}, not ${before.tool}`,
  ]
}

const methodBreaks = (
  before: readonly DashboardSurfaceMethod[],
  after: readonly DashboardSurfaceMethod[],
): string[] =>
  before.flatMap((method) => {
    const now = after.find((candidate) => candidate.name === method.name)
    if (!now) return [`${method.name} is gone`]
    return [
      ...(now.verb === method.verb && now.path === method.path
        ? []
        : [`${method.name} moved from ${method.verb} ${method.path} to ${now.verb} ${now.path}`]),
      ...toolBreaks(method, now),
      ...(now.scope === method.scope
        ? []
        : [`${method.name} needs the scope ${now.scope}, not ${method.scope}`]),
      ...(now.alsoNeeds === undefined || now.alsoNeeds === method.alsoNeeds
        ? []
        : [`${method.name} needs the scope ${now.alsoNeeds} too`]),
      ...callBreaks(method, now),
      ...fieldBreaks(method.name, method.fields, now.fields),
      ...missing(method.answers, now.answers).map(
        (answer) => `${method.name} no longer answers ${answer}`,
      ),
    ]
  })

const commandLineBreaks = (before: DashboardSurfaceCli, after: DashboardSurfaceCli): string[] => [
  ...missing(before.commands, after.commands).map((command) => `the command ${command} is gone`),
  ...before.builtIns.flatMap((builtIn) => {
    const now = after.builtIns.find((candidate) => candidate.command === builtIn.command)
    if (!now) return [`the command ${builtIn.command} is gone`]
    return missing([...builtIn.switches, ...builtIn.values], [...now.switches, ...now.values]).map(
      (flag) => `${builtIn.command} no longer takes ${flag}`,
    )
  }),
  ...missing(
    [...before.globalSwitches, ...before.globalValues],
    [...after.globalSwitches, ...after.globalValues],
  ).map((flag) => `every command lost ${flag}`),
  ...before.exits.flatMap((exit) => {
    const now = after.exits.find((candidate) => candidate.code === exit.code)
    if (!now) return [`exit ${exit.code} is gone`]
    return now.error === exit.error
      ? []
      : [`exit ${exit.code} says ${now.error}, not ${exit.error}`]
  }),
]

const codeBreaks = (
  before: readonly DashboardSurfaceCode[],
  after: readonly DashboardSurfaceCode[],
): string[] =>
  before.flatMap((code) => {
    const now = after.find((candidate) => candidate.code === code.code)
    if (!now) return [`the API no longer answers with the code ${code.code}`]
    return now.type === code.type && now.status === code.status
      ? []
      : [
          `the API answers ${code.code} with ${now.status} ${now.type}, not ${code.status} ${code.type}`,
        ]
  })

export const surfaceBreaks = (before: DashboardSurface, after: DashboardSurface): string[] => [
  ...methodBreaks(before.methods, after.methods),
  ...(before.commandLine && after.commandLine
    ? commandLineBreaks(before.commandLine, after.commandLine)
    : []),
  ...missing(before.sdkCodes, after.sdkCodes).map((code) => `the SDK no longer throws ${code}`),
  ...codeBreaks(before.apiCodes, after.apiCodes),
]

const commandLineAdditions = (
  before: DashboardSurfaceCli,
  after: DashboardSurfaceCli,
): string[] => [
  ...missing(after.commands, before.commands).map((command) => `the command ${command}`),
  ...after.builtIns.flatMap((builtIn) => {
    const then = before.builtIns.find((candidate) => candidate.command === builtIn.command)
    if (!then) return [`the command ${builtIn.command}`]
    return missing(
      [...builtIn.switches, ...builtIn.values],
      [...then.switches, ...then.values],
    ).map((flag) => `${builtIn.command} takes ${flag}`)
  }),
  ...missing(
    [...after.globalSwitches, ...after.globalValues],
    [...before.globalSwitches, ...before.globalValues],
  ).map((flag) => `every command takes ${flag}`),
  ...after.exits
    .filter((exit) => !before.exits.some((candidate) => candidate.code === exit.code))
    .map((exit) => `exit ${exit.code}`),
]

const methodAdditions = (
  before: readonly DashboardSurfaceMethod[],
  after: readonly DashboardSurfaceMethod[],
): string[] =>
  after.flatMap((method) => {
    const then = before.find((candidate) => candidate.name === method.name)
    if (!then) return [`the method ${method.name}`]
    return [
      ...(then.tool === null && method.tool !== null ? [`the tool ${method.tool}`] : []),
      ...newcomers(
        then.fields.map((field) => field.name),
        method.fields.map((field) => field.name).filter(isProperty),
      ).map((field) => `${method.name} takes ${field}`),
      ...newcomers(then.answers, method.answers).map(
        (answer) => `${method.name} answers ${answer}`,
      ),
    ]
  })

export const surfaceAdditions = (
  before: DashboardSurface,
  after: DashboardSurface,
): DashboardSurfaceAdditions => ({
  sdk: [
    ...methodAdditions(before.methods, after.methods),
    ...missing(
      after.apiCodes.map((code) => code.code),
      before.apiCodes.map((code) => code.code),
    ).map((code) => `the API code ${code}`),
    ...missing(after.sdkCodes, before.sdkCodes).map((code) => `the SDK code ${code}`),
  ],
  cli:
    before.commandLine && after.commandLine
      ? commandLineAdditions(before.commandLine, after.commandLine)
      : [],
})
