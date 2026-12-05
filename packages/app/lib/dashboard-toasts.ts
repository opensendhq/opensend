import { DASHBOARD_FAILED_TITLE } from '@/constants/dashboard-live'
import { shownMessage } from '@repo/client/lib/shown-error'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'

export const dashboardFailureText = (error: unknown): string =>
  shownMessage(error, () => m['errors.dashboard.failed']())

export const dashboardFailed =
  (title: string = DASHBOARD_FAILED_TITLE) =>
  (error: unknown): void => {
    toast.error(title, { description: dashboardFailureText(error) })
  }
