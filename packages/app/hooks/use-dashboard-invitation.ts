import {
  DASHBOARD_INVITATION_FAILED,
  DASHBOARD_INVITATION_GONE_REFUSALS,
  DASHBOARD_INVITATION_REFUSALS,
  DASHBOARD_INVITATION_WEAK,
} from '@/constants/dashboard-sign-in'
import { dashboardAuth, invitationAccepted, invitationRead } from '@repo/client/lib/dashboard-auth'
import { DASHBOARD_INVITATION_TOKEN_PARAM } from '@repo/api/constants/dashboard-auth'
import type { DashboardInvitationState } from '@/types/interfaces/dashboard-sign-in'
import { MAX_PASSWORD_LENGTH, PASSWORD_RULES } from '@repo/api/constants/auth'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { DASHBOARD_HOME_PATH } from '@/constants/dashboard-gate'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { useState } from 'react'

export function useDashboardInvitation(): DashboardInvitationState {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const token = params.get(DASHBOARD_INVITATION_TOKEN_PARAM) ?? ''
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const read = useQuery({
    queryKey: ['dashboard', 'invitation', token],
    queryFn: () => invitationRead(token),
    retry: false,
    refetchOnWindowFocus: false,
  })
  const details = read.data?.details ?? null

  const join = () => {
    if (busy || !details) return
    const weak =
      password.length > MAX_PASSWORD_LENGTH ||
      PASSWORD_RULES.some((rule) => !rule.satisfiedBy(password))
    if (weak) {
      setProblem(DASHBOARD_INVITATION_WEAK())
      return
    }
    setBusy(true)
    setProblem('')
    void invitationAccepted({ token, password, name: name.trim() || undefined })
      .then(async (refusal) => {
        if (refusal) {
          setProblem(DASHBOARD_INVITATION_REFUSALS[refusal]?.() ?? DASHBOARD_INVITATION_FAILED())
          if (DASHBOARD_INVITATION_GONE_REFUSALS.includes(refusal)) void read.refetch()
          return
        }
        const { error } = await dashboardAuth.signIn.email({ email: details.email, password })
        chooseWorkspace(null)
        queryClient.clear()
        void navigate(error ? APP_PATHS.DASHBOARD_SIGN_IN : DASHBOARD_HOME_PATH, {
          replace: true,
        })
      })
      .catch(() => setProblem(DASHBOARD_INVITATION_FAILED()))
      .finally(() => setBusy(false))
  }

  return {
    loading: read.isPending,
    unreachable: read.isError,
    details,
    refusal: read.data?.refusal ?? '',
    name,
    password,
    problem,
    busy,
    setName,
    setPassword: (value) => {
      setPassword(value)
      setProblem('')
    },
    join,
  }
}
