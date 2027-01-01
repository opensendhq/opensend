import {
  SITE_TOOL_WEBHOOK_EXAMPLES,
  WEBHOOK_ADDRESS_LIMIT,
  WEBHOOK_FORMAT_AUTOS,
  WEBHOOK_FORMAT_CHOICES,
  WEBHOOK_FORMAT_PARAM,
  WEBHOOK_UNANSWERED,
  WEBHOOK_WAIT_MS,
} from '@/constants/site-tool-webhook-signature-checker'
import {
  WEBHOOK_BLANK,
  WEBHOOK_BODY_LIMIT,
  WEBHOOK_RANDOM_BYTES,
  WEBHOOK_STRIPE,
} from '@/constants/webhook-signature'
import { useSiteToolChoice } from '@/hooks/use-site-tool-choice'
import { hexOf } from '@/lib/site-tool-bytes'
import { webhookExampleOf } from '@/lib/webhook-example'
import { webhookAnswerOf } from '@/lib/webhook-signature'
import { webhookTestOf } from '@/lib/webhook-test'
import type { SiteToolWebhookState } from '@/types/interfaces/site-tool-webhook-signature-checker'
import type { WebhookAnswer, WebhookTest, WebhookTexts } from '@/types/interfaces/webhook-signature'
import { useEffect, useState } from 'react'

const freshRandom = (): string =>
  hexOf(crypto.getRandomValues(new Uint8Array(WEBHOOK_RANDOM_BYTES)))

export function useSiteToolWebhookSignatureChecker(): SiteToolWebhookState {
  const [asked, choose] = useSiteToolChoice(
    WEBHOOK_FORMAT_PARAM,
    WEBHOOK_FORMAT_CHOICES,
    WEBHOOK_FORMAT_AUTOS.AUTO,
  )
  const [texts, setTexts] = useState<WebhookTexts>(WEBHOOK_BLANK)
  const [address, setAddress] = useState('')
  const [answer, setAnswer] = useState<WebhookAnswer>(WEBHOOK_UNANSWERED)
  const [test, setTest] = useState<WebhookTest | null>(null)
  const [round, setRound] = useState(0)

  useEffect(() => {
    let stale = false
    const timer = window.setTimeout(async () => {
      const now = Date.now()
      const next = await webhookAnswerOf({
        ...texts,
        asked: asked === WEBHOOK_FORMAT_AUTOS.AUTO ? null : asked,
        now,
      })
      const signed = next.format
        ? await webhookTestOf({
            format: next.format,
            secret: texts.secret,
            body: texts.body,
            now,
            random: freshRandom(),
          })
        : null
      if (stale) return
      setAnswer(next)
      setTest(signed)
    }, WEBHOOK_WAIT_MS)
    return () => {
      stale = true
      window.clearTimeout(timer)
    }
  }, [texts, asked, round])

  return {
    texts,
    asked,
    answer,
    test,
    address,
    begun: Object.values(texts).some(Boolean),
    setText: (field, text) =>
      setTexts((held) => ({ ...held, [field]: text.slice(0, WEBHOOK_BODY_LIMIT + 1) })),
    setAddress: (next) => setAddress(next.slice(0, WEBHOOK_ADDRESS_LIMIT)),
    choose,
    pickExample: async (id) => {
      const example = SITE_TOOL_WEBHOOK_EXAMPLES.find((entry) => entry.id === id)
      if (!example) return
      const made = await webhookExampleOf(example, WEBHOOK_STRIPE, Date.now(), freshRandom())
      if (asked !== WEBHOOK_FORMAT_AUTOS.AUTO) choose(WEBHOOK_FORMAT_AUTOS.AUTO)
      setTexts(made)
    },
    signAgain: () => setRound((held) => held + 1),
    clear: () => setTexts(WEBHOOK_BLANK),
  }
}
