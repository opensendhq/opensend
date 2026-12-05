import type { FlowAddEdgeScopeValue } from '#ui/types/interfaces/flow'
import { createContext } from 'react'

export const FlowAddEdgeScope = createContext<FlowAddEdgeScopeValue | null>(null)
