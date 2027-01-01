import { DocsServiceRow } from '@/components/docs/docs-service-row'
import { DocsTable } from '@/components/docs/docs-table'
import { DocsText } from '@/components/docs/docs-text'
import { DocsView } from '@/components/docs/docs-view'
import { DocsWalkthrough } from '@/components/docs/docs-walkthrough'
import {
  DOCS_BLOCK_KINDS,
  DOCS_LANGUAGE_LABELS,
  DOCS_LIST_CLASS,
  DOCS_PARAGRAPH_CLASS,
  DOCS_STACK_CLASS,
} from '@/constants/docs'
import { docsKeyed } from '@/lib/docs-blocks'
import { docsNamesServices } from '@/lib/docs-service'
import type { DocsBlocksProps } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CodeSamples } from '@repo/ui/components/code-samples'
import { CopyButton } from '@repo/ui/components/copy-button'
import { Notice } from '@repo/ui/components/notice'
import { PixelTally } from '@repo/ui/components/pixel-tally'
import { cn } from '@repo/ui/lib/utils'
import type { ReactNode } from 'react'

const drawn = (block: DocsBlock, links?: Record<string, string>): ReactNode => {
  if (block.kind === DOCS_BLOCK_KINDS.TEXT) {
    return (
      <p className={DOCS_PARAGRAPH_CLASS}>
        <DocsText text={block.text} links={links} />
      </p>
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.LIST) {
    return (
      <ul className={cn(DOCS_LIST_CLASS, 'list-disc')}>
        {docsKeyed(block.items, (item) => item).map(({ key, item }) => (
          <li key={key}>
            <DocsText text={item} links={links} />
          </li>
        ))}
      </ul>
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.STEPS) {
    return (
      <ol className={cn(DOCS_LIST_CLASS, 'list-decimal')}>
        {docsKeyed(block.items, (item) => item).map(({ key, item }) => (
          <li key={key}>
            <DocsText text={item} links={links} />
          </li>
        ))}
      </ol>
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.CODE) {
    return (
      <CodeFigure
        code={block.code}
        language={block.language}
        caption={block.caption ?? DOCS_LANGUAGE_LABELS[block.language]?.()}
        fold={block.fold}
        actions={<CopyButton value={block.code} label={m['docs.blocks.copy']()} />}
      />
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.SAMPLES) return <CodeSamples samples={block.samples} />
  if (block.kind === DOCS_BLOCK_KINDS.NOTE) {
    return (
      <Notice still>
        <p className="min-w-0 text-sm leading-6">
          <DocsText text={block.text} links={links} />
        </p>
      </Notice>
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.TABLE) {
    return <DocsTable block={block} links={links} />
  }
  if (block.kind === DOCS_BLOCK_KINDS.TALLY) {
    return (
      <PixelTally
        caption={block.caption}
        unit={block.unit}
        groups={block.groups}
        total={block.total}
        lines={block.lines}
        code={block.code}
        rowLabel={
          docsNamesServices(block.groups.flatMap((group) => group.rows.map((row) => row.label)))
            ? (label) => <DocsServiceRow name={label}>{label}</DocsServiceRow>
            : undefined
        }
      />
    )
  }
  if (block.kind === DOCS_BLOCK_KINDS.WALKTHROUGH) {
    return <DocsWalkthrough block={block} links={links} />
  }
  return <DocsView view={block.view} />
}

export function DocsBlocks({ blocks, links }: DocsBlocksProps) {
  return (
    <div className={DOCS_STACK_CLASS}>
      {docsKeyed(blocks, (block) => JSON.stringify(block)).map(({ key, item }) => (
        <div key={key} className="min-w-0">
          {drawn(item, links)}
        </div>
      ))}
    </div>
  )
}
