import {
  DESIGN_SYSTEM_API_CLASS,
  DESIGN_SYSTEM_API_FALLBACK_TITLE,
  DESIGN_SYSTEM_API_KEY,
  DESIGN_SYSTEM_API_KEY_ENV,
  DESIGN_SYSTEM_API_LANGUAGE_LIST,
  DESIGN_SYSTEM_API_LANGUAGES,
  DESIGN_SYSTEM_API_PLAIN_WORD,
  DESIGN_SYSTEM_API_PRINTED_LANGUAGES,
  DESIGN_SYSTEM_API_RESOURCES,
  DESIGN_SYSTEM_API_SDK_LANGUAGES,
  DESIGN_SYSTEM_API_SETUPS,
  DESIGN_SYSTEM_API_PACKAGE,
  DESIGN_SYSTEM_API_SLUG,
  DESIGN_SYSTEM_API_TOOL_LANGUAGES,
  DESIGN_SYSTEM_API_UPPER,
  DESIGN_SYSTEM_API_URL_ENV,
  designSystemApiJson,
} from '@/constants/design-system-api'
import type {
  DesignSystemApiExamples,
  DesignSystemApiLanguage,
  DesignSystemApiParams,
  DesignSystemApiValue,
} from '@/types/types/design-system-api'
import type {
  DesignSystemApiOperation,
  DesignSystemApiResource,
} from '@/types/interfaces/design-system-api'
import type { ApiReferenceSection } from '@repo/ui/types/interfaces/api-reference'
import { HTTP_METHODS } from '@repo/ui/constants/http-methods'

const snake = (value: string) =>
  value.replace(DESIGN_SYSTEM_API_UPPER, (letter) => `_${letter.toLowerCase()}`)

const kebab = (value: string) =>
  value.replace(DESIGN_SYSTEM_API_UPPER, (letter) => `-${letter.toLowerCase()}`)

const wrap = (value: string, mark: string) => `${mark}${value}${mark}`

const isGroup = (value: DesignSystemApiValue): value is DesignSystemApiParams =>
  typeof value === 'object' && !Array.isArray(value)

const literal = (
  value: DesignSystemApiValue,
  mark: string,
  list: (items: string[]) => string,
): string => {
  if (Array.isArray(value)) return list(value.map((item) => wrap(item, mark)))
  if (typeof value === 'string') return wrap(value, mark)
  if (isGroup(value)) {
    const fields = Object.entries(value).map(
      ([key, item]) => `${key}: ${literal(item, mark, list)}`,
    )
    return `{ ${fields.join(', ')} }`
  }
  return String(value)
}

const brackets = (items: string[]) => `[${items.join(', ')}]`

const pairs = (operation: DesignSystemApiOperation) => Object.entries(operation.params ?? {})

const input = (operation: DesignSystemApiOperation) =>
  operation.target ? { id: operation.target, ...operation.params } : (operation.params ?? {})

const reads = (operation: DesignSystemApiOperation) => operation.method === HTTP_METHODS.GET

const printedOf = (
  examples: DesignSystemApiExamples,
  language: DesignSystemApiLanguage,
  resource: DesignSystemApiResource,
  operation: DesignSystemApiOperation,
): string =>
  examples[`${operation.namespace ?? resource.namespace}.${operation.call}`]?.[language] ?? ''

const offeredIn = (
  language: DesignSystemApiLanguage,
  operation: DesignSystemApiOperation,
  printed: string,
) => {
  if (DESIGN_SYSTEM_API_TOOL_LANGUAGES.includes(language)) return operation.tool !== null
  if (DESIGN_SYSTEM_API_PRINTED_LANGUAGES.includes(language)) {
    return operation.sdk !== false && printed !== ''
  }
  if (DESIGN_SYSTEM_API_SDK_LANGUAGES.includes(language)) return operation.sdk !== false
  return true
}

const agents = (resource: DesignSystemApiResource, operation: DesignSystemApiOperation) =>
  designSystemApiJson({
    name: operation.tool ?? `${snake(resource.namespace)}_${snake(operation.call)}`,
    arguments: input(operation),
  })

const cli = (resource: DesignSystemApiResource, operation: DesignSystemApiOperation) => {
  const flags = pairs(operation).map(([key, value]) => {
    if (isGroup(value)) return `  --${kebab(key)} '${JSON.stringify(value)}'`
    if (typeof value === 'boolean') return value ? `  --${kebab(key)}` : `  --${kebab(key)}=false`
    const text = Array.isArray(value) ? value.join(',') : String(value)
    return `  --${kebab(key)} ${DESIGN_SYSTEM_API_PLAIN_WORD.test(text) ? text : wrap(text, '"')}`
  })
  const head = [DESIGN_SYSTEM_API_SLUG, kebab(resource.namespace), kebab(operation.call)]
  if (operation.target) head.push(operation.target)
  return [head.join(' '), ...flags].join(' \\\n')
}

