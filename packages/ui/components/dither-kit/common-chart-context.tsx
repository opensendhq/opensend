import { createContext } from 'react'
import type { CommonChart } from '#ui/types/types/dither-kit'

export const CommonChartContext = createContext<CommonChart | null>(null)
