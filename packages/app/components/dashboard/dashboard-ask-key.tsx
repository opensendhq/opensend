import { DESIGN_SYSTEM_ASK_ACTION_MS } from '@/constants/design-system-ask'
import {
  DASHBOARD_NEW_KEY,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight, Key } from '@phosphor-icons/react'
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

  if (dismissed) return <p>No key was created. Ask again whenever you need one.</p>

  return (
    <>
      <p>I can create that key. Check what it will be allowed to do, then confirm.</p>
      <AskActionCard
        icon={Key}
        title="Create an API key"
        description="Nothing is created until you confirm."
        confirmLabel="Create key"
        dismissLabel="Not now"
        doneLabel="Key created"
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
            { id: 'name', label: 'Name', value: 'Production server' },
            { id: 'access', label: 'Access', value: 'Sending only' },
            { id: 'domain', label: 'Domain', value: 'mail.example.com' },
            { id: 'expires', label: 'Expires', value: 'Never' },
          ]}
        />
      </AskActionCard>
      {done ? (
        <>
          <p>Copy it now. It is shown only once.</p>
          <CopyField name="API key" value={DASHBOARD_NEW_KEY} />
          <Button asChild variant="outline" size="tiny">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.API_KEYS)}
              className="no-underline"
            >
              Open API keys
              <ArrowRight />
            </Link>
          </Button>
        </>
      ) : null}
    </>
  )
}
