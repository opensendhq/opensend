import { DASHBOARD_STUDIO_UNSAVED_REASON } from '@/constants/dashboard-studio'
import type {
  DashboardAutosaveState,
  DashboardSavedFirst,
} from '@/types/interfaces/dashboard-studio'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function useDashboardSavedFirst<T>(editor: DashboardAutosaveState<T>): DashboardSavedFirst {
  const [working, setWorking] = useState(false)

  const saved = async (title: string): Promise<boolean> => {
    const kept = await editor.flush()
    if (!kept) toast.error(title, { description: DASHBOARD_STUDIO_UNSAVED_REASON() })
    return kept
  }

  return {
    working,
    saved,
    held: async (title: string) => {
      if (!(await saved(title))) throw new Error(DASHBOARD_STUDIO_UNSAVED_REASON())
    },
    after: async (title: string, act: () => Promise<unknown>) => {
      if (working) return
      setWorking(true)
      try {
        if (await saved(title)) await act()
      } catch {
        return
      } finally {
        setWorking(false)
      }
    },
  }
}
