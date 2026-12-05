import type { ListOptions } from '@/ts/core/ListOptions'
import type { FileDirection } from '@/ts/files/FileDirection'
import type { FileKind } from '@/ts/files/FileKind'
import type { FileSort } from '@/ts/files/FileSort'

export type FileListOptions = ListOptions & {
    q?: string
    kind?: FileKind
    direction?: FileDirection
    address?: string
    since?: Date | string
    until?: Date | string
    sort?: FileSort
}