import { DashboardAskAnswer } from '@/components/dashboard/dashboard-ask-answer'
import { DESIGN_SYSTEM_ASK_SUGGESTIONS } from '@/constants/design-system-ask'
import { DESIGN_SYSTEM_ASK_REPLY_COMPONENTS } from '@/constants/design-system-ask-replies'
import type { DashboardAskProps } from '@/types/interfaces/design-system-ask'
import { AskPanel } from '@repo/ui/components/ask-panel'
import { ASK_ROLES } from '@repo/ui/constants/ask'
import type { AskAttachment } from '@repo/ui/types/interfaces/ask'
import { useState } from 'react'

export function DashboardAsk({
  session,
  onClose,
  autoFocus,
  context,
  page,
  attachable = true,
  suggestions = DESIGN_SYSTEM_ASK_SUGGESTIONS,
}: DashboardAskProps) {
  const [scoped, setScoped] = useState(true)
  const [attachments, setAttachments] = useState<AskAttachment[]>([])
  const forget = session.forget
  const about = scoped ? (page ?? context) : undefined
  const messages = session.entries.map((entry) => {
    const Reply = entry.reply ? DESIGN_SYSTEM_ASK_REPLY_COMPONENTS[entry.reply] : null

    return {
      id: entry.id,
      role: entry.role,
      pending: entry.pending,
      content: Reply ? (
        <Reply />
      ) : entry.role === ASK_ROLES.ASSISTANT ? (
        <DashboardAskAnswer entry={entry} onConfirm={session.confirm} onDismiss={session.dismiss} />
      ) : (
        entry.text
      ),
    }
  })

  return (
    <AskPanel
      title="Ask anything"
      placeholder="What can I do for you today?"
      suggestions={suggestions}
      messages={messages}
      busy={session.busy}
      pendingLabel="Looking through your workspace"
      sendLabel="Send"
      closeLabel="Close"
      resetLabel="New chat"
      history={session.history}
      historyLabel="Earlier chats"
      historyEmptyLabel="No earlier chats"
      onHistory={(entry) => session.open(entry.id)}
      historyForgetLabel="Forget"
      onHistoryForget={forget ? (entry) => forget(entry.id) : undefined}
      context={context ? { label: context } : undefined}
      contextOn={scoped}
      contextLabel="Use this page as context"
      onContextChange={setScoped}
      attachments={attachments}
      attachLabel="Attach a file"
      detachLabel="Remove"
      onAttach={
        attachable
          ? (files) =>
              setAttachments((current) => [
                ...current,
                ...files.map((file) => ({
                  id: `${file.name}-${file.lastModified}`,
                  name: file.name,
                })),
              ])
          : undefined
      }
      onDetach={(attachment) =>
        setAttachments((current) => current.filter((item) => item.id !== attachment.id))
      }
      onAsk={(prompt) => {
        setAttachments([])
        session.ask(prompt, about)
      }}
      onSuggestion={(suggestion) => session.pick(suggestion, about)}
      onReset={session.reset}
      onClose={onClose}
      autoFocus={autoFocus}
      className="bg-transparent"
    />
  )
}
