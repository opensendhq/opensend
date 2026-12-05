import { DESIGN_SYSTEM_ASK_ACTION_MS } from '@/constants/design-system-ask'
import {
  DASHBOARD_ASK_DOMAIN_ID,
  DASHBOARD_RECORDS,
  DASHBOARD_SCREENS,
  dashboardPath,
} from '@/constants/dashboard'
import { ArrowRight, Globe } from '@phosphor-icons/react'
import { AskActionCard } from '@repo/ui/components/ask-action-card'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

export function DashboardAskDomain() {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  return (
    <>
      <p>I will look the four records up at your DNS provider and compare them with ours.</p>
      <AskActionCard
        icon={Globe}
        title="Check mail.example.com"
        description="Reads public DNS. Changes nothing."
        confirmLabel="Check now"
        doneLabel="Checked a moment ago"
        busy={busy}
        done={done}
        onConfirm={() => {
          setBusy(true)
          timer.current = setTimeout(() => {
            setBusy(false)
            setDone(true)
          }, DESIGN_SYSTEM_ASK_ACTION_MS)
        }}
      >
        <ul className="grid gap-2">
          {DASHBOARD_RECORDS.map((record) => (
            <li key={record.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 truncate font-mono text-xs">
                {record.type} {record.host}
              </span>
              <Badge variant={done ? record.status : 'neutral'}>
                {done ? record.statusLabel : 'Not checked'}
              </Badge>
            </li>
          ))}
        </ul>
      </AskActionCard>
      {done ? (
        <>
          <p>
            Three records are in place. The DMARC record is still spreading, which can take up to
            a day. Sending already works.
          </p>
          <Button asChild variant="outline" size="tiny">
            <Link
              to={dashboardPath(DASHBOARD_SCREENS.DOMAIN, DASHBOARD_ASK_DOMAIN_ID)}
              className="no-underline"
            >
              Open the domain
              <ArrowRight />
            </Link>
          </Button>
        </>
      ) : null}
    </>
  )
}
