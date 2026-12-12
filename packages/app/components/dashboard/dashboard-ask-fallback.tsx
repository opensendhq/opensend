import { m } from '@repo/messages/paraglide/messages'

export function DashboardAskFallback() {
  return (
    <>
      <p>{m['dashboard.askFallback.askIsNotConnected']()}</p>
      <p className="text-muted-foreground">{m['dashboard.askFallback.onceItIsYou']()}</p>
    </>
  )
}
