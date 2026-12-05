import { DOCS_TESTER_ACCESS_MISSING } from '@/constants/docs'
import { DocsTesterContext } from '@/lib/docs-tester-context'
import type { DocsTesterAccess } from '@/types/interfaces/docs'
import { useContext } from 'react'

export function useDocsTesterAccess(): DocsTesterAccess {
  const access = useContext(DocsTesterContext)
  if (!access) throw new Error(DOCS_TESTER_ACCESS_MISSING)
  return access
}
