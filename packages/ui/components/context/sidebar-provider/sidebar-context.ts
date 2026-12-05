import type { SidebarContextValue } from '#ui/types/types/context'
import * as React from 'react'

export const SidebarContext = React.createContext<SidebarContextValue | null>(null)
