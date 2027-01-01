import type { TablePagination } from '@repo/ui/types/interfaces/hooks'

export interface SiteToolPages<T> {
  shown: T[]
  restart: () => void
  pagination: TablePagination | undefined
}
