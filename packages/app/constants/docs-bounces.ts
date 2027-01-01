import { DOCS_TEXT, docsCode, docsList, docsTable, docsText } from '@/constants/docs'
import { dashboardDay } from '@/lib/dashboard-format'
import type { BounceSource } from '@/types/interfaces/bounce-codes'
import type { DocsPage } from '@/types/interfaces/docs'
import type { DocsBounceHead, DocsBounceParts } from '@/types/interfaces/docs-bounces'

export const DOCS_BOUNCES_READ_ON: string = '2027-01-01'

export const DOCS_BOUNCE_SOURCE_TAG: string = 'source'

const tagAt = (index: number): string => `${DOCS_BOUNCE_SOURCE_TAG}${index + 1}`

export const docsBounceSourceLinks = (sources: BounceSource[]): Record<string, string> =>
  Object.fromEntries(sources.map((source, index) => [tagAt(index), source.to]))

export const docsBounceSourceList = (sources: BounceSource[]) =>
  docsList(
    ...sources.map(
      ({ name, by }, index) => `<${tagAt(index)}>${name}</${tagAt(index)}>, ${by}`,
    ),
  )

export const docsBounceGuide = (head: DocsBounceHead, parts: DocsBounceParts): DocsPage => ({
  ...head,
  links: { ...parts.links, ...docsBounceSourceLinks(parts.sources) },
  sections: [
    {
      id: 'means',
      title: 'What it means',
      blocks: [docsCode(DOCS_TEXT, parts.message), ...parts.means],
    },
    { id: 'cause', title: 'Which cause is yours', blocks: parts.cause },
    ...parts.fixes,
    { id: 'again', title: 'Does it help to send it again?', blocks: [docsText(parts.again)] },
    {
      id: 'alike',
      title: 'Codes that look alike',
      blocks: [
        docsTable(`Codes that look like ${head.label}`, ['Code', 'What it means'], parts.alike),
        docsText(parts.decoder),
      ],
    },
    {
      id: 'sources',
      title: 'Where this comes from',
      blocks: [
        docsText(
          `What this page says about ${head.label} was read on ${dashboardDay(DOCS_BOUNCES_READ_ON)} in the pages below. A mail server can change its words at any time.`,
        ),
        docsBounceSourceList(parts.sources),
      ],
    },
  ],
})
