import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_CONFIRM_WORD,
  DESIGN_SYSTEM_TOAST_DELAY_MS,
} from '@/constants/design-system'
import { Trash } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { ConfirmDestructive } from '@repo/ui/components/confirm-destructive'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@repo/ui/components/sheet'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DesignSystemDialogs() {
  const [creating, setCreating] = useState(false)
  const [bare, setBare] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const wait = () =>
    new Promise<void>((resolve) => setTimeout(resolve, DESIGN_SYSTEM_TOAST_DELAY_MS))

  return (
    <>
      <DesignSystemExample title="Dialog" uses={['dialog', 'confirm-destructive']} note="<Dialog> framed · bare">
        <Button variant="outline" data-demo="dialog" onClick={() => setCreating(true)}>
          Framed dialog
        </Button>
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogContent
            frameTitle="API keys"
            onFormSubmit={() => setCreating(false)}
            frameActions={
              <>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit" defaultAction>
                  Create key
                </Button>
              </>
            }
          >
            <DialogHeader>
              <DialogTitle>Create an API key</DialogTitle>
              <DialogDescription>
                The key is shown once. Store it somewhere safe before you close this window.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="design-system-key-name">Name</Label>
              <Input id="design-system-key-name" placeholder="Production server" />
            </div>
          </DialogContent>
        </Dialog>
        <Button variant="outline" onClick={() => setBare(true)}>
          Bare dialog
        </Button>
        <Dialog open={bare} onOpenChange={setBare}>
          <DialogContent framed={false} className="bg-popover shadow-overlay">
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts are on</DialogTitle>
              <DialogDescription>
                Press the question mark on any page to see every key. You can turn them off in
                your account settings.
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
        <Button variant="destructiveOutline" onClick={() => setDeleting(true)}>
          <Trash />
          Confirm a deletion
        </Button>
        <ConfirmDestructive
          open={deleting}
          onOpenChange={setDeleting}
          title="Delete this domain?"
          description="Every address on it stops receiving mail at once. This cannot be undone."
          confirmWord={DESIGN_SYSTEM_CONFIRM_WORD}
          actionLabel="Delete domain"
          actionIcon={Trash}
          onConfirm={() => setDeleting(false)}
        />
      </DesignSystemExample>
      <DesignSystemExample title="Sheet" uses={['sheet']} note="<Sheet side>">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" data-demo="sheet">
              Open from the right
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Delivery details</SheetTitle>
              <SheetDescription>
                Accepted by the receiving server 1.2 seconds after it left.
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Open from the bottom</Button>
          </SheetTrigger>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>On a phone, a sheet rises from the bottom edge.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </DesignSystemExample>
      <DesignSystemExample title="Toast" uses={['toaster']} note="toast.success · error · warning · info · promise">
        <Button
          variant="outline"
          data-demo="toast"
          onClick={() =>
            toast.success('Domain verified', {
              description: 'You can send from mail.example.com now.',
            })
          }
        >
          Success
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.error('The key was not created', {
              description: 'Check your connection and try again.',
            })
          }
        >
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.warning('You are near your limit', {
              description: '2,840 of 3,000 sends are used this month.',
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.info('A new version is ready', {
              description: 'Reload the page to get it.',
            })
          }
        >
          Info
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.promise(wait, {
              loading: 'Sending the test',
              success: { message: 'Test sent', description: 'Look for it in your inbox.' },
              error: { message: 'The test failed', description: 'Nothing was sent.' },
            })
          }
        >
          Promise
        </Button>
      </DesignSystemExample>
    </>
  )
}
