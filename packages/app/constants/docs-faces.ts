import {
  DOCS_CLIENT,
  DOCS_FACE_ORDER,
  DOCS_FACES,
  DOCS_ID_FIELD,
  DOCS_OPTIONAL_MARK,
  DOCS_SDK_INPUT,
} from '@/constants/docs'
import type { DocsFaceOption } from '@/types/interfaces/docs'
import type { DocsFace } from '@/types/types/docs'
import { Code, Package, Terminal } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_EFFECTS } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import type {
  DashboardDocsMethod,
  DashboardDocsMethodSummary,
  DashboardDocsResource,
} from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { CODE_SAMPLE_LANGUAGES, CODE_SAMPLE_OPTIONS } from '@repo/ui/constants/code-samples'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'

export const DOCS_FACE_OPTIONS: Record<DocsFace, DocsFaceOption> = {
  [DOCS_FACES.REST]: { label: () => m['docs.faces.rest'](), icon: Code },
  [DOCS_FACES.SDK]: { label: () => m['docs.faces.sdk'](), icon: Package },
  [DOCS_FACES.CLI]: { label: () => m['docs.faces.cli'](), icon: Terminal },
  [DOCS_FACES.MCP]: { label: () => m['docs.faces.mcp'](), icon: BRAND_ICONS.MCP },
}

export const DOCS_EFFECT_LABELS: Record<string, () => string> = {
  [DASHBOARD_EFFECTS.READ]: () => m['docs.method.effectRead'](),
  [DASHBOARD_EFFECTS.WRITE]: () => m['docs.method.effectWrite'](),
  [DASHBOARD_EFFECTS.SEND]: () => m['docs.method.effectSend'](),
  [DASHBOARD_EFFECTS.DESTROY]: () => m['docs.method.effectDestroy'](),
}

export const DOCS_EFFECT_BADGES: Record<string, BadgeProps['variant']> = {
  [DASHBOARD_EFFECTS.READ]: 'outlineMuted',
  [DASHBOARD_EFFECTS.WRITE]: 'outline',
  [DASHBOARD_EFFECTS.SEND]: 'outlineWarn',
  [DASHBOARD_EFFECTS.DESTROY]: 'outlineBad',
}

export const DOCS_FACE_MARKS: Record<DocsFace, string | null> = {
  [DOCS_FACES.REST]: null,
  [DOCS_FACES.SDK]: CODE_SAMPLE_OPTIONS[CODE_SAMPLE_LANGUAGES.TYPESCRIPT].mark,
  [DOCS_FACES.CLI]: CODE_SAMPLE_OPTIONS[CODE_SAMPLE_LANGUAGES.CLI].mark,
  [DOCS_FACES.MCP]: CODE_SAMPLE_OPTIONS[CODE_SAMPLE_LANGUAGES.MCP].mark,
}

export const DOCS_FACE_COPY_LABELS: Record<DocsFace, () => string> = {
  [DOCS_FACES.REST]: () => m['docs.method.copyPath'](),
  [DOCS_FACES.SDK]: () => m['docs.method.copyCall'](),
  [DOCS_FACES.CLI]: () => m['docs.method.copyCommand'](),
  [DOCS_FACES.MCP]: () => m['docs.method.copyTool'](),
}

export const DOCS_FACE_LIST_TITLES: Record<DocsFace, () => string> = {
  [DOCS_FACES.REST]: () => m['docs.resource.methods'](),
  [DOCS_FACES.SDK]: () => m['docs.resource.methods'](),
  [DOCS_FACES.CLI]: () => m['docs.resource.commands'](),
  [DOCS_FACES.MCP]: () => m['docs.resource.tools'](),
}

export const docsMethodTitle = (face: DocsFace, method: string): string => {
  if (face === DOCS_FACES.SDK) return m['docs.method.sdkTitle']({ method })
  if (face === DOCS_FACES.CLI) return m['docs.method.cliTitle']({ method })
  if (face === DOCS_FACES.MCP) return m['docs.method.mcpTitle']({ method })
  return method
}

