import { createContext } from 'react'
import type { SeriesContextValue } from '#ui/types/types/dither-kit'

export const SeriesContext = createContext<SeriesContextValue | null>(null)
