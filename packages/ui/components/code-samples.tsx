import type { CodeSamplesProps } from '#ui/types/interfaces/ui'
import { useCodeSampleLanguage } from '#ui/hooks/use-code-sample-language'
import { CODE_SAMPLE_OPTIONS } from '#ui/constants/code-samples'
import { CodeTabList } from '#ui/components/code-tab-list'
import { CopyButton } from '#ui/components/copy-button'
import { CodeFigure } from '#ui/components/code-figure'
import { m } from '@repo/messages/paraglide/messages'

export function CodeSamples({ samples, className }: CodeSamplesProps) {
  const { current, choose } = useCodeSampleLanguage(samples)
  if (!current) return null

  const option = CODE_SAMPLE_OPTIONS[current.language]
  const items = samples.map((sample) => ({
    value: sample.language,
    label: CODE_SAMPLE_OPTIONS[sample.language].label,
    mark: CODE_SAMPLE_OPTIONS[sample.language].mark,
  }))

  return (
    <CodeFigure
      code={current.code}
      language={option.highlight}
      className={className}
      tabbed
      caption={
        <CodeTabList
          items={items}
          value={current.language}
          onValueChange={choose}
          label={m['app.docBlocks.language']()}
        />
      }
      actions={
        <CopyButton
          value={current.code}
          label={m['app.docBlocks.copyLabel']({ label: option.label })}
        />
      }
    />
  )
}
