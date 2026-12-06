import {
  DASHBOARD_SURFACE_FILE,
  DASHBOARD_SURFACE_FOLDER,
} from '#api/constants/dashboard-sdk'
import { valuesOf } from '#api/constants/sets'
import type {
  DashboardSurface,
  DashboardSurfaceField,
  DashboardSurfaceMethod,
} from '#api/types/interfaces/dashboard-surfaces'
import {
  CLI_BUILT_IN_SPECS,
  CLI_GLOBAL_SWITCHES,
  CLI_GLOBAL_VALUES,
  CLI_VERSION,
} from '@open-send/cli/constants/cli'
import { CLI_EXIT_LINES } from '@open-send/cli/constants/cli-copy'
import { commandMethods, commandOf } from '@open-send/cli/names'
import { OPENSEND_ERROR_CODES, OPENSEND_VERSION } from '@open-send/opensend/constants/client'
import { OPENSEND_INPUTS } from '@open-send/opensend/constants/inputs.generated'
import { OPENSEND_METHODS } from '@open-send/opensend/constants/methods.generated'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const surfaceFolder = (): string => join(import.meta.dir, DASHBOARD_SURFACE_FOLDER)

export const dashboardSurface = (): DashboardSurface => ({
  sdk: OPENSEND_VERSION,
  cli: CLI_VERSION,
  methods: OPENSEND_METHODS.map((method) => ({
    name: method.name,
    verb: method.verb,
    path: method.path,
    tool: method.tool,
    fields: (OPENSEND_INPUTS[method.name] ?? []).map((field) => ({
      name: field.name,
      kind: field.kind,
      required: field.required,
    })),
  })),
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
})

export const publishedSurface = (): DashboardSurface | null => {
  const path = join(surfaceFolder(), DASHBOARD_SURFACE_FILE)
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as DashboardSurface) : null
}

const missing = (before: readonly string[], after: readonly string[]): string[] =>
  before.filter((entry) => !after.includes(entry))

const fieldBreaks = (
  method: string,
  before: readonly DashboardSurfaceField[],
  after: readonly DashboardSurfaceField[],
): string[] => [
  ...before.flatMap((field) => {
    const now = after.find((candidate) => candidate.name === field.name)
    if (!now) return [`${method} no longer takes ${field.name}`]
    return [
      ...(now.kind === field.kind ? [] : [`${method} reads ${field.name} as ${now.kind}, not ${field.kind}`]),
      ...(now.required && !field.required ? [`${method} needs ${field.name} now`] : []),
    ]
  }),
  ...after
    .filter((field) => field.required && !before.some((candidate) => candidate.name === field.name))
    .map((field) => `${method} needs the new field ${field.name}`),
]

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
      ...(now.tool === method.tool ? [] : [`${method.name} is the tool ${now.tool}, not ${method.tool}`]),
      ...fieldBreaks(method.name, method.fields, now.fields),
    ]
  })

export const surfaceBreaks = (before: DashboardSurface, after: DashboardSurface): string[] => [
  ...methodBreaks(before.methods, after.methods),
  ...missing(before.commandLine.commands, after.commandLine.commands).map(
    (command) => `the command ${command} is gone`,
  ),
  ...before.commandLine.builtIns.flatMap((builtIn) => {
    const now = after.commandLine.builtIns.find((candidate) => candidate.command === builtIn.command)
    if (!now) return [`the command ${builtIn.command} is gone`]
    return missing([...builtIn.switches, ...builtIn.values], [...now.switches, ...now.values]).map(
      (flag) => `${builtIn.command} no longer takes ${flag}`,
    )
  }),
  ...missing(
    [...before.commandLine.globalSwitches, ...before.commandLine.globalValues],
    [...after.commandLine.globalSwitches, ...after.commandLine.globalValues],
  ).map((flag) => `every command lost ${flag}`),
  ...before.commandLine.exits.flatMap((exit) => {
    const now = after.commandLine.exits.find((candidate) => candidate.code === exit.code)
    if (!now) return [`exit ${exit.code} is gone`]
    return now.error === exit.error ? [] : [`exit ${exit.code} says ${now.error}, not ${exit.error}`]
  }),
  ...missing(before.sdkCodes, after.sdkCodes).map((code) => `the SDK no longer throws ${code}`),
]

export const surfaceAdditions = (before: DashboardSurface, after: DashboardSurface): string[] => [
  ...missing(
    after.methods.map((method) => method.name),
    before.methods.map((method) => method.name),
  ).map((name) => `the method ${name}`),
  ...after.methods.flatMap((method) => {
    const then = before.methods.find((candidate) => candidate.name === method.name)
    if (!then) return []
    return missing(
      method.fields.map((field) => field.name),
      then.fields.map((field) => field.name),
    ).map((field) => `${method.name} takes ${field}`)
  }),
  ...missing(after.commandLine.commands, before.commandLine.commands).map(
    (command) => `the command ${command}`,
  ),
  ...missing(after.sdkCodes, before.sdkCodes).map((code) => `the SDK code ${code}`),
]
