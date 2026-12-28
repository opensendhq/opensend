import {
  DOCS_BLOCK_KINDS,
  DOCS_FACES,
  DOCS_FENCE,
  DOCS_INSIDE,
  DOCS_JSON,
  DOCS_MARKDOWN_GAP,
  DOCS_TABLE_BAR,
  DOCS_TABLE_BREAK,
  DOCS_TABLE_RULE,
  DOCS_TAGGED,
  docsFaceSamples,
} from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import {
  DOCS_FACE_LIST_TITLES,
  DOCS_FACE_OPTIONS,
  docsFaceLine,
  docsFaceMethodPath,
  docsFaceResourcePath,
  docsOtherFaces,
  docsSdkTakesId,
} from '@/constants/docs-faces'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { DOCS_GUIDE_GROUPS } from '@/constants/docs-guide-heads'
import { DOCS_LINKS, docsPagePath, docsResourcePath } from '@/constants/docs-nav'
import { DOCS_SCENE_LABELS } from '@/constants/docs-scenes'
import { docsFieldSections, docsMethodSummary, docsReturnsNote } from '@/lib/docs'
import { docsScopesOf } from '@/lib/docs-scopes'
import { docsViewTable } from '@/lib/docs-views'
import type {
  DocsPage,
  DocsSection,
  DocsTallyBlock,
  DocsWalkthroughBlock,
} from '@/types/interfaces/docs'
import type { DocsBlock, DocsFace, DocsView } from '@/types/types/docs'
import type {
  DashboardDocsField,
  DashboardDocsMethod,
  DashboardDocsResource,
} from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_SAMPLE_OPTIONS } from '@repo/ui/constants/code-samples'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'

const joined = (parts: string[]): string =>
  parts.filter((part) => part !== '').join(DOCS_MARKDOWN_GAP)

export const docsLinked = (
  text: string,
  origin: string,
  links: Record<string, string> = DOCS_LINKS,
): string =>
  text.replace(DOCS_TAGGED, (_whole: string, tag: string, inner: string) => {
    const path = links[tag]
    if (!path) return inner
    return `[${inner}](${path.startsWith(DOCS_INSIDE) ? origin : ''}${path})`
  })

const linked = (text: string, origin: string): string => docsLinked(text, origin)

export const fenced = (language: string, code: string): string =>
  `${DOCS_FENCE}${language}\n${code}\n${DOCS_FENCE}`

const cell = (value: string): string =>
  value.replaceAll(DOCS_TABLE_BAR, `\\${DOCS_TABLE_BAR}`).replaceAll('\n', DOCS_TABLE_BREAK)

const row = (cells: string[]): string =>
  `${DOCS_TABLE_BAR} ${cells.map(cell).join(` ${DOCS_TABLE_BAR} `)} ${DOCS_TABLE_BAR}`

const table = (
  head: string[],
  rows: string[][],
  origin: string,
  links: Record<string, string> = DOCS_LINKS,
): string =>
  [
    row(head),
    row(head.map(() => DOCS_TABLE_RULE)),
    ...rows.map((cells) => row(cells.map((value) => docsLinked(value, origin, links)))),
  ].join('\n')

const samples = (list: CodeSample[]): string =>
  joined(
    list.map((sample) => {
      const option = CODE_SAMPLE_OPTIONS[sample.language]
      return `${option.label}:\n\n${fenced(option.highlight, sample.code)}`
    }),
  )

const linkedFirst = (rows: string[][], links: string[], origin: string): string[][] =>
  rows.map((cells, index) =>
    cells.map((value, column) => {
      const link = links[index]
      return column === 0 && link ? `[\`${value}\`](${origin}${link})` : value
    }),
  )

const view = (name: DocsView, origin: string): string => {
  if (name === DOCS_VIEWS.RESOURCES) {
    return DOCS_RESOURCES
      .map(
        (resource) =>
          `- [${resource.title}](${origin}${docsResourcePath(resource.id)}): ${resource.summary}`,
      )
      .join('\n')
  }
  if (name === DOCS_VIEWS.EVENTS) {
    return joined(
      DOCS_INDEX.events.map(
        (event) =>
          `\`${event.type}\`: ${event.description}\n\n${fenced(DOCS_JSON, event.payload)}`,
      ),
    )
  }
  const guides = DOCS_GUIDE_GROUPS.find((group) => group.id === name)
  if (guides) {
    return guides.heads
      .map(
        (head) =>
          `- [${head.label}](${origin}${docsPagePath(head.slug)}): ${docsLinked(head.lede, origin)}`,
      )
      .join('\n')
  }
  const { head, rows, links } = docsViewTable(name)
  return table(head, links ? linkedFirst(rows, links, origin) : rows, origin)
}

const tally = (item: DocsTallyBlock, origin: string): string =>
  joined([
    `${item.caption}:`,
    ...item.groups.flatMap((group) => [
      group.label ? `${group.label}:` : '',
      table(
        item.head,
        group.rows.map((entry) => [
          item.code ? `\`${entry.label}\`` : entry.label,
          entry.value,
        ]),
        origin,
      ),
    ]),
  ])

const walkthrough = (
  item: DocsWalkthroughBlock,
  origin: string,
  links: Record<string, string>,
): string =>
  item.steps
    .map(
      (step, index) =>
        `${index + 1}. ${step.title}: ${docsLinked(step.text, origin, links)}\n   ${m['docs.walkthrough.picture']({ label: DOCS_SCENE_LABELS[step.scene]() })}`,
    )
    .join('\n')

