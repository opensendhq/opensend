import { useDashboardDesignEditor } from '@/hooks/use-dashboard-design-editor'
import type { DashboardDesignEditorState } from '@/types/interfaces/dashboard-design'
import type {
  DashboardAutosaveState,
  DashboardDesignedDraft,
} from '@/types/interfaces/dashboard-studio'

export function useDashboardStudioDesign<T extends DashboardDesignedDraft>(
  editor: DashboardAutosaveState<T>,
): DashboardDesignEditorState {
  return useDashboardDesignEditor({
    design: editor.draft?.design ?? null,
    read: () => editor.read()?.design ?? null,
    write: (next) => {
      const current = editor.read()
      if (current) editor.change({ ...current, design: next })
    },
  })
}
