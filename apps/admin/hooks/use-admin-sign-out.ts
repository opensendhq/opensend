import { ADMIN_SESSION_QUERY, ADMIN_SIGNED_OUT_STATE } from '@/constants/admin'
import { adminSignedOut } from '@/lib/admin-sign-in'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

export function useAdminSignOut(): () => void {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return () => {
    void adminSignedOut()
      .catch(() => false)
      .then((done) => {
        if (!done) {
          toast.error(m['admin.signOut.failedTitle'](), {
            description: m['admin.signOut.failedDescription'](),
          })
          return
        }
        queryClient.setQueryData(ADMIN_SESSION_QUERY, ADMIN_SIGNED_OUT_STATE)
        void navigate(ADMIN_APP_PATHS.SIGN_IN, { replace: true })
      })
  }
}
