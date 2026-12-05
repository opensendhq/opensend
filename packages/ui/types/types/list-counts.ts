import type { QueryKey } from '@tanstack/react-query'

export type ListCountKey = QueryKey | string

export type ListCountShelf = Record<string, number>

export type ListCountBook = Record<string, ListCountShelf>
