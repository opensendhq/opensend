import type { DashboardThreadNotesProps } from '@/types/interfaces/dashboard-thread'
import { DashboardThreadNoteDialog } from '@/components/dashboard/dashboard-thread-note-dialog'
import { DashboardThreadNote } from '@/components/dashboard/dashboard-thread-note'
import type { DashboardApiThreadNote } from '@/types/types/dashboard-api'
import { DASHBOARD_NOTE_MAX } from '@repo/api/constants/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardAgo } from '@/lib/dashboard-format'
import { m } from '@repo/messages/paraglide/messages'
import { Textarea } from '@repo/ui/components/textarea'
import { Button } from '@repo/ui/components/button'
import { Note } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardThreadNotes({ thread }: DashboardThreadNotesProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const [text, setText] = useState('')
  const [doomed, setDoomed] = useState<DashboardApiThreadNote | null>(null)
  const add = useMutation(
    api.notes.create.mutationOptions({
      onSuccess: (_note, sent) => {
        void queryClient.invalidateQueries(api.threads.get.pathFilter())
        setText((current) => (current.trim() === sent.text ? '' : current))
        toast.success(m['dashboard.thread.noteAdded'](), {
          description: m['dashboard.thread.noteAddedLine'](),
        })
      },
      onError: dashboardFailed(m['dashboard.thread.noteNotAdded']()),
    }),
  )
  const ready = text.trim() !== '' && !add.isPending

  return (
    <section className="grid gap-3" data-demo="thread-notes">
      <h2 className="text-base font-medium">{m['dashboard.thread.notes']()}</h2>
      {thread.notes.length > 0 ? (
        <ul className="divide-y">
          {thread.notes.map((note) => (
            <DashboardThreadNote
              key={note.id}
              note={note}
              when={dashboardAgo(note.createdAt)}
              onDelete={() => setDoomed(note)}
            />
          ))}
        </ul>
      ) : (
        <EmptySlot
          size={EMPTY_SLOT_SIZES.COMPACT}
          icon={Note}
          title={m['dashboard.thread.noNotes']()}
          description={m['dashboard.thread.noNotesLine']()}
        />
      )}
      <form
        className="grid gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) add.mutate({ id: thread.id, text: text.trim() })
        }}
      >
        <Textarea
          rows={3}
          value={text}
          maxLength={DASHBOARD_NOTE_MAX}
          onChange={(event) => setText(event.target.value)}
          aria-label={m['dashboard.thread.newNote']()}
          placeholder={m['dashboard.thread.notePlaceholder']()}
        />
        <Button
          type="submit"
          size="sm"
          variant="outline"
          className="justify-self-start"
          disabled={!ready}
          isLoading={add.isPending}
        >
          {m['dashboard.thread.addNote']()}
        </Button>
      </form>
      <DashboardThreadNoteDialog
        threadId={thread.id}
        note={doomed}
        onClose={() => setDoomed(null)}
      />
    </section>
  )
}
