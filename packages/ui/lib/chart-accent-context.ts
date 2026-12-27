import { APP_MARK_COLOR } from '@repo/api/constants/app-logo'
import { createContext } from 'react'

export const ChartAccentContext = createContext<string | null>(APP_MARK_COLOR)
