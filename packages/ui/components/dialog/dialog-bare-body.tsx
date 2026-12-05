import type { DialogBareBodyProps } from '#ui/types/interfaces/ui'
import { DialogDepthContext } from '#ui/components/dialog/dialog-depth-context'

export function DialogBareBody({ depth, onFormSubmit, submitForm, children }: DialogBareBodyProps) {
  return (
    <DialogDepthContext.Provider value={depth + 1}>
      {onFormSubmit ? (
        <form noValidate onSubmit={submitForm}>
          {children}
        </form>
      ) : (
        children
      )}
    </DialogDepthContext.Provider>
  )
}
