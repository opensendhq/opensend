import { DESIGN_SYSTEM_ASK_REPLIES, DESIGN_SYSTEM_ASK_TOPICS } from '@/constants/design-system-ask'
import type { DesignSystemAskReply } from '@/types/types/design-system-ask'

export const designSystemAskReplyFor = (prompt: string): DesignSystemAskReply => {
  const asked = prompt.toLowerCase()
  const topic = DESIGN_SYSTEM_ASK_TOPICS.find((candidate) =>
    candidate.words.some((word) => asked.includes(word)),
  )
  return topic?.reply ?? DESIGN_SYSTEM_ASK_REPLIES.FALLBACK
}

export const designSystemAskReplyOf = (id: string): DesignSystemAskReply =>
  DESIGN_SYSTEM_ASK_TOPICS.find((topic) => topic.reply === id)?.reply ??
  DESIGN_SYSTEM_ASK_REPLIES.FALLBACK
