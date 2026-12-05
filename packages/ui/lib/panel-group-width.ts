import { getPanelElement } from 'react-resizable-panels'

export const groupOf = (panelId: string | null) =>
  panelId ? (getPanelElement(panelId)?.parentElement ?? null) : null
