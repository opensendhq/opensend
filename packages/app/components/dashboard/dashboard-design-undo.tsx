import {
  DASHBOARD_EDITOR_REDO_HOTKEY,
  DASHBOARD_EDITOR_UNDO_HOTKEY,
} from '@/constants/dashboard-automation-editor'
import type { DashboardDesignUndoProps } from '@/types/interfaces/dashboard-design'
import { UndoRedoButtons } from '@repo/ui/components/undo-redo-buttons'
import { useHotkeys } from 'react-hotkeys-hook'

export function DashboardDesignUndo({ design }: DashboardDesignUndoProps) {
  useHotkeys(DASHBOARD_EDITOR_UNDO_HOTKEY, () => design.undo(), { preventDefault: true }, [design])
  useHotkeys(DASHBOARD_EDITOR_REDO_HOTKEY, () => design.redo(), { preventDefault: true }, [design])

  return (
    <UndoRedoButtons
      canUndo={design.canUndo}
      canRedo={design.canRedo}
      undoStep={null}
      redoStep={null}
      onUndo={design.undo}
      onRedo={design.redo}
    />
  )
}
