import { DocsTesterContext } from '@/lib/docs-tester-context'
import type { DocsTesterProviderProps } from '@/types/interfaces/docs'
import type { DocsTesterAuth } from '@/types/types/docs'
import { useState } from 'react'

export function DocsTesterProvider({ children }: DocsTesterProviderProps) {
  const [choice, choose] = useState<DocsTesterAuth | null>(null)
  const [key, setKey] = useState('')

  return (
    <DocsTesterContext.Provider value={{ choice, choose, key, setKey }}>
      {children}
    </DocsTesterContext.Provider>
  )
}