const curl = (_resource: DesignSystemApiResource, operation: DesignSystemApiOperation) => {
  const query =
    reads(operation) && operation.params
      ? `?${pairs(operation)
          .map(([key, value]) => `${key}=${isGroup(value) ? JSON.stringify(value) : String(value)}`)
          .join('&')}`
      : ''
  const verb = reads(operation) ? 'curl' : `curl -X ${operation.method}`
  const lines = [
    `${verb} "$${DESIGN_SYSTEM_API_URL_ENV}/${operation.path}${query}"`,
    `  -H "Authorization: Bearer $${DESIGN_SYSTEM_API_KEY_ENV}"`,
  ]
  if (!reads(operation) && operation.params) {
    lines.push('  -H "Content-Type: application/json"')
    lines.push(`  -d '${designSystemApiJson(operation.params).replaceAll('\n', '\n  ')}'`)
  }
  return lines.join(' \\\n')
}

const node = (resource: DesignSystemApiResource, operation: DesignSystemApiOperation) => {
  const fields = pairs(operation).map(
    ([key, value]) => `  ${key}: ${literal(value, "'", brackets)},`,
  )
  const args = [
    ...(operation.target ? [wrap(operation.target, "'")] : []),
    ...(fields.length ? [`{\n${fields.join('\n')}\n}`] : []),
  ].join(', ')
  return [
    `import { ${DESIGN_SYSTEM_API_CLASS} } from '${DESIGN_SYSTEM_API_PACKAGE}'`,
    '',
    `const ${DESIGN_SYSTEM_API_SLUG} = new ${DESIGN_SYSTEM_API_CLASS}('${DESIGN_SYSTEM_API_KEY}')`,
    '',
    `await ${DESIGN_SYSTEM_API_SLUG}.${resource.namespace}.${operation.call}(${args})`,
  ].join('\n')
}

const renderers: Partial<
  Record<
    DesignSystemApiLanguage,
    (resource: DesignSystemApiResource, operation: DesignSystemApiOperation) => string
  >
> = {
  [DESIGN_SYSTEM_API_LANGUAGES.AGENTS]: agents,
  [DESIGN_SYSTEM_API_LANGUAGES.CLI]: cli,
  [DESIGN_SYSTEM_API_LANGUAGES.CURL]: curl,
  [DESIGN_SYSTEM_API_LANGUAGES.NODE]: node,
}

export const designSystemApiResource = (screen: string): DesignSystemApiResource => {
  const resource = DESIGN_SYSTEM_API_RESOURCES.find((candidate) => candidate.id === screen)
  const first = DESIGN_SYSTEM_API_RESOURCES[0]
  if (resource) return resource
  return first
    ? { ...first, title: DESIGN_SYSTEM_API_FALLBACK_TITLE() }
    : { id: screen, title: DESIGN_SYSTEM_API_FALLBACK_TITLE(), namespace: screen, operations: [] }
}

export const designSystemApiSections = (
  resource: DesignSystemApiResource,
  language: DesignSystemApiLanguage,
  examples: DesignSystemApiExamples = {},
): ApiReferenceSection[] => {
  const entry = DESIGN_SYSTEM_API_LANGUAGE_LIST().find((candidate) => candidate.value === language)
  const setup = DESIGN_SYSTEM_API_SETUPS()[language]
  const asked = language === DESIGN_SYSTEM_API_LANGUAGES.AGENTS
  const offered = resource.operations.filter((operation) =>
    offeredIn(language, operation, printedOf(examples, language, resource, operation)),
  )

  return [
    {
      id: 'setup',
      title: setup.title,
      note: setup.note,
      caption: setup.caption,
      code: setup.code,
      language: setup.highlight,
    },
    ...offered.map((operation) => ({
      id: operation.id,
      title: operation.title,
      note: asked ? `Ask: "${operation.ask}"` : undefined,
      caption: `${operation.method} /${operation.path}`,
      code:
        renderers[language]?.(
          { ...resource, namespace: operation.namespace ?? resource.namespace },
          operation,
        ) ?? printedOf(examples, language, resource, operation),
      language: entry?.highlight,
    })),
  ]
}
