import { BOUNCE_MOST_CHARACTERS } from '@/constants/bounce-decoder'
import { BOUNCE_DECODER_EXAMPLES } from '@/constants/site-tool-bounce-decoder'
import { decodeBounce } from '@/lib/bounce-decoder'
import type { BounceDecoderState } from '@/types/interfaces/site-tool-bounce-decoder'
import { useDeferredValue, useMemo, useState } from 'react'

export function useSiteToolBounceDecoder(): BounceDecoderState {
  const [text, setText] = useState('')
  const [cut, setCut] = useState(false)
  const settled = useDeferredValue(text)
  const answer = useMemo(() => decodeBounce(settled), [settled])

  const onText = (next: string) => {
    setCut(next.length > BOUNCE_MOST_CHARACTERS)
    setText(next.slice(0, BOUNCE_MOST_CHARACTERS))
  }

  return {
    text,
    cut,
    answer,
    onText,
    onExample: (id) =>
      onText(BOUNCE_DECODER_EXAMPLES.find((example) => example.id === id)?.text ?? ''),
    onClear: () => onText(''),
  }
}
