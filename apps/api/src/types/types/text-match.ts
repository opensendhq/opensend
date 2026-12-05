import type { TEXT_MATCH_MODES } from '#api/constants/text-match'

export type TextMatchMode = (typeof TEXT_MATCH_MODES)[keyof typeof TEXT_MATCH_MODES]

export type TextHaystacks = readonly (string | null | undefined)[]
