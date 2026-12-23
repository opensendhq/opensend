import { SHELL_PANEL_PRESENCE_MS } from '#ui/constants/shell'
import { usePresence } from '#ui/hooks/use-presence'
import { useRetained } from '#ui/hooks/use-retained'
import type { ShellPanelInput } from '#ui/types/interfaces/shell'
import { useState } from 'react'

export function useShellPanel({ panel, open, wide }: ShellPanelInput) {
  const { present } = usePresence(open, SHELL_PANEL_PRESENCE_MS)
  const shown = useRetained(open ? panel : null)
  const shownWide = useRetained(open ? wide : null)
  const [turn, setTurn] = useState(0)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setTurn(turn + 1)
  }

  return { present, shown, shownWide: shownWide ?? false, turn }
}
