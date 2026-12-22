import type { DocsTallyBlock } from '@/types/interfaces/docs'

export const docsTallyText = (tally: DocsTallyBlock): string[] => [
  tally.caption,
  tally.unit,
  ...tally.groups.flatMap((group) => [
    ...(group.label ? [group.label] : []),
    ...group.rows.flatMap((row) => [row.label, row.value]),
  ]),
]
