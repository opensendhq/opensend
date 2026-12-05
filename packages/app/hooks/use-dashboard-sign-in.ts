import {
  DASHBOARD_SIGN_IN_BAD_CODE,
  DASHBOARD_SIGN_IN_BAD_EMAIL,
  DASHBOARD_SIGN_IN_BAD_PASSWORD,
  DASHBOARD_SIGN_IN_BOT_SLOW,
  DASHBOARD_SIGN_IN_BOT_WAIT_MS,
  DASHBOARD_SIGN_IN_CODE_LENGTH,
  DASHBOARD_SIGN_IN_ERROR_PARAM,
  DASHBOARD_SIGN_IN_ERRORS,
  DASHBOARD_SIGN_IN_FAILED,
  DASHBOARD_SIGN_IN_HOME,
  DASHBOARD_SIGN_IN_INTERNAL,
  DASHBOARD_SIGN_IN_NEXT_PARAM,
  DASHBOARD_SIGN_IN_NO_PASSWORD,
  DASHBOARD_SIGN_IN_NOT_SENT,
  DASHBOARD_SIGN_IN_PROVIDERS,
  DASHBOARD_SIGN_IN_RESEND_SECONDS,
  DASHBOARD_SIGN_IN_SECOND_MS,
  DASHBOARD_SIGN_IN_STEPS,
  DASHBOARD_SIGN_IN_TOO_MANY,
  DASHBOARD_SIGN_IN_TOO_MANY_STATUS,
} from '@/constants/dashboard-sign-in'
import type { DashboardSignInState } from '@/types/interfaces/dashboard-sign-in'
import type { DashboardSignInStep } from '@/types/types/dashboard-sign-in'
import { DASHBOARD_AUTH_PROVIDER_IDS } from '@repo/api/constants/dashboard-sets'
import type { DashboardAuthProviderId } from '@repo/api/types/types/dashboard-sets'
import {
  botCheckHeaders,
  dashboardAuth,
  localSignInCode,
  rememberSignedInHint,
  signInOptions,
} from '@repo/client/lib/dashboard-auth'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { EMAIL } from '@repo/ui/constants/lib'
import { isOtpComplete } from '@repo/ui/lib/input-otp'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

export const dashboardNextOf = (params: URLSearchParams): string => {
  const next = params.get(DASHBOARD_SIGN_IN_NEXT_PARAM) ?? ''
  return DASHBOARD_SIGN_IN_INTERNAL.test(next) ? next : DASHBOARD_SIGN_IN_HOME
}

