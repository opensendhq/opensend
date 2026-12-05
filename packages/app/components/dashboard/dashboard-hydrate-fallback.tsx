import { m } from '@repo/messages/paraglide/messages'
import { Spinner } from '@repo/ui/components/spinner'

export function DashboardHydrateFallback() {
  return (
    <div
      role="status"
      aria-label={m['site.kit.loadingPage']()}
      className="bg-background text-muted-foreground grid min-h-svh w-full place-items-center"
    >
      <Spinner size={28} />
    </div>
  )
}
