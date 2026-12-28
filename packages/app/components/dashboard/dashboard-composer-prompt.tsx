import type { DashboardComposerPromptProps } from '@/types/interfaces/dashboard-composer'
import { DASHBOARD_WRITING_PROMPT_MAX } from '@repo/api/constants/dashboard-inbox-agent'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { Hint } from '@repo/ui/components/hint'
import { X } from '@phosphor-icons/react'
import { useState } from 'react'

export function DashboardComposerPrompt({
  busy,
  disabled,
  onWrite,
  onClose,
}: DashboardComposerPromptProps) {
  const [prompt, setPrompt] = useState('')
  const ready = prompt.trim() !== '' && !busy && !disabled

  const write = async () => {
    if (!ready) return
    if (await onWrite(prompt.trim())) onClose()
  }

  return (
    <div className="flex items-center gap-2" data-demo="composer-prompt">
      <Input
        size="sm"
        autoFocus
        value={prompt}
        maxLength={DASHBOARD_WRITING_PROMPT_MAX}
        onChange={(event) => setPrompt(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
          event.preventDefault()
          event.stopPropagation()
          void write()
        }}
        aria-label={m['dashboard.composer.prompt']()}
        placeholder={m['dashboard.composer.promptPlaceholder']()}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        isLoading={busy}
        disabled={!ready}
        onClick={() => void write()}
      >
        {m['dashboard.composer.writeIt']()}
      </Button>
      <Hint label={busy ? m['common.actions.cancel']() : m['common.actions.close']()}>
        <Button
          type="button"
          size="iconSmall"
          variant="ghost"
          aria-label={busy ? m['common.actions.cancel']() : m['common.actions.close']()}
          onClick={onClose}
        >
          <X />
        </Button>
      </Hint>
    </div>
  )
}
