import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_DNS_CONNECTED_DENIED_TITLE,
  DASHBOARD_DNS_CONNECTED_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_DONE_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_DONE_TITLE,
  DASHBOARD_DNS_CONNECTED_EMPTY_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_EMPTY_TITLE,
  DASHBOARD_DNS_CONNECTED_EXPIRED_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_EXPIRED_TITLE,
  DASHBOARD_DNS_CONNECTED_FAILED_FALLBACK,
  DASHBOARD_DNS_CONNECTED_FAILED_TITLE,
  DASHBOARD_DNS_CONNECTED_FINISHING_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_FINISHING_TITLE,
  DASHBOARD_DNS_CONNECTED_INCOMPLETE_DESCRIPTION,
  DASHBOARD_DNS_CONNECTED_INCOMPLETE_TITLE,
  DASHBOARD_DNS_CONNECTED_NOTHING,
  DASHBOARD_DNS_CONNECTED_TITLE,
  DASHBOARD_DNS_CONNECTED_TO_DOMAINS,
} from '@/constants/dashboard-dns-connected'
import { CheckCircle, ClockCountdown, Globe, Prohibit, Warning } from '@phosphor-icons/react'
import {
  DASHBOARD_DNS_RETURN_PARAMS,
  DASHBOARD_DNS_RETURN_RESULTS,
} from '@repo/api/constants/dashboard-dns'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { shownMessage } from '@repo/client/lib/shown-error'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Spinner } from '@repo/ui/components/spinner'
import { TONE_VALUES } from '@repo/ui/constants/ui'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

export function DashboardDnsConnected() {
  const api = useDashboard()
  const [search] = useSearchParams()
  const [given] = useState(() => ({
    result: search.get(DASHBOARD_DNS_RETURN_PARAMS.RESULT),
    code: search.get(DASHBOARD_DNS_RETURN_PARAMS.CLAIM),
  }))
  const claim = useMutation(api.domains.claim.mutationOptions())
  const asked = useRef(false)
  const back = { label: DASHBOARD_DNS_CONNECTED_TO_DOMAINS(), href: dashboardPath(DASHBOARD_SCREENS.DOMAINS) }
  const claiming = given.result === DASHBOARD_DNS_RETURN_RESULTS.CONNECTED && Boolean(given.code)

  useEffect(() => {
    if (asked.current || !claiming || !given.code) return
    asked.current = true
    window.history.replaceState(window.history.state, '', APP_PATHS.DASHBOARD_DNS_RETURN)
    claim.mutate({ code: given.code })
  }, [claim, claiming, given.code])

  const slot = () => {
    if (claiming && (claim.isIdle || claim.isPending)) {
      return (
        <EmptySlot
          page
          title={DASHBOARD_DNS_CONNECTED_FINISHING_TITLE()}
          description={DASHBOARD_DNS_CONNECTED_FINISHING_DESCRIPTION()}
        >
          <Spinner />
        </EmptySlot>
      )
    }
    if (claiming && claim.isSuccess) {
      return (
        <EmptySlot
          page
          icon={CheckCircle}
          title={DASHBOARD_DNS_CONNECTED_DONE_TITLE()}
          description={DASHBOARD_DNS_CONNECTED_DONE_DESCRIPTION()}
          action={back}
        />
      )
    }
    if (claiming && claim.isError) {
      return (
        <EmptySlot
          page
          tone={TONE_VALUES.ERROR}
          icon={Warning}
          title={DASHBOARD_DNS_CONNECTED_FAILED_TITLE()}
          description={shownMessage(claim.error, DASHBOARD_DNS_CONNECTED_FAILED_FALLBACK)}
          action={back}
        />
      )
    }
    if (given.result === DASHBOARD_DNS_RETURN_RESULTS.DENIED) {
      return (
        <EmptySlot
          page
          tone={TONE_VALUES.DENIED}
          icon={Prohibit}
          title={DASHBOARD_DNS_CONNECTED_DENIED_TITLE()}
          description={DASHBOARD_DNS_CONNECTED_NOTHING()}
          action={back}
        />
      )
    }
    if (given.result === DASHBOARD_DNS_RETURN_RESULTS.EXPIRED) {
      return (
        <EmptySlot
          page
          tone={TONE_VALUES.ERROR}
          icon={ClockCountdown}
          title={DASHBOARD_DNS_CONNECTED_EXPIRED_TITLE()}
          description={DASHBOARD_DNS_CONNECTED_EXPIRED_DESCRIPTION()}
          action={back}
        />
      )
    }
    if (given.result === DASHBOARD_DNS_RETURN_RESULTS.INCOMPLETE) {
      return (
        <EmptySlot
          page
          tone={TONE_VALUES.ERROR}
          icon={Warning}
          title={DASHBOARD_DNS_CONNECTED_INCOMPLETE_TITLE()}
          description={DASHBOARD_DNS_CONNECTED_INCOMPLETE_DESCRIPTION()}
          action={back}
        />
      )
    }
    return (
      <EmptySlot
        page
        icon={Globe}
        title={DASHBOARD_DNS_CONNECTED_EMPTY_TITLE()}
        description={DASHBOARD_DNS_CONNECTED_EMPTY_DESCRIPTION()}
        action={back}
      />
    )
  }

  return (
    <ShellPage title={DASHBOARD_DNS_CONNECTED_TITLE()} description={DASHBOARD_DNS_CONNECTED_DESCRIPTION()}>
      {slot()}
    </ShellPage>
  )
}
