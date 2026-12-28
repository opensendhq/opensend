import type { DashboardComposerFooterProps } from '@/types/interfaces/dashboard-composer'
import { PaperPlaneTilt, Paperclip, Sparkle, Trash } from '@phosphor-icons/react'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DASHBOARD_SEND_KEYS } from '@/constants/dashboard-composer'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { useDashboardWriting } from '@/hooks/use-dashboard-writing'
import { ActionButton } from '@repo/ui/components/action-button'
import { ImagePicker } from '@repo/ui/components/image-picker'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { useRef } from 'react'

export function DashboardComposerFooter({
  composer,
  prompting,
  onPrompt,
}: DashboardComposerFooterProps) {
  const { draft, hold, state, locked, ready, mayWrite, sending } = composer
  const writes = useDashboardWriting()
  const picker = useRef<HTMLInputElement>(null)
  const shows = draft !== null || state !== SAVE_INDICATOR_STATES.SAVED

  return (
    <div className="flex flex-wrap items-center gap-2 border-t pt-3">
      <ActionButton
        type="submit"
        size="sm"
        keys={DASHBOARD_SEND_KEYS}
        bind={false}
        disabled={!ready}
        isLoading={sending}
        data-demo="composer-send"
      >
        <PaperPlaneTilt />
        {m['dashboard.composer.send']()}
      </ActionButton>
      <Hint label={m['dashboard.composer.attach']()}>
        <Button
          type="button"
          size="iconSmall"
          variant="ghost"
          aria-label={m['dashboard.composer.attach']()}
          disabled={locked}
          onClick={() => picker.current?.click()}
        >
          <Paperclip />
        </Button>
      </Hint>
      <ImagePicker
        inputRef={picker}
        accept=""
        label={m['dashboard.composer.attach']()}
        onFiles={async (files) => composer.addFiles(files)}
      />
      <Hint label={writes === false ? m['errors.dashboard.writingOff']() : undefined}>
        <span className="inline-flex">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-pressed={prompting}
            disabled={locked || !writes || !composer.fits}
            onClick={onPrompt}
          >
            <Sparkle />
            {m['dashboard.composer.writeWithAi']()}
          </Button>
        </span>
      </Hint>
      <span className="ml-auto flex items-center gap-1">
        {shows && !hold && mayWrite ? (
          <SaveIndicator
            state={state}
            hint={m['dashboard.composer.savedHint']()}
            onRetry={composer.retry}
          />
        ) : null}
        <Hint label={m['dashboard.drafts.discard']()}>
          <Button
            type="button"
            size="iconSmall"
            variant="ghost"
            aria-label={m['dashboard.drafts.discard']()}
            disabled={sending || !mayWrite}
            onClick={composer.discard}
          >
            <Trash />
          </Button>
        </Hint>
      </span>
    </div>
  )
}
