import { ADMIN_OPTIONS_QUERY, ADMIN_SESSION_QUERY, ADMIN_SIGN_IN_STEPS } from '@/constants/admin'
import { useAdminSession } from '@/hooks/use-admin-session'
import { adminReachText } from '@/lib/admin-out-of-reach'
import { adminSignInOptionsOf } from '@/lib/admin-session'
import { adminAddressOf, adminCodeAsked, adminCodeEntered } from '@/lib/admin-sign-in'
import type { AdminSignInState } from '@/types/interfaces/admin'
import type { AdminSignInStep } from '@/types/types/admin'
import {
  DASHBOARD_SIGN_IN_RESEND_SECONDS,
  DASHBOARD_SIGN_IN_SECOND_MS,
} from '@repo/app/constants/dashboard-sign-in'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_SIGN_IN_OFF } from '@repo/api/constants/admin'
import { OTP_CODE_LENGTH } from '@repo/ui/constants/ui'
import { isOtpComplete } from '@repo/ui/lib/input-otp'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

export function useAdminSignIn(): AdminSignInState {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = useAdminSession()
  const options = useQuery({ queryKey: ADMIN_OPTIONS_QUERY, queryFn: adminSignInOptionsOf })
  const [step, setStep] = useState<AdminSignInStep>(ADMIN_SIGN_IN_STEPS.EMAIL)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const [fault, setFault] = useState('')
  const [busy, setBusy] = useState(false)
  const [localCode, setLocalCode] = useState('')
  const [prefilled, setPrefilled] = useState(false)
  const [waitSeconds, setWaitSeconds] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const signedIn = Boolean(session.data?.admin)

  useEffect(() => {
    if (signedIn) void navigate(ADMIN_APP_PATHS.HOME, { replace: true })
  }, [signedIn, navigate])

  useEffect(() => {
    if (waitSeconds <= 0) return
    const timer = window.setTimeout(
      () => setWaitSeconds((seconds) => seconds - 1),
      DASHBOARD_SIGN_IN_SECOND_MS,
    )
    return () => window.clearTimeout(timer)
  }, [waitSeconds])

  const failed = (error: unknown) => setFault(adminReachText(error))

  const askForCode = () => {
    if (busy) return
    setBusy(true)
    setProblem('')
    setFault('')
    void adminCodeAsked(email, options.data?.devCodes === true)
      .then((asked) => {
        if (asked.problem !== null) {
          setProblem(asked.problem)
          return
        }
        setLocalCode(asked.localCode ?? '')
        setPrefilled(asked.localCode !== null)
        setCode(asked.localCode ?? '')
        setAttempt((count) => count + 1)
        setWaitSeconds(DASHBOARD_SIGN_IN_RESEND_SECONDS)
        setStep(ADMIN_SIGN_IN_STEPS.CODE)
      })
      .catch(failed)
      .finally(() => setBusy(false))
  }

  const confirmCode = (typed: string = code) => {
    if (busy || !isOtpComplete(typed, OTP_CODE_LENGTH)) return
    setBusy(true)
    setProblem('')
    setFault('')
    void adminCodeEntered(email, typed)
      .then((entered) => {
        if (entered.admin) {
          queryClient.setQueryData(ADMIN_SESSION_QUERY, { admin: entered.admin })
          return
        }
        setProblem(entered.problem ?? '')
        setCode('')
        setPrefilled(false)
        setAttempt((count) => count + 1)
      })
      .catch(failed)
      .finally(() => setBusy(false))
  }

  const startAgain = () => {
    setStep(ADMIN_SIGN_IN_STEPS.EMAIL)
    setCode('')
    setProblem('')
    setFault('')
    setLocalCode('')
    setPrefilled(false)
  }

  const unreachable = session.isError && !session.data
    ? adminReachText(session.error)
    : options.isError && !options.data
      ? adminReachText(options.error)
      : ''

  return {
    checking: session.isPending || options.isPending || signedIn,
    unreachable,
    options: options.data ?? ADMIN_SIGN_IN_OFF,
    step,
    email,
    address: adminAddressOf(email),
    code,
    problem,
    fault,
    busy,
    localCode,
    prefilled,
    waitSeconds,
    attempt,
    setEmail,
    setCode,
    askForCode,
    confirmCode,
    startAgain,
    retry: () => Promise.all([session.refetch(), options.refetch()]),
  }
}
