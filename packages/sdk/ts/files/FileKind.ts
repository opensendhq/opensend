import type { FILE_KINDS } from '@/data/constants/Files'

export type FileKind = (typeof FILE_KINDS)[keyof typeof FILE_KINDS]