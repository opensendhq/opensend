import type { DashboardEventData, DashboardEventSchema } from '@/types/types/dashboard-events'

export interface DashboardEventItem {
  id: string
  name: string
  fields: string
  received: number
  lastReceived: string
}

export interface DashboardEventReceiptItem {
  id: string
  email: string
  started: number
  resumed: number
  exited: number
  when: string
}

export interface DashboardEventSchemaReading {
  schema: DashboardEventSchema | null
  problem: string | null
}

export interface DashboardEventDataReading {
  data: DashboardEventData | undefined
  problem: string | null
}

export interface DashboardEventSendDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  names: string[]
  preset: string
}

export interface DashboardEventDetailProps {
  event: DashboardEventItem | null
  onClose: () => void
  onSend: (name: string) => void
}
