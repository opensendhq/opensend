import { DASHBOARD_FAILED_TITLE } from '@/constants/dashboard-live'
import {
  DASHBOARD_EMAIL_QUEUED_TITLE,
  DASHBOARD_EMAIL_UNSENT_DESCRIPTION,
  DASHBOARD_EMAIL_UNSENT_TITLE,
} from '@/constants/dashboard-mail-copy'
import type { DashboardApiEmail } from '@/types/types/dashboard-api'
import { DASHBOARD_EMAIL_STATUSES } from '@repo/api/constants/dashboard-sets'
import { shownMessage } from '@repo/client/lib/shown-error'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'

export const dashboardFailureText = (error: unknown): string =>
  shownMessage(error, () => m['errors.dashboard.failed']())

export const dashboardFailed =
  (title: string = DASHBOARD_FAILED_TITLE()) =>
  (error: unknown): void => {
    toast.error(title, { description: dashboardFailureText(error) })
  }

export const emailQueued = (
  email: Pick<DashboardApiEmail, 'status'>,
  description: string,
): void => {
  if (email.status === DASHBOARD_EMAIL_STATUSES.FAILED) {
    toast.error(DASHBOARD_EMAIL_UNSENT_TITLE(), {
      description: DASHBOARD_EMAIL_UNSENT_DESCRIPTION(),
    })
    return
  }
  toast.success(DASHBOARD_EMAIL_QUEUED_TITLE(), { description })
}
