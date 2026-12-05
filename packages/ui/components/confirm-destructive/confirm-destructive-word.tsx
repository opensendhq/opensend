import type { ConfirmDestructiveWordProps } from '#ui/types/interfaces/ui'
import { Check, Copy } from '@phosphor-icons/react'
import { Input } from '#ui/components/input'
import { cn } from '#ui/lib/utils'
import { m } from '@repo/messages/paraglide/messages'

export function ConfirmDestructiveWord({
  confirmWord,
  busy,
  spaced,
  inputRef,
  typed,
  setTyped,
  copied,
  copy,
  mismatch,
}: ConfirmDestructiveWordProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', spaced && 'mt-4')}>
      <div className="text-muted-foreground flex flex-wrap items-center gap-1 text-xs">
        <span>{m['app.confirmDestructive.type']()}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={
            copied
              ? m['app.confirmDestructive.copied']({ word: confirmWord })
              : m['app.confirmDestructive.copyWord']({ word: confirmWord })
          }
          className="border-border bg-muted/60 text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-medium transition-hover"
        >
          {confirmWord}
          {copied ? (
            <Check className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="text-muted-foreground size-3 shrink-0" />
          )}
        </button>
        <span>{m['app.confirmDestructive.toConfirm']()}</span>
      </div>
      <Input
        ref={inputRef}
        id="confirm-destructive"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={confirmWord}
        disabled={busy}
        aria-label={m['app.confirmDestructive.typeToConfirm']({ word: confirmWord })}
        aria-invalid={mismatch}
        className={cn(mismatch && 'border-destructive focus-visible:ring-destructive text-destructive')}
      />
    </div>
  )
}
