import type { DocsTesterAccess } from '@/types/interfaces/docs'
import { createContext } from 'react'

export const DocsTesterContext = createContext<DocsTesterAccess | null>(null)
