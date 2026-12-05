import { createContext } from 'react'
import type { ChartContextValue } from '#ui/types/types/dither-kit'

const ChartContext = createContext<ChartContextValue | null>(null)

export { ChartContext }
