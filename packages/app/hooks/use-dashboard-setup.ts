import {
  DASHBOARD_SETUP_BLANK,
  DASHBOARD_SETUP_CODE_MISSING,
  DASHBOARD_SETUP_COMPANY_MISSING,
  DASHBOARD_SETUP_DONE_REFUSAL,
  DASHBOARD_SETUP_EMAIL_BAD,
  DASHBOARD_SETUP_FAILED,
  DASHBOARD_SETUP_FIELD_REFUSALS,
  DASHBOARD_SETUP_PASSWORD_WEAK,
  DASHBOARD_SETUP_REFUSALS,
  DASHBOARD_SETUP_STEPS,
} from '@/constants/dashboard-setup'
import { DASHBOARD_SIGN_IN_HOME } from '@/constants/dashboard-sign-in'
import type { DashboardSetupFormState } from '@/types/interfaces/dashboard-setup'
import type {
  DashboardSetupProblems,
  DashboardSetupStep,
  DashboardSetupValues,
} from '@/types/types/dashboard-setup'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { MAX_PASSWORD_LENGTH, PASSWORD_RULES } from '@repo/api/constants/auth'
import { DASHBOARD_SETUP_CODE_PARAM } from '@repo/api/constants/dashboard-host'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { setupCompleted, setupRead } from '@repo/client/lib/dashboard-setup'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { EMAIL } from '@repo/ui/constants/lib'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

const problemsOf = (values: DashboardSetupValues): DashboardSetupProblems => {
  const weak =
    values.password.length > MAX_PASSWORD_LENGTH ||
    PASSWORD_RULES.some((rule) => !rule.satisfiedBy(values.password))
  return {
    ...(values.code.trim() ? {} : { code: DASHBOARD_SETUP_CODE_MISSING() }),
    ...(values.company.trim() ? {} : { company: DASHBOARD_SETUP_COMPANY_MISSING() }),
    ...(EMAIL.test(values.email.trim()) ? {} : { email: DASHBOARD_SETUP_EMAIL_BAD() }),
    ...(weak ? { password: DASHBOARD_SETUP_PASSWORD_WEAK() } : {}),
  }
}

export function useDashboardSetup(): DashboardSetupFormState {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const [values, setValues] = useState<DashboardSetupValues>(() => ({
    ...DASHBOARD_SETUP_BLANK,
    code: params.get(DASHBOARD_SETUP_CODE_PARAM) ?? '',
  }))
  const [problems, setProblems] = useState<DashboardSetupProblems>({})
  const [fault, setFault] = useState('')
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState<DashboardSetupStep>(DASHBOARD_SETUP_STEPS.ACCOUNT)
  const read = useQuery({
    queryKey: ['dashboard', 'setup'],
    queryFn: setupRead,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const refusedWith = (refusal: string) => {
    if (refusal === DASHBOARD_SETUP_DONE_REFUSAL) {
      void read.refetch()
      return
    }
    const field = DASHBOARD_SETUP_FIELD_REFUSALS[refusal]
    const text = DASHBOARD_SETUP_REFUSALS[refusal]?.() ?? DASHBOARD_SETUP_FAILED()
    if (field) setProblems({ [field]: text })
    else setFault(text)
  }

  const submit = () => {
    if (busy) return
    const found = problemsOf(values)
    setProblems(found)
    setFault('')
    if (Object.keys(found).length > 0) return
    const email = values.email.trim().toLowerCase()
    setBusy(true)
    void setupCompleted({
      code: values.code.trim(),
      company: values.company.trim(),
      email,
      password: values.password,
      name: values.name.trim() || undefined,
    })
      .then(async (refusal) => {
        if (refusal) {
          refusedWith(refusal)
          return
        }
        const { error } = await dashboardAuth.signIn.email({ email, password: values.password })
        chooseWorkspace(null)
        queryClient.clear()
        if (error) {
          void navigate(APP_PATHS.DASHBOARD_SIGN_IN, { replace: true })
          return
        }
        setStep(DASHBOARD_SETUP_STEPS.SENDING)
      })
      .catch(() => setFault(DASHBOARD_SETUP_FAILED()))
      .finally(() => setBusy(false))
  }

  return {
    step,
    finish: () => void navigate(DASHBOARD_SIGN_IN_HOME, { replace: true }),
    loading: read.isPending,
    unreachable: read.isError,
    needed: read.data?.needed ?? false,
    values,
    problems,
    fault,
    busy,
    change: (field, value) => {
      setValues((held) => ({ ...held, [field]: value }))
      setProblems((held) => ({ ...held, [field]: undefined }))
      setFault('')
    },
    submit,
  }
}
