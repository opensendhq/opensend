import type { THREAD_SORTS } from '@/data/constants/Threads'

export type ThreadSort = (typeof THREAD_SORTS)[keyof typeof THREAD_SORTS]