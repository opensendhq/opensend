import { CheckCircle, CircleDashed, Info, Warning, WarningCircle } from '@phosphor-icons/react'
import { PixelLoader } from '#ui/components/pixel-loader'
import {
  TOAST_ACTION_BUTTON_CLASS,
  TOAST_CLOSE_BUTTON_CLASS,
  TOAST_DURATION_MS,
  TOAST_ICON,
  TOAST_STACK_GAP_PX,
} from '#ui/constants/ui'
import { Toaster as SonnerToaster } from 'sonner'
import type { CSSProperties } from 'react'

export const Toaster = () => {
  return (
    <SonnerToaster
      position="top-center"
      gap={TOAST_STACK_GAP_PX}
      duration={TOAST_DURATION_MS}
      closeButton
      style={{ '--width': 'min(24rem, calc(100vw - 2rem))' } as CSSProperties}
      icons={{
        success: <CheckCircle className={`${TOAST_ICON} text-[#36B981]`} />,
        error: <WarningCircle className={`${TOAST_ICON} text-logout`} />,
        warning: <Warning className={`${TOAST_ICON} text-[#E9A23B]`} />,
        info: <Info className={`${TOAST_ICON} text-[#5767fb]`} />,
        loading: (
          <>
            <CircleDashed className={`${TOAST_ICON} text-muted-foreground`} />
            <span className="absolute inset-y-0 inset-e-[18px] flex items-center">
              <PixelLoader className={`${TOAST_ICON} text-muted-foreground`} />
            </span>
          </>
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          default:
            'inset-x-0 mx-auto flex w-full select-none max-w-[var(--width)] max-[601px]:mx-0 max-[601px]:max-w-none items-start gap-2.5 rounded-xl border px-3.5 py-3 bg-panelLight dark:bg-panelDark shadow-[0_8px_32px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)] data-[expanded=false]:data-[front=false]:*:opacity-0',
          loading: 'pe-12!',
          icon: 'order-first mt-0.5 flex shrink-0 items-center',
          loader: 'static! transform-none! flex shrink-0 items-center data-[visible=false]:hidden',
          content: 'flex min-w-0 flex-1 flex-col gap-0.5',
          title: 'text-foreground text-sm font-medium leading-5',
          description: 'text-muted-foreground text-xs leading-4',
          actionButton: TOAST_ACTION_BUTTON_CLASS,
          cancelButton:
            'shrink-0 cursor-pointer self-center rounded-lg border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-hover hover:bg-accent hover:text-foreground',
          closeButton: TOAST_CLOSE_BUTTON_CLASS,
        },
      }}
    />
  )
}