export const docsResourceTitle = (face: DocsFace, resource: string): string => {
  if (face === DOCS_FACES.SDK) return m['docs.resource.sdkTitle']({ resource })
  if (face === DOCS_FACES.CLI) return m['docs.resource.cliTitle']({ resource })
  if (face === DOCS_FACES.MCP) return m['docs.resource.mcpTitle']({ resource })
  return m['docs.resource.title']({ resource })
}

export const docsResourceLine = (
  face: DocsFace,
  { title, summary }: DashboardDocsResource,
): string => {
  if (face === DOCS_FACES.SDK) return m['docs.meta.sdkResource']({ resource: title, summary })
  if (face === DOCS_FACES.CLI) return m['docs.meta.cliResource']({ resource: title, summary })
  if (face === DOCS_FACES.MCP) return m['docs.meta.mcpResource']({ resource: title, summary })
  return m['docs.meta.restResource']({ resource: title, summary })
}

export const docsFaceResourcePath = (face: DocsFace, resource: string): string => {
  if (face === DOCS_FACES.SDK) return fillPath(APP_PATHS.DOCS_SDK_RESOURCE, { resource })
  if (face === DOCS_FACES.CLI) return fillPath(APP_PATHS.DOCS_CLI_RESOURCE, { resource })
  if (face === DOCS_FACES.MCP) return fillPath(APP_PATHS.DOCS_MCP_RESOURCE, { resource })
  return fillPath(APP_PATHS.DOCS_API_RESOURCE, { resource })
}

export const docsFaceMethodPath = (face: DocsFace, resource: string, method: string): string => {
  if (face === DOCS_FACES.SDK) return fillPath(APP_PATHS.DOCS_SDK_METHOD, { resource, method })
  if (face === DOCS_FACES.CLI) return fillPath(APP_PATHS.DOCS_CLI_METHOD, { resource, method })
  if (face === DOCS_FACES.MCP) return fillPath(APP_PATHS.DOCS_MCP_METHOD, { resource, method })
  return fillPath(APP_PATHS.DOCS_API_METHOD, { resource, method })
}

export const docsFaceMethods = <Method extends DashboardDocsMethodSummary>(
  face: DocsFace,
  methods: Method[],
): Method[] =>
  face === DOCS_FACES.MCP || face === DOCS_FACES.CLI
    ? methods.filter((method) => method.tool !== null)
    : face === DOCS_FACES.SDK
      ? methods.filter((method) => method.sdk)
      : methods

export const docsOtherFaces = (face: DocsFace, methods: DashboardDocsMethodSummary[]): DocsFace[] =>
  DOCS_FACE_ORDER.filter((entry) => entry !== face && docsFaceMethods(entry, methods).length > 0)

export const docsSdkArguments = (method: DashboardDocsMethod): string[] => {
  const top = method.input.filter((field) => field.depth === 0)
  const first = top.some((field) => field.path === DOCS_ID_FIELD && field.required)
  const rest = top.filter((field) => !(first && field.path === DOCS_ID_FIELD))
  const needed = rest.some((field) => field.required)
  return [
    ...(first ? [DOCS_ID_FIELD] : []),
    ...(rest.length > 0 ? [`${DOCS_SDK_INPUT}${needed ? '' : DOCS_OPTIONAL_MARK}`] : []),
  ]
}

export const docsSdkTakesId = (method: DashboardDocsMethod): boolean =>
  docsSdkArguments(method).includes(DOCS_ID_FIELD)

export const docsSdkName = (method: DashboardDocsMethodSummary): string =>
  `${DOCS_CLIENT}.${method.name}`

export const docsSdkCall = (method: DashboardDocsMethod): string =>
  `${docsSdkName(method)}(${docsSdkArguments(method).join(', ')})`

export const docsFaceName = (face: DocsFace, method: DashboardDocsMethod): string => {
  if (face === DOCS_FACES.SDK) return docsSdkCall(method)
  if (face === DOCS_FACES.CLI) return method.command ?? ''
  if (face === DOCS_FACES.MCP) return method.tool ?? ''
  return method.path
}

export const docsFaceLine = (face: DocsFace, method: DashboardDocsMethod): string =>
  face === DOCS_FACES.REST ? `${method.verb} ${method.path}` : docsFaceName(face, method)

export const docsMethodLine = (face: DocsFace, method: DashboardDocsMethod): string =>
  m['docs.meta.method']({ call: docsFaceLine(face, method), description: method.description })