const block = (
  item: DocsBlock,
  origin: string,
  links: Record<string, string> = DOCS_LINKS,
): string => {
  if (item.kind === DOCS_BLOCK_KINDS.TEXT) return docsLinked(item.text, origin, links)
  if (item.kind === DOCS_BLOCK_KINDS.LIST) {
    return item.items.map((entry) => `- ${docsLinked(entry, origin, links)}`).join('\n')
  }
  if (item.kind === DOCS_BLOCK_KINDS.STEPS) {
    return item.items
      .map((entry, index) => `${index + 1}. ${docsLinked(entry, origin, links)}`)
      .join('\n')
  }
  if (item.kind === DOCS_BLOCK_KINDS.CODE) {
    return joined([item.caption ? `${item.caption}:` : '', fenced(item.language, item.code)])
  }
  if (item.kind === DOCS_BLOCK_KINDS.SAMPLES) return samples(item.samples)
  if (item.kind === DOCS_BLOCK_KINDS.NOTE) return `> ${docsLinked(item.text, origin, links)}`
  if (item.kind === DOCS_BLOCK_KINDS.TABLE) return table(item.head, item.rows, origin, links)
  if (item.kind === DOCS_BLOCK_KINDS.TALLY) return tally(item, origin)
  if (item.kind === DOCS_BLOCK_KINDS.WALKTHROUGH) return walkthrough(item, origin, links)
  return view(item.view, origin)
}

export const docsSectionsMarkdown = (
  sections: DocsSection[],
  origin: string,
  links: Record<string, string> = DOCS_LINKS,
): string =>
  joined(
    sections.flatMap((section) => [
      `## ${section.title}`,
      ...section.blocks.map((item) => block(item, origin, links)),
    ]),
  )

const field = (item: DashboardDocsField, input: boolean, origin: string): string => {
  const marks = [
    item.type,
    ...(input && item.required ? [m['docs.fields.required']().toLowerCase()] : []),
    ...(!input && !item.required ? [m['docs.fields.optional']().toLowerCase()] : []),
  ]
  const choices = item.values
    ? ` ${m['docs.fields.values']()}: ${item.values.map((value) => `\`${value}\``).join(', ')}.`
    : ''
  return `- \`${item.path}\` (${marks.join(', ')}): ${linked(item.description, origin)}${
    item.note ? ` ${linked(item.note, origin)}` : ''
  }${choices}`
}

const fields = (list: DashboardDocsField[], input: boolean, origin: string): string =>
  list.map((item) => field(item, input, origin)).join('\n')

export const docsPageMarkdown = (page: DocsPage, origin: string): string =>
  joined([
    `# ${page.title}`,
    linked(page.lede, origin),
    docsSectionsMarkdown(page.sections, origin, { ...DOCS_LINKS, ...page.links }),
  ])

const sameResource = (resource: DashboardDocsResource, origin: string, face: DocsFace): string => {
  const faces = docsOtherFaces(face, resource.methods)
  if (faces.length === 0) return ''
  const links = faces.map(
    (entry) =>
      `[${DOCS_FACE_OPTIONS[entry].label()}](${origin}${docsFaceResourcePath(entry, resource.id)})`,
  )
  return `${m['docs.resource.same']()}: ${links.join(', ')}`
}

const sameMethod = (
  method: DashboardDocsMethod,
  resource: string,
  origin: string,
  face: DocsFace,
): string => {
  const faces = docsOtherFaces(face, [method])
  if (faces.length === 0) return ''
  const items = faces.map(
    (entry) =>
      `- ${DOCS_FACE_OPTIONS[entry].label()}: [\`${docsFaceLine(entry, method)}\`](${origin}${docsFaceMethodPath(entry, resource, method.call)})`,
  )
  return joined([`${m['docs.method.same']()}:`, items.join('\n')])
}

export const docsResourceMarkdown = (
  resource: DashboardDocsResource,
  methods: DashboardDocsMethod[],
  origin: string,
  face: DocsFace = DOCS_FACES.REST,
): string =>
  joined([
    `# ${resource.title}`,
    resource.summary,
    sameResource(resource, origin, face),
    `## ${DOCS_FACE_LIST_TITLES[face]()}`,
    methods
      .map(
        (method) =>
          `- [${method.title}](${origin}${docsFaceMethodPath(face, resource.id, method.call)}): \`${docsFaceLine(face, method)}\`. ${docsMethodSummary(method)}`,
      )
      .join('\n'),
  ])

const signedInNote = (method: DashboardDocsMethod, face: DocsFace): string => {
  if (!method.signedIn) return ''
  return face === DOCS_FACES.REST
    ? m['docs.method.signedInBody']()
    : m['docs.method.signedInCall']()
}

export const docsMethodMarkdown = (
  method: DashboardDocsMethod,
  resource: string,
  origin: string,
  face: DocsFace = DOCS_FACES.REST,
): string =>
  joined([
    `# ${method.title}`,
    `\`${docsFaceLine(face, method)}\``,
    sameMethod(method, resource, origin, face),
    linked(method.description, origin),
    `${m['docs.method.scope']()}: ${docsScopesOf(method)
      .map((scope) => `\`${scope}\``)
      .join(', ')}`,
    signedInNote(method, face),
    ...docsFieldSections(face, method).flatMap((section) => [
      `## ${section.title()}`,
      face === DOCS_FACES.SDK && docsSdkTakesId(method) ? m['docs.method.sdkId']() : '',
      fields(section.fields, true, origin),
    ]),
    `## ${m['docs.method.returns']()}`,
    linked(docsReturnsNote(face) ?? '', origin),
    fields(method.output, false, origin),
    `## ${m['docs.method.example']()}`,
    samples(docsFaceSamples(face, method)),
    `${face === DOCS_FACES.MCP ? m['docs.method.toolCaption']() : m['docs.method.answer']()}:`,
    fenced(DOCS_JSON, method.example.response),
  ])