export function useDashboardSignIn(): DashboardSignInState {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const returned = params.get(DASHBOARD_SIGN_IN_ERROR_PARAM)
  const [step, setStep] = useState<DashboardSignInStep>(DASHBOARD_SIGN_IN_STEPS.EMAIL)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [problem, setProblem] = useState('')
  const [fault, setFault] = useState(
    returned ? (DASHBOARD_SIGN_IN_ERRORS[returned] ?? DASHBOARD_SIGN_IN_FAILED) : '',
  )
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [localCode, setLocalCode] = useState('')
  const [prefilled, setPrefilled] = useState(false)
  const [waitSeconds, setWaitSeconds] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [botRound, setBotRound] = useState(0)
  const botToken = useRef('')
  const botWait = useRef<number | null>(null)
  const options = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions })
  const session = dashboardAuth.useSession()
  const next = dashboardNextOf(params)
  const signedIn = Boolean(session.data)

  useEffect(() => {
    if (!signedIn) return
    rememberSignedInHint()
    void navigate(next, { replace: true })
  }, [signedIn, navigate, next])

  useEffect(() => {
    if (waitSeconds <= 0) return
    const timer = window.setTimeout(
      () => setWaitSeconds((seconds) => seconds - 1),
      DASHBOARD_SIGN_IN_SECOND_MS,
    )
    return () => window.clearTimeout(timer)
  }, [waitSeconds])

  const address = email.trim().toLowerCase()
  const botCheck = options.data?.botCheck ?? null

  const sendCode = (token: string) => {
    setBusy(true)
    setProblem('')
    void dashboardAuth.emailOtp
      .sendVerificationOtp(
        { email: address, type: 'sign-in' },
        { headers: botCheckHeaders(token) },
      )
      .then(async ({ error }) => {
        if (error) {
          setProblem(
            error.status === DASHBOARD_SIGN_IN_TOO_MANY_STATUS
              ? DASHBOARD_SIGN_IN_TOO_MANY
              : error.message || DASHBOARD_SIGN_IN_NOT_SENT,
          )
          return
        }
        const shown = options.data?.devCodes ? await localSignInCode(address) : null
        setBusy(false)
        setLocalCode(shown ?? '')
        setPrefilled(shown !== null)
        setCode(shown ?? '')
        setAttempt((count) => count + 1)
        setWaitSeconds(DASHBOARD_SIGN_IN_RESEND_SECONDS)
        setStep(DASHBOARD_SIGN_IN_STEPS.CODE)
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_NOT_SENT))
      .finally(() => {
        setBusy(false)
        botToken.current = ''
        setBotRound((round) => round + 1)
      })
  }

  const askForCode = () => {
    if (busy) return
    if (!EMAIL.test(address)) {
      setProblem(DASHBOARD_SIGN_IN_BAD_EMAIL)
      return
    }
    setBusy(true)
    setProblem('')
    void Promise.resolve(options.data ?? options.refetch().then((loaded) => loaded.data)).then(
      (known) => {
        if (!known?.botCheck || botToken.current) {
          sendCode(botToken.current)
          return
        }
        botWait.current = window.setTimeout(() => {
          botWait.current = null
          setBusy(false)
          setProblem(DASHBOARD_SIGN_IN_BOT_SLOW)
        }, DASHBOARD_SIGN_IN_BOT_WAIT_MS)
      },
    )
  }

  const receiveBotToken = (token: string) => {
    botToken.current = token
    if (!token || botWait.current === null) return
    window.clearTimeout(botWait.current)
    botWait.current = null
    sendCode(token)
  }

  useEffect(
    () => () => {
      if (botWait.current !== null) window.clearTimeout(botWait.current)
    },
    [],
  )

  const signInWithPassword = () => {
    if (busy) return
    if (!EMAIL.test(address)) {
      setProblem(DASHBOARD_SIGN_IN_BAD_EMAIL)
      return
    }
    if (password === '') {
      setProblem(DASHBOARD_SIGN_IN_NO_PASSWORD)
      return
    }
    setBusy(true)
    setProblem('')
    void dashboardAuth.signIn
      .email({ email: address, password })
      .then(({ error }) => {
        if (error) {
          setProblem(
            error.status === DASHBOARD_SIGN_IN_TOO_MANY_STATUS
              ? DASHBOARD_SIGN_IN_TOO_MANY
              : DASHBOARD_SIGN_IN_BAD_PASSWORD,
          )
          return
        }
        setPassword('')
        chooseWorkspace(null)
        queryClient.clear()
        void navigate(next, { replace: true })
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_FAILED))
      .finally(() => setBusy(false))
  }

  const confirmCode = (typed: string = code) => {
    if (busy || !isOtpComplete(typed, DASHBOARD_SIGN_IN_CODE_LENGTH)) return
    setBusy(true)
    setProblem('')
    void dashboardAuth.signIn
      .emailOtp({ email: address, otp: typed })
      .then(({ error }) => {
        if (error) {
          setProblem(
            error.status === DASHBOARD_SIGN_IN_TOO_MANY_STATUS
              ? DASHBOARD_SIGN_IN_TOO_MANY
              : DASHBOARD_SIGN_IN_BAD_CODE,
          )
          setCode('')
          setPrefilled(false)
          setAttempt((count) => count + 1)
          return
        }
        chooseWorkspace(null)
        queryClient.clear()
        void navigate(next, { replace: true })
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_FAILED))
      .finally(() => setBusy(false))
  }

  const continueWith = (provider: DashboardAuthProviderId) => {
    if (busy || !options.data || provider === DASHBOARD_AUTH_PROVIDER_IDS.EMAIL) return
    setFault('')
    if (!options.data[provider]) {
      setNotice(
        DASHBOARD_SIGN_IN_PROVIDERS.find((entry) => entry.id === provider)?.off ??
          DASHBOARD_SIGN_IN_FAILED,
      )
      return
    }
    setBusy(true)
    setProblem('')
    setNotice('')
    chooseWorkspace(null)
    queryClient.clear()
    const here = window.location.origin
    void dashboardAuth.signIn
      .social({
        provider,
        callbackURL: `${here}${next}`,
        errorCallbackURL: `${here}${window.location.pathname}`,
      })
      .then(({ error }) => {
        if (error) setFault(error.message || DASHBOARD_SIGN_IN_FAILED)
      })
      .catch(() => setFault(DASHBOARD_SIGN_IN_FAILED))
      .finally(() => setBusy(false))
  }

  return {
    step,
    options: options.data,
    unreachable: options.isError,
    email,
    password,
    code,
    problem,
    fault,
    notice,
    busy,
    localCode,
    prefilled,
    attempt,
    waitSeconds,
    botCheck,
    botRound,
    setBotToken: receiveBotToken,
    setEmail: (value) => {
      setEmail(value)
      setProblem('')
      setFault('')
      setNotice('')
    },
    setPassword: (value) => {
      setPassword(value)
      setProblem('')
    },
    setCode: (value) => {
      setCode(value)
      setProblem('')
    },
    askForCode,
    signInWithPassword,
    confirmCode,
    startAgain: () => {
      setStep(DASHBOARD_SIGN_IN_STEPS.EMAIL)
      setCode('')
      setProblem('')
      setLocalCode('')
      setPrefilled(false)
    },
    continueWith,
  }
}
