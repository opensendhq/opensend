import type { DashboardComposerFormProps } from '@/types/interfaces/dashboard-composer'
import { DashboardComposerDesigned } from '@/components/dashboard/dashboard-composer-designed'
import { DashboardComposerForwarded } from '@/components/dashboard/dashboard-composer-forwarded'
import { DashboardComposerNotices } from '@/components/dashboard/dashboard-composer-notices'
import { DashboardComposerFooter } from '@/components/dashboard/dashboard-composer-footer'
import { DashboardComposerPeople } from '@/components/dashboard/dashboard-composer-people'
import { DashboardComposerPrompt } from '@/components/dashboard/dashboard-composer-prompt'
import {
  DASHBOARD_COMPOSER_FIELD_CLASS,
  DASHBOARD_LETTER_PARTS,
  DASHBOARD_RECIPIENT_FIELDS,
  DASHBOARD_RECIPIENT_LABELS,
} from '@/constants/dashboard-composer'
import type { DashboardRecipientField } from '@/types/types/dashboard-composer'
import { DashboardComposerFiles } from '@/components/dashboard/dashboard-composer-files'
import { DashboardComposerRow } from '@/components/dashboard/dashboard-composer-row'
import { DashboardMailEditor } from '@/components/dashboard/dashboard-mail-editor'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { filesListed, strayAnswer } from '@/lib/dashboard-thread-email'
import { isOwnPicture } from '@/lib/dashboard-letters'
import { DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { inboxSenderOf } from '@repo/api/thread-people'
import { m } from '@repo/messages/paraglide/messages'
import { NOTICE_TEXT_CLASS, STATUS_TONES } from '@repo/ui/constants/ui'
import { bareAddressOf } from '@repo/api/mail-address'
import { FieldError } from '@repo/ui/components/field'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Input } from '@repo/ui/components/input'
import { htmlOfText } from '@/lib/mail-writing'
import { useEffect, useId, useState } from 'react'

