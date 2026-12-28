import type {
  DashboardComposeDialogProps,
  DashboardComposerHandle,
} from '@/types/interfaces/dashboard-composer'
import { DASHBOARD_COMPOSER_EXITS, DASHBOARD_NEW_LETTER } from '@/constants/dashboard-composer'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { DASHBOARD_COMPOSER } from '@/constants/dashboard-composer-late'
import { Skeleton } from '@repo/ui/components/skeleton'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '@repo/ui/lib/toast'
import { Suspense, useRef } from 'react'

export function DashboardComposeDialog({ inbox, open, onOpenChange }: DashboardComposeDialogProps) {
  const composer = useRef<DashboardComposerHandle>(null)

  const leave = async () => {
    const left = (await composer.current?.leave()) ?? DASHBOARD_COMPOSER_EXITS.BLANK
    if (left === DASHBOARD_COMPOSER_EXITS.STAYS) return
    onOpenChange(false)
    if (left !== DASHBOARD_COMPOSER_EXITS.KEPT) return
    toast.success(m['dashboard.composer.kept'](), {
      description: m['dashboard.composer.keptLine'](),
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) onOpenChange(true)
        else void leave()
      }}
    >
      <DialogContent
        frameTitle={m['dashboard.threads.newEmail']()}
        className="max-w-2xl"
        data-demo="compose-dialog"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{m['dashboard.threads.newEmail']()}</DialogTitle>
          <DialogDescription className="sr-only">
            {m['dashboard.composer.newLine']({ address: inbox.address })}
          </DialogDescription>
        </DialogHeader>
        <Suspense fallback={<Skeleton className="rounded-surface h-80 w-full" />}>
          <DASHBOARD_COMPOSER
            ref={composer}
            inbox={inbox}
            start={DASHBOARD_NEW_LETTER}
            onSent={() => onOpenChange(false)}
            onClose={() => onOpenChange(false)}
          />
        </Suspense>
      </DialogContent>
    </Dialog>
  )
}
