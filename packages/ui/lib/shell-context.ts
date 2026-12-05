import { INERT_SHELL } from '#ui/constants/shell'
import type { ShellContextValue } from '#ui/types/interfaces/shell'
import { createContext } from 'react'

export const ShellContext = createContext<ShellContextValue>(INERT_SHELL)
