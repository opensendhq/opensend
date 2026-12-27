import {
  DASHBOARD_ASK_ATTACH_LABEL,
  DASHBOARD_ASK_DETACH_LABEL,
  DASHBOARD_ASK_FILES_HINT,
  DASHBOARD_ASK_TITLE,
} from '@/constants/dashboard-ask'
import {
  DASHBOARD_ASK_FILE_REFUSED,
  dashboardAskFileUnopened,
} from '@/constants/dashboard-ask-file-copy'
import {
  askAttachmentsOf,
  askFileAccept,
  askFileRead,
  askFilesChecked,
} from '@/lib/dashboard-ask-files'
import type { DashboardAskAttached, DashboardAskProps } from '@/types/interfaces/design-system-ask'
import { DESIGN_SYSTEM_ASK_REPLY_COMPONENTS } from '@/constants/design-system-ask-replies'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DASHBOARD_ASK_FILES_MAX } from '@repo/api/constants/dashboard-ask-files'
import { DashboardAskAnswer } from '@/components/dashboard/dashboard-ask-answer'
import { DESIGN_SYSTEM_ASK_SUGGESTIONS } from '@/constants/design-system-ask'
import type { AskHistoryEntry } from '@repo/ui/types/interfaces/ask'
import { AskPanel } from '@repo/ui/components/ask-panel'
import { m } from '@repo/messages/paraglide/messages'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import { formatBytes } from '@repo/ui/lib/files'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardAsk({
  session,
  onClose,
  autoFocus,
  context,
  page,
  attachable = false,
  suggestions = DESIGN_SYSTEM_ASK_SUGGESTIONS,
  wrapAnswer,
}: DashboardAskProps) {
  const [scoped, setScoped] = useState(true)
  const [attached, setAttached] = useState<DashboardAskAttached[]>([])
  const forget = session.forget
  const [forgetting, setForgetting] = useState<AskHistoryEntry | null>(null)
  const about = scoped ? (page ?? context) : undefined
  const messages = session.entries.map((entry) => {
    const Reply = entry.reply ? DESIGN_SYSTEM_ASK_REPLY_COMPONENTS[entry.reply] : null
    const answer = (
      <DashboardAskAnswer entry={entry} onConfirm={session.confirm} onDismiss={session.dismiss} />
    )

    return {
      id: entry.id,
      role: entry.role,
      pending: entry.pending,
      attachments: askAttachmentsOf(entry.files, entry.id),
      content: Reply ? (
        <Reply />
      ) : entry.role === ASK_ROLES.ASSISTANT ? (
        (wrapAnswer?.(entry, answer) ?? answer)
      ) : (
        entry.text
      ),
    }
  })

  const attach = async (files: File[]) => {
    const checked = askFilesChecked(files, attached)
    for (const description of checked.refused) {
      toast.error(DASHBOARD_ASK_FILE_REFUSED(), { description })
    }
    const read = await Promise.all(checked.taken.map(askFileRead))
    checked.taken.forEach((file, index) => {
      if (!read[index]) {
        toast.error(DASHBOARD_ASK_FILE_REFUSED(), {
          description: dashboardAskFileUnopened(file.name),
        })
      }
    })
    const opened = read.filter((file): file is DashboardAskAttached => file !== null)
    setAttached((current) =>
      [...current, ...opened.filter((file) => !current.some((held) => held.id === file.id))].slice(
        0,
        DASHBOARD_ASK_FILES_MAX,
      ),
    )
  }

  const taken = (): DashboardAskAttached[] => {
    const files = attached
    setAttached([])
    return files
  }

  return (
    <>
      <AskPanel
        title={DASHBOARD_ASK_TITLE()}
        placeholder={m['dashboard.ask.whatCanIDo']()}
        suggestions={suggestions}
        messages={messages}
        busy={session.busy}
        pendingLabel={m['dashboard.ask.lookingThroughYourWorkspace']()}
        sendLabel={m['dashboard.ask.send']()}
        hint={attached.length > 0 ? DASHBOARD_ASK_FILES_HINT() : undefined}
        closeLabel={m['common.actions.close']()}
        resetLabel={m['dashboard.ask.newChat']()}
        history={session.history}
        historyLabel={m['dashboard.ask.earlierChats']()}
        historyEmptyLabel={m['dashboard.ask.noEarlierChats']()}
        onHistory={(entry) => session.open(entry.id)}
        historyForgetLabel={m['dashboard.ask.forget']()}
        onHistoryForget={forget ? (entry) => setForgetting(entry) : undefined}
        context={context ? { label: context } : undefined}
        contextOn={scoped}
        contextLabel={m['dashboard.ask.useThisPageAs']()}
        onContextChange={setScoped}
        attachments={attached.map((file) => ({
          id: file.id,
          name: file.name,
          detail: formatBytes(file.size),
        }))}
        attachLabel={DASHBOARD_ASK_ATTACH_LABEL()}
        attachAccept={askFileAccept()}
        detachLabel={DASHBOARD_ASK_DETACH_LABEL()}
        onAttach={attachable ? (files) => void attach(files) : undefined}
        onDetach={(attachment) =>
          setAttached((current) => current.filter((file) => file.id !== attachment.id))
        }
        onAsk={(prompt) => {
          if (!session.busy) session.ask(prompt, about, taken())
        }}
        onSuggestion={(suggestion) => {
          if (!session.busy) session.pick(suggestion, about, taken())
        }}
        onReset={session.reset}
        onClose={onClose}
        autoFocus={autoFocus}
        className="bg-transparent"
      />
      <DashboardRemoveDialog
        open={forgetting !== null}
        onOpenChange={(open) => {
          if (!open) setForgetting(null)
        }}
        title={m['dashboard.ask.forgetThisChat']()}
        description={m['dashboard.ask.forgetChatDescription']()}
        actionLabel={m['dashboard.ask.forgetChat']()}
        busy={false}
        onConfirm={() => {
          if (forgetting && forget) forget(forgetting.id)
          setForgetting(null)
        }}
      />
    </>
  )
}
