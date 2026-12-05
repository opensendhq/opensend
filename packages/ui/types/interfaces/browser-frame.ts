import type { ReactNode } from 'react'

export interface BrowserFrameProps {
  address: string
  caption?: string
  children: ReactNode
  className?: string
  bodyClassName?: string
}
