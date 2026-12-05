import type { FILE_DIRECTIONS } from '@/data/constants/Files'

export type FileDirection = (typeof FILE_DIRECTIONS)[keyof typeof FILE_DIRECTIONS]