import type { UiSettings } from '#ui/types/interfaces/context'
import { createContext } from 'react'

export const UiSettingsContext = createContext<UiSettings | undefined>(undefined)
