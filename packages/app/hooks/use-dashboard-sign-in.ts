import {
  DASHBOARD_SIGN_IN_BAD_CODE,
  DASHBOARD_SIGN_IN_BAD_EMAIL,
  DASHBOARD_SIGN_IN_BAD_PASSWORD,
  DASHBOARD_SIGN_IN_BOT_SLOW,
  DASHBOARD_SIGN_IN_BOT_WAIT_MS,
  DASHBOARD_SIGN_IN_CODE_LENGTH,
  DASHBOARD_SIGN_IN_ERROR_PARAM,
  DASHBOARD_SIGN_IN_ERRORS,
  DASHBOARD_SIGN_IN_EXPIRED_REFUSALS,
  DASHBOARD_SIGN_IN_FAILED,
  DASHBOARD_SIGN_IN_INTERNAL,
  DASHBOARD_SIGN_IN_NO_PASSWORD,
  DASHBOARD_SIGN_IN_NOT_SENT,
  DASHBOARD_SIGN_IN_PROVIDERS,
  DASHBOARD_SIGN_IN_RESEND_SECONDS,
  DASHBOARD_SIGN_IN_SECOND_EXPIRED,
  DASHBOARD_SIGN_IN_SECOND_MS,
  DASHBOARD_SIGN_IN_STATUS_RETRIES,
  DASHBOARD_SIGN_IN_STEPS,
  DASHBOARD_SIGN_IN_TOO_MANY,
  DASHBOARD_SIGN_IN_TOO_MANY_STATUS,
} from '@/constants/dashboard-sign-in'
import {
  botCheckHeaders,
  dashboardAuth,
  localSignInCode,
  passwordWanted,
  reviewSignIn,
  signInOptions,
} from '@repo/client/lib/dashboard-auth'
import {
  secondStepHinted,
  twoFactorStatus,
  twoFactorVerify,
} from '@repo/client/lib/dashboard-two-factor'
import {
  DASHBOARD_TWO_FACTOR_QUERY,
  dashboardTwoFactorProblem,
} from '@/constants/dashboard-two-factor'
import { DASHBOARD_HOME_PATH, DASHBOARD_SIGN_IN_NEXT_PARAM } from '@/constants/dashboard-gate'
import { DASHBOARD_TWO_FACTOR_STATES } from '@repo/api/constants/dashboard-two-factor'
import type { DashboardAuthProviderId } from '@repo/api/types/types/dashboard-sets'
import type { DashboardSignInState } from '@/types/interfaces/dashboard-sign-in'
import { DASHBOARD_AUTH_PROVIDER_IDS } from '@repo/api/constants/dashboard-sets'
import type { DashboardSignInStep } from '@/types/types/dashboard-sign-in'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { rememberSignedInHint } from '@repo/client/lib/signed-in-hint'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { preloadFromOutside } from '@/lib/dashboard-page-files'
import { useNavigate, useSearchParams } from 'react-router'
import { isOtpComplete } from '@repo/ui/lib/input-otp'
import { dashboardEntered, dashboardForgotten } from '@/lib/dashboard-leave'
import { signOut } from '@repo/client/lib/sign-out'
import { useEffect, useRef, useState } from 'react'
import { EMAIL } from '@repo/ui/constants/lib'

