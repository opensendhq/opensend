import type { DashboardSecretDialogProps } from '@/types/interfaces/dashboard-live'
import { Info } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { CopyField } from '@repo/ui/components/copy-field'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Notice } from '@repo/ui/components/notice'

export function DashboardSecretDialog({
  open,
  onOpenChange,
  frameTitle,
  title,
  description,
  name,
  value,
  notice,
}: DashboardSecretDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameTitle={frameTitle}
        frameActions={
          <DialogClose asChild>
            <Button type="button" defaultAction>
              Done
            </Button>
          </DialogClose>
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <CopyField name={name} value={value} />
          <Notice tone="warn" icon={Info}>
            {notice}
          </Notice>
        </div>
      </DialogContent>
    </Dialog>
  )
}
