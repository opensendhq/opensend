import type { RowMenuTriggerRegister } from '#ui/types/types/ui'
import type { MenuPoint } from '#ui/types/interfaces/ui'
import { createContext } from 'react'

export const RowMenuContext = createContext<RowMenuTriggerRegister | null>(null)

export const MenuPointContext = createContext<MenuPoint | null>(null)
