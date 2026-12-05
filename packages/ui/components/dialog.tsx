import { Dialog as DialogPrimitive } from 'radix-ui'
import { SCRIM_CLASS } from '#ui/constants/ui'
import { DialogDefaultActionScope } from '#ui/components/dialog-default-action'
import { useDialogContent } from '#ui/hooks/use-dialog-content'
import { LayerScope } from '#ui/components/layer-scope'
import type { DialogContentProps } from '#ui/types/types/ui'
import { cn } from '#ui/lib/utils'
import ReactDOM from 'react-dom'
import * as React from 'react'
import { DialogInsetContext } from '#ui/components/dialog/dialog-inset-context'
import { DialogActionSlotContext } from '#ui/components/dialog/dialog-action-slot-context'
import { DialogCloseButton } from '#ui/components/dialog/dialog-close-button'
import { DialogFrame } from '#ui/components/dialog/dialog-frame'
import { DialogBareBody } from '#ui/components/dialog/dialog-bare-body'
import { dialogContentClass } from '#ui/lib/dialog'

const Dialog = DialogPrimitive.Root

const DialogTrigger = DialogPrimitive.Trigger

const DialogPortal = DialogPrimitive.Portal

const DialogClose = DialogPrimitive.Close

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 duration-200',
      SCRIM_CLASS,
      className,
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(
  (
    {
      className,
      children,
      framed = true,
      hideClose = false,
      frameTitle,
      frameHeading,
      frameActions,
      depth: depthOverride,
      staysDuringStepUp = false,
      onFormSubmit,
      onKeyDown,
      onOpenAutoFocus,
      style,
      ...props
    },
    ref,
  ) => {
    const {
      depth,
      layer,
      actionSlot,
      setActionSlot,
      stoodDown,
      box,
      panel,
      keepFocusInside,
      pressDefaultAction,
      submitForm,
    } = useDialogContent({
      className,
      depthOverride,
      staysDuringStepUp,
      onFormSubmit,
      onKeyDown,
      onOpenAutoFocus,
    })

    return (
      <DialogPortal>
        <DialogOverlay style={{ zIndex: layer.overlay }} className={cn(stoodDown && 'invisible')} />
        <DialogPrimitive.Content
          ref={ref}
          style={{ zIndex: layer.content, ...style }}
          aria-hidden={stoodDown || undefined}
          className={dialogContentClass(framed, stoodDown, box, className)}
          {...props}
          onKeyDown={pressDefaultAction}
          onOpenAutoFocus={keepFocusInside}
        >
          <LayerScope>
            <DialogDefaultActionScope.Provider value>
              {!framed && !hideClose && (
                <div className="absolute right-5 top-5 z-10">
                  <DialogCloseButton />
                </div>
              )}
              {framed ? (
                <DialogFrame
                  onFormSubmit={onFormSubmit}
                  submitForm={submitForm}
                  hideClose={hideClose}
                  frameTitle={frameTitle}
                  frameHeading={frameHeading}
                  frameActions={frameActions}
                  panel={panel}
                  depth={depth}
                  actionSlot={actionSlot}
                  setActionSlot={setActionSlot}
                >
                  {children}
                </DialogFrame>
              ) : (
                <DialogBareBody depth={depth} onFormSubmit={onFormSubmit} submitForm={submitForm}>
                  {children}
                </DialogBareBody>
              )}
            </DialogDefaultActionScope.Provider>
          </LayerScope>
        </DialogPrimitive.Content>
      </DialogPortal>
    )
  },
)
DialogContent.displayName = DialogPrimitive.Content.displayName

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'mb-4 flex flex-col space-y-1.5 text-center last:mb-0 sm:text-left ds:pr-8',
      className,
    )}
    {...props}
  />
)
DialogHeader.displayName = 'DialogHeader'

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  const inset = React.useContext(DialogInsetContext)
  const actionSlot = React.useContext(DialogActionSlotContext)

  if (actionSlot) {
    return ReactDOM.createPortal(
      <div
        className={cn('flex flex-wrap items-center justify-end gap-1.5', className)}
        {...props}
      />,
      actionSlot,
    )
  }

  return (
    <div
      style={{
        marginLeft: inset ? `-${inset}rem` : undefined,
        marginRight: inset ? `-${inset}rem` : undefined,
        marginBottom: inset ? `-${inset}rem` : undefined,
        paddingLeft: `${inset || 1.5}rem`,
        paddingRight: `${inset || 1.5}rem`,
      }}
      className={cn(
        'bg-dialogFrame mt-6 flex flex-col-reverse gap-2 border-t py-4 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  )
}
DialogFooter.displayName = 'DialogFooter'

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'break-words text-lg font-semibold leading-none tracking-tight max-md:leading-tight ds:text-[17px] ds:leading-6 ds:tracking-[-0.01em]',
      className,
    )}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-muted-foreground break-words text-sm', className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
