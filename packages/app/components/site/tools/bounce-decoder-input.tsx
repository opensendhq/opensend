import { SiteToolExamples } from '@/components/site/site-tool-examples'
import { BOUNCE_MOST_CHARACTERS } from '@/constants/bounce-decoder'
import { BOUNCE_DECODER_EXAMPLES } from '@/constants/site-tool-bounce-decoder'
import { homepageCount } from '@/lib/homepage-pricing'
import type { BounceDecoderPartProps } from '@/types/interfaces/site-tool-bounce-decoder'
import { m } from '@repo/messages/paraglide/messages'
import { Field } from '@repo/ui/components/field'
import { Textarea } from '@repo/ui/components/textarea'
import { useId } from 'react'

export function BounceDecoderInput({ state }: BounceDecoderPartProps) {
  const textId = useId()
  const errorId = useId()
  const count = homepageCount(BOUNCE_MOST_CHARACTERS)
  const { text, cut, onText, onExample } = state

  return (
    <>
      <Field
        label={m['site.tools.bounceDecoder.pasteLabel']()}
        htmlFor={textId}
        error={cut ? m['site.tools.bounceDecoder.cut']({ count }) : undefined}
        errorId={errorId}
        collapseError
      >
        <Textarea
          id={textId}
          rows={16}
          value={text}
          spellCheck={false}
          autoComplete="off"
          placeholder={m['site.tools.bounceDecoder.pastePlaceholder']()}
          aria-describedby={errorId}
          onChange={(event) => onText(event.target.value)}
          className="font-mono md:pointer-fine:text-xs"
        />
      </Field>
      <SiteToolExamples
        items={BOUNCE_DECODER_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))}
        onPick={onExample}
      />
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.bounceDecoder.limit']({ count })}
      </p>
    </>
  )
}