export const dashboardNextOf = (params: URLSearchParams): string => {
  const next = params.get(DASHBOARD_SIGN_IN_NEXT_PARAM) ?? ''
  return DASHBOARD_SIGN_IN_INTERNAL.test(next) ? next : DASHBOARD_HOME_PATH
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
    returned ? (DASHBOARD_SIGN_IN_ERRORS[returned]?.() ?? DASHBOARD_SIGN_IN_FAILED()) : '',
  )
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [localCode, setLocalCode] = useState('')
  const [prefilled, setPrefilled] = useState(false)
  const [waitSeconds, setWaitSeconds] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [botRound, setBotRound] = useState(0)
  const [second, setSecond] = useState('')
  const [byBackup, setByBackup] = useState(false)
  const [hinted] = useState(secondStepHinted)
  const botToken = useRef('')
  const botWait = useRef<number | null>(null)
  const options = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions })
  const standing = useQuery({ queryKey: DASHBOARD_TWO_FACTOR_QUERY, queryFn: twoFactorStatus })
  const session = dashboardAuth.useSession()
  const next = dashboardNextOf(params)
  const signedIn = Boolean(session.data)

  useEffect(() => dashboardForgotten(queryClient), [queryClient])

  useEffect(() => {
    if (step !== DASHBOARD_SIGN_IN_STEPS.EMAIL)
      preloadFromOutside(new URL(next, window.location.origin))
  }, [step, next])

  useEffect(() => {
    if (!signedIn || busy) return
    dashboardEntered(queryClient)
    void navigate(next, { replace: true })
  }, [signedIn, busy, navigate, next, queryClient])

  const owed = standing.data?.state === DASHBOARD_TWO_FACTOR_STATES.PENDING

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

  const enter = () => {
    chooseWorkspace(null)
    queryClient.clear()
    void navigate(next, { replace: true })
  }

  const afterFirstStep = async () => {
    const now = await queryClient
      .query({
        queryKey: DASHBOARD_TWO_FACTOR_QUERY,
        queryFn: twoFactorStatus,
        staleTime: 0,
        retry: DASHBOARD_SIGN_IN_STATUS_RETRIES,
      })
      .catch(() => null)
    if (now?.state !== DASHBOARD_TWO_FACTOR_STATES.PENDING) {
      enter()
      return
    }
    setSecond('')
    setByBackup(false)
    setProblem('')
    setAttempt((count) => count + 1)
  }

  const sendCode = (token: string) => {
    setBusy(true)
    setProblem('')
    void dashboardAuth.emailOtp
      .sendVerificationOtp({ email: address, type: 'sign-in' }, { headers: botCheckHeaders(token) })
      .then(async ({ data, error }) => {
        if (error) {
          setProblem(
            error.status === DASHBOARD_SIGN_IN_TOO_MANY_STATUS
              ? DASHBOARD_SIGN_IN_TOO_MANY()
              : error.message || DASHBOARD_SIGN_IN_NOT_SENT(),
          )
          return
        }
        if (passwordWanted(data)) {
          setPassword('')
          setStep(DASHBOARD_SIGN_IN_STEPS.PASSWORD)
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
      .catch(() => setProblem(DASHBOARD_SIGN_IN_NOT_SENT()))
      .finally(() => {
        setBusy(false)
        botToken.current = ''
        setBotRound((round) => round + 1)
      })
  }

  const askForCode = () => {
    if (busy) return
    if (!EMAIL.test(address)) {
      setProblem(DASHBOARD_SIGN_IN_BAD_EMAIL())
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
          setProblem(DASHBOARD_SIGN_IN_BOT_SLOW())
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
      setProblem(DASHBOARD_SIGN_IN_BAD_EMAIL())
      return
    }
    if (password === '') {
      setProblem(DASHBOARD_SIGN_IN_NO_PASSWORD())
      return
    }
    setBusy(true)
    setProblem('')
    const signingIn =
      step === DASHBOARD_SIGN_IN_STEPS.PASSWORD
        ? reviewSignIn(address, password)
        : dashboardAuth.signIn.email({ email: address, password })
    void signingIn
      .then(({ error }) => {
        if (error) {
          setProblem(
            error.status === DASHBOARD_SIGN_IN_TOO_MANY_STATUS
              ? DASHBOARD_SIGN_IN_TOO_MANY()
              : DASHBOARD_SIGN_IN_BAD_PASSWORD(),
          )
          return
        }
        setPassword('')
        return afterFirstStep()
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_FAILED()))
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
              ? DASHBOARD_SIGN_IN_TOO_MANY()
              : DASHBOARD_SIGN_IN_BAD_CODE(),
          )
          setCode('')
          setPrefilled(false)
          setAttempt((count) => count + 1)
          return
        }
        return afterFirstStep()
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_FAILED()))
      .finally(() => setBusy(false))
  }

  const startAgain = () => {
    setStep(DASHBOARD_SIGN_IN_STEPS.EMAIL)
    setPassword('')
    setCode('')
    setSecond('')
    setByBackup(false)
    setProblem('')
    setLocalCode('')
    setPrefilled(false)
  }

  const confirmSecond = (typed: string = second) => {
    const given = typed.trim()
    if (busy || given === '') return
    if (!byBackup && !isOtpComplete(given, DASHBOARD_SIGN_IN_CODE_LENGTH)) return
    setBusy(true)
    setProblem('')
    void twoFactorVerify(given)
      .then(({ data, refusal }) => {
        if (data) {
          rememberSignedInHint()
          enter()
          return
        }
        setSecond('')
        setAttempt((count) => count + 1)
        if (!DASHBOARD_SIGN_IN_EXPIRED_REFUSALS.includes(refusal)) {
          setProblem(dashboardTwoFactorProblem(refusal))
          return
        }
        queryClient.removeQueries({ queryKey: DASHBOARD_TWO_FACTOR_QUERY })
        startAgain()
        setFault(DASHBOARD_SIGN_IN_SECOND_EXPIRED())
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_FAILED()))
      .finally(() => setBusy(false))
  }

  const leaveSecond = () => {
    if (busy) return
    setBusy(true)
    void signOut().finally(() => {
      queryClient.removeQueries({ queryKey: DASHBOARD_TWO_FACTOR_QUERY })
      setBusy(false)
      startAgain()
    })
  }

  const continueWith = (provider: DashboardAuthProviderId) => {
    if (busy || !options.data || provider === DASHBOARD_AUTH_PROVIDER_IDS.EMAIL) return
    setFault('')
    if (!options.data[provider]) {
      setNotice(
        DASHBOARD_SIGN_IN_PROVIDERS.find((entry) => entry.id === provider)?.off() ??
          DASHBOARD_SIGN_IN_FAILED(),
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
        if (error) setFault(error.message || DASHBOARD_SIGN_IN_FAILED())
      })
      .catch(() => setFault(DASHBOARD_SIGN_IN_FAILED()))
      .finally(() => setBusy(false))
  }

  return {
    step: owed ? DASHBOARD_SIGN_IN_STEPS.SECOND : step,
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
    checking: hinted && standing.isPending,
    account: standing.data?.email ?? '',
    second,
    byBackup,
    setSecond: (value) => {
      setSecond(value)
      setProblem('')
    },
    setByBackup: (on) => {
      setByBackup(on)
      setSecond('')
      setProblem('')
      setAttempt((count) => count + 1)
    },
    confirmSecond,
    leaveSecond,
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
    startAgain,
    continueWith,
  }
}
