import type { OtpContextValue } from '#ui/types/types/ui'
import * as React from 'react'

export const OtpContext = React.createContext<OtpContextValue | null>(null)
