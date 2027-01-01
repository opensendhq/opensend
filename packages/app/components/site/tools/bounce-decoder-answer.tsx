import { BounceDecoderFound } from '@/components/site/tools/bounce-decoder-found'
import { BOUNCE_ANSWER_KINDS } from '@/constants/bounce-decoder'
import type { BounceDecoderPartProps } from '@/types/interfaces/site-tool-bounce-decoder'
import { ArrowUUpLeft } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmptySlot } from '@repo/ui/components/empty-slot'

export function BounceDecoderAnswer({ state }: BounceDecoderPartProps) {
  const { answer } = state

  return (
    <div aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-6">
      {answer && answer.kind !== BOUNCE_ANSWER_KINDS.NONE ? (
        <BounceDecoderFound answer={answer} />
      ) : (
        <EmptySlot
          icon={ArrowUUpLeft}
          title={
            answer
              ? m['site.tools.bounceDecoder.noneTitle']()
              : m['site.tools.bounceDecoder.emptyTitle']()
          }
          description={
            answer
              ? m['site.tools.bounceDecoder.noneLine']()
              : m['site.tools.bounceDecoder.emptyLine']()
          }
        />
      )}
    </div>
  )
}
