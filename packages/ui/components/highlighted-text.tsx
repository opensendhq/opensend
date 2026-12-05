import type { HighlightedTextProps } from '#ui/types/interfaces/ui'
import { textMatchRanges } from '@repo/api/text-match'
import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'

const highlightVariants = cva('bg-primary/10', {
  variants: {
    tight: {
      true: 'text-foreground rounded-[3px]',
      false: 'ring-0.5 inline-flex items-center justify-center rounded px-1',
    },
  },
  defaultVariants: { tight: false },
})

export function HighlightedText({ text, highlight, tight }: HighlightedTextProps) {
  if (!text) return text
  const terms = typeof highlight === 'string' ? [highlight] : highlight
  const ranges = textMatchRanges(text, terms)
  if (ranges.length === 0) return text

  const pieces: ReactNode[] = []
  let cursor = 0
  for (const [start, end] of ranges) {
    if (start > cursor) pieces.push(text.slice(cursor, start))
    pieces.push(
      <span key={start} className={highlightVariants({ tight })}>
        {text.slice(start, end)}
      </span>,
    )
    cursor = end
  }
  if (cursor < text.length) pieces.push(text.slice(cursor))
  return pieces
}
