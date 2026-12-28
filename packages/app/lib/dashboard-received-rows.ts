import type {
  DashboardApiInboundFile,
  DashboardApiInboundSummary,
} from '@/types/types/dashboard-api'
import type { DashboardReceivedFile, DashboardReceivedRow } from '@/types/interfaces/dashboard'
import { DASHBOARD_RECEIVED_FILE_UNNAMED } from '@/constants/dashboard-mail-copy'
import { dashboardAgo } from '@/lib/dashboard-format'
import { senderNamed } from '@repo/api/mail-address'
import { formatBytes } from '@repo/ui/lib/files'

export const receivedRowOf = (email: DashboardApiInboundSummary): DashboardReceivedRow => ({
  id: email.id,
  from: senderNamed(email.from, email.fromName),
  to: email.to,
  subject: email.subject,
  received: dashboardAgo(email.createdAt),
})

export const receivedFileOf = (file: DashboardApiInboundFile): DashboardReceivedFile => ({
  id: file.id,
  name: file.filename || DASHBOARD_RECEIVED_FILE_UNNAMED(),
  type: file.mimeType,
  size: formatBytes(file.size),
  state: file.state,
  reason: file.reason,
})
