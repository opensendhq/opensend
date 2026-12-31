import {
  DASHBOARD_DOCS_GENERATED,
  DASHBOARD_DOCS_HOSTED_SAMPLE_NAME,
  DASHBOARD_DOCS_HOSTED_SAMPLES,
  DASHBOARD_DOCS_INDENT,
  DASHBOARD_DOCS_LOADERS_FILE,
  DASHBOARD_DOCS_METHOD_TYPE_LINE,
  DASHBOARD_DOCS_METHODS_FILE,
  DASHBOARD_DOCS_METHODS_FOLDER,
  DASHBOARD_DOCS_METHODS_NAME,
  DASHBOARD_DOCS_OBJECT_START,
  DASHBOARD_DOCS_SAMPLE_NAME,
  DASHBOARD_DOCS_SAMPLE_TYPE_LINE,
  DASHBOARD_DOCS_SAMPLES_FILE,
  DASHBOARD_DOCS_SAMPLES_FOLDER,
  DASHBOARD_DOCS_STEP,
} from '#api/constants/dashboard-docs'
import { docsKebab } from '#api/lib/dashboard/docs-examples'
import type {
  DashboardDocsMethod,
  DashboardDocsReference,
} from '#api/types/interfaces/dashboard-docs'

const pretty = (value: unknown): string => JSON.stringify(value, null, DASHBOARD_DOCS_INDENT)

const constantOf = (start: string, name: string): string =>
  `${start}_${docsKebab(name).split('.').join('-').split('-').join('_').toUpperCase()}`

const methodsNameOf = (resource: string): string =>
  constantOf(DASHBOARD_DOCS_METHODS_NAME, resource)

const sampleNameOf = (method: string): string => constantOf(DASHBOARD_DOCS_SAMPLE_NAME, method)

const fromOf = (folder: string, resource: string): string =>
  `'@/constants/${folder}/${resource}${DASHBOARD_DOCS_GENERATED}'`

const fileOf = (folder: string, resource: string): string =>
  `${folder}/${resource}${DASHBOARD_DOCS_GENERATED}.ts`

const importsOf = (names: string[], from: string): string =>
  `import {\n${names.map((name) => `${DASHBOARD_DOCS_STEP}${name},\n`).join('')}} from ${from}`

const samplesText = (
  methods: DashboardDocsMethod[],
  start: string = DASHBOARD_DOCS_SAMPLE_NAME,
): string =>
  [
    DASHBOARD_DOCS_SAMPLE_TYPE_LINE,
    ...methods.map(
      ({ name, title, description, verb, path, effect, example }) =>
        `\nexport const ${constantOf(start, name)}: DashboardDocsSample = ${pretty({ name, title, description, verb, path, effect, example })}`,
    ),
    '',
  ].join('\n')

const methodText = (method: DashboardDocsMethod): string => {
  const { call, scope, alsoNeeds, tool, command, sdk, signedIn, namespace, input, output } = method
  const rest = pretty({
    call,
    scope,
    alsoNeeds,
    tool,
    command,
    sdk,
    signedIn,
    namespace,
    input,
    output,
  })
  return `{\n${DASHBOARD_DOCS_STEP}...${sampleNameOf(method.name)},\n${rest.slice(DASHBOARD_DOCS_OBJECT_START.length)}`
}

const methodsText = (resource: string, methods: DashboardDocsMethod[]): string =>
  [
    importsOf(
      methods.map((method) => sampleNameOf(method.name)),
      fromOf(DASHBOARD_DOCS_SAMPLES_FOLDER, resource),
    ),
    DASHBOARD_DOCS_METHOD_TYPE_LINE,
    '',
    `export const ${methodsNameOf(resource)}: DashboardDocsMethod[] = [`,
    ...methods.map(
      (method) =>
        `${DASHBOARD_DOCS_STEP}${methodText(method).replaceAll('\n', `\n${DASHBOARD_DOCS_STEP}`)},`,
    ),
    ']',
    '',
  ].join('\n')

const everyMethodText = (resources: string[]): string =>
  [
    ...resources.map(
      (resource) =>
        `import { ${methodsNameOf(resource)} } from ${fromOf(DASHBOARD_DOCS_METHODS_FOLDER, resource)}`,
    ),
    DASHBOARD_DOCS_METHOD_TYPE_LINE,
    '',
    `export const ${DASHBOARD_DOCS_METHODS_NAME}: Record<string, DashboardDocsMethod[]> = {`,
    ...resources.map(
      (resource) => `${DASHBOARD_DOCS_STEP}'${resource}': ${methodsNameOf(resource)},`,
    ),
    '}',
    '',
  ].join('\n')

const everySampleText = (methods: Record<string, DashboardDocsMethod[]>): string =>
  [
    ...Object.entries(methods).map(([resource, listed]) =>
      importsOf(
        listed.map((method) => sampleNameOf(method.name)),
        fromOf(DASHBOARD_DOCS_SAMPLES_FOLDER, resource),
      ),
    ),
    DASHBOARD_DOCS_SAMPLE_TYPE_LINE,
    '',
    `export const ${DASHBOARD_DOCS_SAMPLE_NAME}S: DashboardDocsSample[] = [`,
    ...Object.values(methods)
      .flat()
      .map((method) => `${DASHBOARD_DOCS_STEP}${sampleNameOf(method.name)},`),
    ']',
    '',
  ].join('\n')

const loadersText = (resources: string[]): string =>
  [
    DASHBOARD_DOCS_METHOD_TYPE_LINE,
    '',
    'export const DOCS_METHOD_LOADERS: Record<string, () => Promise<DashboardDocsMethod[]>> = {',
    ...resources.map(
      (resource) =>
        `${DASHBOARD_DOCS_STEP}'${resource}': () =>\n${DASHBOARD_DOCS_STEP.repeat(DASHBOARD_DOCS_INDENT)}import(${fromOf(DASHBOARD_DOCS_METHODS_FOLDER, resource)}).then((file) => file.${methodsNameOf(resource)}),`,
    ),
    '}',
    '',
  ].join('\n')

export const docsMethodFiles = ({
  methods,
  hosted,
}: DashboardDocsReference): Record<string, string> => {
  const resources = Object.keys(methods)
  return {
    [DASHBOARD_DOCS_METHODS_FILE]: everyMethodText(resources),
    [DASHBOARD_DOCS_SAMPLES_FILE]: everySampleText(methods),
    [DASHBOARD_DOCS_LOADERS_FILE]: loadersText(resources),
    ...Object.fromEntries(
      Object.entries(methods).flatMap(([resource, listed]) => [
        [fileOf(DASHBOARD_DOCS_SAMPLES_FOLDER, resource), samplesText(listed)],
        [fileOf(DASHBOARD_DOCS_METHODS_FOLDER, resource), methodsText(resource, listed)],
      ]),
    ),
    [fileOf(DASHBOARD_DOCS_SAMPLES_FOLDER, DASHBOARD_DOCS_HOSTED_SAMPLES)]: samplesText(
      hosted,
      DASHBOARD_DOCS_HOSTED_SAMPLE_NAME,
    ),
  }
}