export function DashboardComposerForm({
  inbox,
  start,
  answered,
  composer,
}: DashboardComposerFormProps) {
  const { form, editor, kind, letter, typed, problem, locked, writing, send } = composer
  const [copied, setCopied] = useState<DashboardRecipientField[]>([])
  const [prompting, setPrompting] = useState(false)
  const id = useId()
  const problemId = useId()
  const { TO, CC, BCC } = DASHBOARD_RECIPIENT_FIELDS
  const { FORWARD, REPLY } = DASHBOARD_DRAFT_KINDS
  const copies = [CC, BCC]
  const misses = problem?.part === DASHBOARD_LETTER_PARTS.SUBJECT
  const stray = kind === REPLY ? strayAnswer(answered, letter) : null

  useEffect(() => {
    form.current?.scrollIntoView({ block: 'nearest' })
  }, [form])

  const isOpen = (field: DashboardRecipientField): boolean =>
    copied.includes(field) || letter[field].length > 0

  return (
    <form
      ref={form}
      className="grid scroll-my-10 grid-cols-1 gap-3 text-sm"
      data-demo="composer"
      onSubmit={(event) => {
        event.preventDefault()
        if (event.target === event.currentTarget) send()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
        if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) return
        event.preventDefault()
        send()
      }}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes('Files')) event.preventDefault()
      }}
      onDrop={(event) => {
        if (event.defaultPrevented || event.dataTransfer.files.length === 0) return
        event.preventDefault()
        if (!locked) composer.addFiles([...event.dataTransfer.files])
      }}
    >
      <div>
        <div role="status" className="not-empty:pb-3">
          <DashboardComposerNotices composer={composer} />
        </div>
        {answered && stray ? (
          <div role="status" className="pb-3">
            <Notice tone={STATUS_TONES.WARN} icon={Warning}>
              <span className={NOTICE_TEXT_CLASS}>
                {m['dashboard.composer.elsewhere']({
                  to: stray,
                  from: bareAddressOf(answered.from),
                })}
              </span>
            </Notice>
          </div>
        ) : null}
        <div className="divide-y border-b">
          <DashboardComposerRow label={m['dashboard.composer.from']()}>
            <span className="truncate" data-demo="composer-from">
              {inboxSenderOf(inbox)}
            </span>
          </DashboardComposerRow>
          <DashboardComposerPeople
            field={TO}
            values={letter.to}
            text={typed.to}
            onChange={(values, text) => composer.recipients(TO, values, text)}
            problem={problem}
            problemId={problemId}
            disabled={locked}
            autoFocus={start.kind !== REPLY && start.letter.to.length === 0}
            trailing={copies
              .filter((field) => !isOpen(field))
              .map((field) => (
                <Button
                  key={field}
                  type="button"
                  size="tiny"
                  variant="ghost"
                  disabled={locked}
                  onClick={() => setCopied((current) => [...current, field])}
                >
                  {DASHBOARD_RECIPIENT_LABELS[field]()}
                </Button>
              ))}
          />
          {copies.filter(isOpen).map((field) => (
            <DashboardComposerPeople
              key={field}
              field={field}
              values={letter[field]}
              text={typed[field]}
              onChange={(values, text) => composer.recipients(field, values, text)}
              problem={problem}
              problemId={problemId}
              disabled={locked}
              autoFocus={copied.includes(field)}
            />
          ))}
          {kind === REPLY ? null : (
            <DashboardComposerRow label={m['dashboard.composer.subject']()} htmlFor={id}>
              <Input
                id={id}
                size="sm"
                value={letter.subject}
                maxLength={DASHBOARD_TEXT_MAX}
                disabled={locked}
                aria-invalid={misses || undefined}
                aria-describedby={misses ? problemId : undefined}
                className={DASHBOARD_COMPOSER_FIELD_CLASS}
                placeholder={m['dashboard.composer.subjectPlaceholder']()}
                onChange={(event) => composer.change({ subject: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.metaKey || event.ctrlKey) return
                  event.preventDefault()
                  editor.current?.focus()
                }}
              />
            </DashboardComposerRow>
          )}
        </div>
      </div>
      {composer.fits ? (
        <DashboardMailEditor
          ref={editor}
          value={letter.html || htmlOfText(letter.text)}
          label={m['dashboard.composer.text']()}
          placeholder={m['dashboard.composer.textPlaceholder']()}
          disabled={locked || writing}
          autoFocus={start.kind === REPLY}
          sourceOf={composer.sourceOf}
          onChange={composer.written}
          onFiles={composer.addFiles}
          onPicture={composer.addPicture}
          onSubmit={send}
        />
      ) : (
        <DashboardComposerDesigned composer={composer} />
      )}
      {kind === FORWARD ? (
        <DashboardComposerForwarded
          files={answered?.attachments}
          along={letter.withFiles}
          disabled={locked}
          onChange={(withFiles) => composer.change({ withFiles })}
        />
      ) : null}
      <DashboardComposerFiles
        files={filesListed(composer.draft?.attachments ?? [], letter.html).filter(
          ({ contentId }) => !isOwnPicture(contentId),
        )}
        coming={composer.coming.filter(({ contentId }) => contentId === null)}
        waits={composer.hold !== null}
        disabled={locked}
        onRemove={composer.removeFile}
        onDrop={composer.dropFile}
      />
      {prompting && composer.fits ? (
        <DashboardComposerPrompt
          busy={writing}
          disabled={locked}
          onWrite={composer.write}
          onClose={() => {
            composer.stopWriting()
            setPrompting(false)
            editor.current?.focus()
          }}
        />
      ) : null}
      <FieldError id={problemId} message={problem?.message} collapse />
      <DashboardComposerFooter
        composer={composer}
        prompting={prompting}
        onPrompt={() => {
          if (prompting) composer.stopWriting()
          setPrompting(!prompting)
        }}
      />
    </form>
  )
}
