import { DESIGN_SYSTEM_ASK_ACTION_MS } from '@/constants/design-system-ask'
import {
  DASHBOARD_NEW_KEY,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight, Key } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { Button } from '@repo/ui/components/button'
import { CopyField } from '@repo/ui/components/copy-field'
import { PropertyList } from '@repo/ui/components/property-list'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

export function DashboardAskKey() {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  if (dismissed) return <p>{m['dashboard.askKey.noKeyWasCreated']()}</p>

  return (
    <>
      <p>{m['dashboard.askKey.iCanCreateThat']()}</p>
      <AskActionCard
        icon={Key}
        title={m['dashboard.askKey.createAnApiKey']()}
        description={m['dashboard.askKey.nothingIsCreatedUntil']()}
        confirmLabel={m['dashboard.askKey.createKey']()}
        dismissLabel={m['dashboard.askKey.notNow']()}
        doneLabel={m['dashboard.askKey.keyCreated']()}
        busy={busy}
        done={done}
        onDismiss={() => setDismissed(true)}
        onConfirm={() => {
          setBusy(true)
          timer.current = setTimeout(() => {
            setBusy(false)
            setDone(true)
          }, DESIGN_SYSTEM_ASK_ACTION_MS)
        }}
      >
        <PropertyList
          columns={2}
          className="gap-y-3"
          items={[
            { id: 'name', label: m['dashboard.askKey.name'](), value: m['dashboard.askKey.productionServer']() },
            { id: 'access', label: m['dashboard.askKey.access'](), value: m['dashboard.askKey.sendingOnly']() },
            { id: 'domain', label: m['dashboard.askKey.domain'](), value: 'mail.example.com' },
            { id: 'expires', label: m['dashboard.askKey.expires'](), value: m['dashboard.askKey.never']() },
          ]}
        />
      </AskActionCard>
      {done ? (
        <>
          <p>{m['dashboard.askKey.copyItNowIt']()}</p>
          <CopyField name={m['dashboard.askKey.apiKey']()} value={DASHBOARD_NEW_KEY} />
          <Button asChild variant="outline" size="tiny">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.API_KEYS)}
              className="no-underline"
            >
              {m['dashboard.askKey.openApiKeys']()}
              <ArrowRight />
            </Link>
          </Button>
        </>
      ) : null}
    </>
  )
}
