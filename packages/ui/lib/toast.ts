import { toast as sonnerToast } from 'sonner'
import type { ReactNode } from 'react'
import type { ToastDetails, ToastFn, ToastPromiseData } from '#ui/types/types/lib'

const kinds = (duration?: number) => {
  const notifying =
    (notify: ToastFn) =>
    (message: ReactNode, details: ToastDetails) =>
      notify(message, duration === undefined ? details : { ...details, duration })
  return {
    success: notifying(sonnerToast.success),
    error: notifying(sonnerToast.error),
    warning: notifying(sonnerToast.warning),
    info: notifying(sonnerToast.info),
  }
}

export const toast = {
  ...kinds(),
  loading: (message: ReactNode, details: ToastDetails) => sonnerToast.loading(message, details),
  promise: <T>(promise: Promise<T> | (() => Promise<T>), data: ToastPromiseData<T>) =>
    sonnerToast.promise(promise, data),
  whileUndoable: (windowMs: number) => kinds(windowMs),
  untilDismissed: kinds(Number.POSITIVE_INFINITY),
  custom: sonnerToast.custom,
  dismiss: sonnerToast.dismiss,
}
