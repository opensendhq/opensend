import type { FILE_SORTS } from '@/data/constants/Files'

export type FileSort = (typeof FILE_SORTS)[keyof typeof FILE_SORTS]