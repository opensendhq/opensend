import type { SelectContextValue } from '#ui/types/interfaces/select'
import { createContext } from 'react'

export const SelectContext = createContext<SelectContextValue | null>(null)
