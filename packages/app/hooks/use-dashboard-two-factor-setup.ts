import { DASHBOARD_SIGN_IN_CODE_LENGTH } from '@/constants/dashboard-sign-in'
import {
  DASHBOARD_TWO_FACTOR_FAILED,
  DASHBOARD_TWO_FACTOR_GONE_REFUSAL,
  DASHBOARD_TWO_FACTOR_ON_REFUSAL,
  DASHBOARD_TWO_FACTOR_QUERY,
  DASHBOARD_TWO_FACTOR_SETUP_STEPS,
  DASHBOARD_TWO_FACTOR_STALE_REFUSAL,
  dashboardTwoFactorProblem,
} from '@/constants/dashboard-two-factor'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import type { DashboardTwoFactorSetupState } from '@/types/interfaces/dashboard-two-factor'
import type { DashboardTwoFactorSetupStep } from '@/types/types/dashboard-two-factor'
import type { DashboardTwoFactorSetup } from '@repo/api/types/interfaces/dashboard-two-factor'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { twoFactorEnable, twoFactorSetup } from '@repo/client/lib/dashboard-two-factor'
import { isOtpComplete } from '@repo/ui/lib/input-otp'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

export function useDashboardTwoFactorSetup(): DashboardTwoFactorSetupState {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [step, setStep] = useState<DashboardTwoFactorSetupStep>(
    DASHBOARD_TWO_FACTOR_SETUP_STEPS.IDLE,
  )
  const [setup, setSetup] = useState<DashboardTwoFactorSetup | null>(null)
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [backupCodes, setBackupCodes] = useState<string[]>([])

  const start = () => {
    setBusy(true)
    setProblem('')
    setCode('')
    setSetup(null)
    setBackupCodes([])
    setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.STARTING)
    void twoFactorSetup()
      .then(({ data, refusal }) => {
        if (data) {
          setSetup(data)
          setAttempt((count) => count + 1)
          setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.SCAN)
          return
        }
        if (refusal === DASHBOARD_TWO_FACTOR_STALE_REFUSAL) {
          setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.STALE)
          return
        }
        setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.IDLE)
        setProblem(dashboardTwoFactorProblem(refusal))
        if (refusal === DASHBOARD_TWO_FACTOR_ON_REFUSAL) {
          void queryClient.invalidateQueries({ queryKey: DASHBOARD_TWO_FACTOR_QUERY })
        }
      })
      .catch(() => {
        setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.IDLE)
        setProblem(DASHBOARD_TWO_FACTOR_FAILED())
      })
      .finally(() => setBusy(false))
  }

  const confirm = (typed: string = code) => {
    if (busy || !isOtpComplete(typed, DASHBOARD_SIGN_IN_CODE_LENGTH)) return
    setBusy(true)
    setProblem('')
    void twoFactorEnable(typed)
      .then(({ data, refusal }) => {
        if (data) {
          setBackupCodes(data.backupCodes)
          setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.CODES)
          void queryClient.invalidateQueries({ queryKey: DASHBOARD_TWO_FACTOR_QUERY })
          return
        }
        setCode('')
        setAttempt((count) => count + 1)
        setProblem(dashboardTwoFactorProblem(refusal))
        if (refusal === DASHBOARD_TWO_FACTOR_GONE_REFUSAL) {
          setSetup(null)
          setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.IDLE)
        }
      })
      .catch(() => setProblem(DASHBOARD_TWO_FACTOR_FAILED()))
      .finally(() => setBusy(false))
  }

  return {
    step,
    setup,
    code,
    problem,
    busy,
    attempt,
    backupCodes,
    setCode: (value) => {
      setCode(value)
      setProblem('')
    },
    start,
    confirm,
    signInAgain: () => {
      void dashboardAuth.signOut().finally(() => {
        queryClient.clear()
        void navigate(dashboardSignInPath(`${pathname}${search}`), { replace: true })
      })
    },
    reset: () => {
      setStep(DASHBOARD_TWO_FACTOR_SETUP_STEPS.IDLE)
      setSetup(null)
      setCode('')
      setProblem('')
      setBackupCodes([])
    },
  }
}
