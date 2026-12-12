import {
  DASHBOARD_PASSWORD_RESET_BAD_EMAIL,
  DASHBOARD_PASSWORD_RESET_FAILED,
  DASHBOARD_PASSWORD_RESET_GONE_REFUSAL,
  DASHBOARD_PASSWORD_RESET_REFUSALS,
  DASHBOARD_PASSWORD_RESET_STAGES,
  DASHBOARD_PASSWORD_RESET_WEAK,
} from '@/constants/dashboard-password-reset'
import type { DashboardPasswordResetState } from '@/types/interfaces/dashboard-password-reset'
import type { DashboardPasswordResetStage } from '@/types/types/dashboard-password-reset'
import { MAX_PASSWORD_LENGTH, PASSWORD_RULES } from '@repo/api/constants/auth'
import { DASHBOARD_RESET_TOKEN_PARAM } from '@repo/api/constants/dashboard-host'
import {
  resetAsked,
  resetCompleted,
  resetRead,
} from '@repo/client/lib/dashboard-password-reset'
import { EMAIL } from '@repo/ui/constants/lib'
import { skipToken, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'

export function useDashboardPasswordReset(): DashboardPasswordResetState {
  const [params] = useSearchParams()
  const token = params.get(DASHBOARD_RESET_TOKEN_PARAM) ?? ''
  const [moved, setMoved] = useState<DashboardPasswordResetStage | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const read = useQuery({
    queryKey: ['dashboard', 'password-reset', token],
    queryFn: token ? () => resetRead(token) : skipToken,
    retry: false,
    refetchOnWindowFocus: false,
  })
  const linked = read.data?.email ?? ''
  const opened = linked ? DASHBOARD_PASSWORD_RESET_STAGES.CHOOSE : DASHBOARD_PASSWORD_RESET_STAGES.GONE
  const stage = moved ?? (token ? opened : DASHBOARD_PASSWORD_RESET_STAGES.ASK)

  const refusedWith = (refusal: string) => {
    if (refusal === DASHBOARD_PASSWORD_RESET_GONE_REFUSAL) {
      setMoved(DASHBOARD_PASSWORD_RESET_STAGES.GONE)
      return
    }
    setProblem(DASHBOARD_PASSWORD_RESET_REFUSALS[refusal]?.() ?? DASHBOARD_PASSWORD_RESET_FAILED())
  }

  const sent = (work: Promise<string>, next: DashboardPasswordResetStage) => {
    setBusy(true)
    setProblem('')
    void work
      .then((refusal) => {
        if (refusal) refusedWith(refusal)
        else setMoved(next)
      })
      .catch(() => setProblem(DASHBOARD_PASSWORD_RESET_FAILED()))
      .finally(() => setBusy(false))
  }

  return {
    stage,
    loading: Boolean(token) && read.isPending && moved === null,
    email: stage === DASHBOARD_PASSWORD_RESET_STAGES.CHOOSE ? linked : email,
    password,
    problem,
    busy,
    setEmail: (next) => {
      setEmail(next)
      setProblem('')
    },
    setPassword: (next) => {
      setPassword(next)
      setProblem('')
    },
    ask: () => {
      if (busy) return
      const address = email.trim().toLowerCase()
      if (!EMAIL.test(address)) {
        setProblem(DASHBOARD_PASSWORD_RESET_BAD_EMAIL())
        return
      }
      sent(resetAsked({ email: address }), DASHBOARD_PASSWORD_RESET_STAGES.ASKED)
    },
    choose: () => {
      if (busy) return
      const weak =
        password.length > MAX_PASSWORD_LENGTH ||
        PASSWORD_RULES.some((rule) => !rule.satisfiedBy(password))
      if (weak) {
        setProblem(DASHBOARD_PASSWORD_RESET_WEAK())
        return
      }
      sent(resetCompleted({ token, password }), DASHBOARD_PASSWORD_RESET_STAGES.DONE)
    },
  }
}
