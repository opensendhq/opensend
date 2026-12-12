import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '#ui/components/dialog'
import type { ConfirmDestructiveProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { useConfirmDestructive } from '#ui/hooks/use-confirm-destructive'
import { m } from '@repo/messages/paraglide/messages'
import { ConfirmDestructiveWord } from '#ui/components/confirm-destructive/confirm-destructive-word'

export const ConfirmDestructive = ({
  open,
  onOpenChange,
  title,
  description,
  confirmWord,
  actionLabel,
  actionIcon: ActionIcon,
  actionDemo,
  cancelLabel = m['common.actions.cancel'](),
  frameTitle = m['app.confirmDestructive.frameTitle'](),
  onConfirm,
  busy = false,
  actionDisabled = false,
  children,
}: ConfirmDestructiveProps) => {
  const { typed, setTyped, copied, inputRef, armed, mismatch, copy, focusInput } =
    useConfirmDestructive({ open, confirmWord })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[440px]"
        frameTitle={frameTitle}
        onOpenAutoFocus={focusInput}
        frameActions={
          <>
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              defaultAction
              data-demo={actionDemo}
              onClick={onConfirm}
              disabled={busy || !armed || actionDisabled}
              isLoading={busy}
            >
              {ActionIcon ? <ActionIcon aria-hidden /> : null}
              {actionLabel}
            </Button>
          </>
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {children}

        {confirmWord ? (
          <ConfirmDestructiveWord
            confirmWord={confirmWord}
            busy={busy}
            spaced={Boolean(children)}
            inputRef={inputRef}
            typed={typed}
            setTyped={setTyped}
            copied={copied}
            copy={copy}
            mismatch={mismatch}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
