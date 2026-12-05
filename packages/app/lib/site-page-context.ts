import type { HomepageSitePage } from '@/types/interfaces/homepage'
import { createContext } from 'react'

export const SitePageContext = createContext<HomepageSitePage | null>(null)
