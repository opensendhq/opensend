import type { DraftInput } from '@/ts/drafts/DraftInput'

export type DraftCreate = DraftInput & {
    forwardOf?: string
}