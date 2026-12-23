import {
  DASHBOARD_AUTHORIZE_BUSY_STATUS,
  DASHBOARD_AUTHORIZE_CODE_BUSY,
  DASHBOARD_AUTHORIZE_CODE_NEEDED,
  DASHBOARD_AUTHORIZE_CODE_STATUS,
  DASHBOARD_AUTHORIZE_CODE_WRONG,
  DASHBOARD_AUTHORIZE_FAILED,
  DASHBOARD_AUTHORIZE_FORBIDDEN_STATUS,
  DASHBOARD_AUTHORIZE_NOT_ALLOWED,
  DASHBOARD_AUTHORIZE_OUTCOMES,
} from '@/constants/dashboard-authorize'
import { DASHBOARD_SIGN_IN_UNREACHABLE } from '@/constants/dashboard-sign-in'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import type { DashboardAuthorizeState } from '@/types/interfaces/dashboard-authorize'
import type { DashboardAuthorizeOutcome } from '@/types/types/dashboard-authorize'
import {
  DASHBOARD_OAUTH_DEFAULT_ACCESS,
  DASHBOARD_OAUTH_PARAMS,
} from '@repo/api/constants/dashboard-oauth'
import type { DashboardOauthRequestView } from '@repo/api/types/interfaces/dashboard-oauth'
import type { DashboardKeyAccessLevel } from '@repo/api/types/types/dashboard-sets'
import { oauthDecided, oauthRequestRead } from '@repo/client/lib/dashboard-oauth'
import { useSettledView } from '@repo/ui/hooks/use-settled-view'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

export const useDashboardAuthorize = (): DashboardAuthorizeState => {
  const [params] = useSearchParams()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const request = params.get(DASHBOARD_OAUTH_PARAMS.REQUEST) ?? ''
  const [settled, setSettled] = useState<string | null>(null)
  const [unreachable, setUnreachable] = useState(false)
  const [framed] = useState(() => typeof window !== 'undefined' && window.top !== window.self)
  const [view, setView] = useState<DashboardOauthRequestView | null>(null)
  const [workspaceId, setWorkspaceId] = useState('')
  const [access, setAccess] = useState<DashboardKeyAccessLevel>(DASHBOARD_OAUTH_DEFAULT_ACCESS)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [code, setCode] = useState('')
  const [outcome, setOutcome] = useState<DashboardAuthorizeOutcome | null>(null)

  useEffect(() => {
    let live = true
    oauthRequestRead(request)
      .then((read) => {
        if (!live) return
        if (read && !read.signedIn) {
          void navigate(dashboardSignInPath(`${pathname}${search}`), { replace: true })
          return
        }
        const preferred =
          read?.workspaces.find((one) => one.current && one.allowed) ??
          read?.workspaces.find((one) => one.allowed) ??
          read?.workspaces[0]
        setView(read)
        setWorkspaceId(preferred?.id ?? '')
        if (read) setAccess(read.access)
        setSettled(request)
      })
      .catch(() => {
        if (!live) return
        setUnreachable(true)
        setSettled(request)
      })
    return () => {
      live = false
    }
  }, [request, navigate, pathname, search])

  const loading = settled !== request
  const allowed = view?.workspaces.find((one) => one.id === workspaceId)?.allowed ?? false

  const confirm = view?.confirm === true

  const settledView = useSettledView(!loading && view !== null)

  const ready = allowed && (confirm || settledView)

  const refusalOf = (status: number): string => {
    if (status === DASHBOARD_AUTHORIZE_FORBIDDEN_STATUS) return DASHBOARD_AUTHORIZE_NOT_ALLOWED()
    if (status === DASHBOARD_AUTHORIZE_CODE_STATUS) return DASHBOARD_AUTHORIZE_CODE_WRONG()
    if (status === DASHBOARD_AUTHORIZE_BUSY_STATUS) return DASHBOARD_AUTHORIZE_CODE_BUSY()
    return DASHBOARD_AUTHORIZE_FAILED()
  }

  const decide = (allow: boolean): void => {
    if (!view || busy || (allow && !ready)) return
    const typed = code.trim()
    if (allow && confirm && typed === '') {
      setProblem(DASHBOARD_AUTHORIZE_CODE_NEEDED())
      return
    }
    setBusy(true)
    setProblem('')
    oauthDecided({ request, workspaceId, access, allow, ...(allow && confirm ? { code: typed } : {}) })
      .then((sent) => {
        if (!sent.redirect) {
          if (sent.status === DASHBOARD_AUTHORIZE_CODE_STATUS) setCode('')
          setProblem(refusalOf(sent.status))
          return
        }
        setOutcome(allow ? DASHBOARD_AUTHORIZE_OUTCOMES.ALLOWED : DASHBOARD_AUTHORIZE_OUTCOMES.DENIED)
        window.location.assign(sent.redirect)
      })
      .catch(() => setProblem(DASHBOARD_SIGN_IN_UNREACHABLE()))
      .finally(() => setBusy(false))
  }

  return {
    loading,
    unreachable,
    framed,
    view,
    workspaceId,
    setWorkspaceId,
    access,
    setAccess,
    allowed,
    ready,
    confirm,
    code,
    setCode: (next) => {
      setCode(next)
      setProblem('')
    },
    busy,
    problem,
    outcome,
    allow: () => decide(true),
    deny: () => decide(false),
  }
}
