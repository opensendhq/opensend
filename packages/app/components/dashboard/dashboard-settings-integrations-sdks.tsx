import {
  DASHBOARD_SETTINGS_SDK_DEFAULT,
  DASHBOARD_SETTINGS_SDK_SAMPLES,
} from '@/constants/dashboard-settings'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { CODE_SAMPLE_OPTIONS } from '@repo/ui/constants/code-samples'
import { useState } from 'react'

export function DashboardSettingsIntegrationsSdks() {
  const [language, setLanguage] = useState(DASHBOARD_SETTINGS_SDK_DEFAULT)
  const sample =
    DASHBOARD_SETTINGS_SDK_SAMPLES.find(
      (candidate) => candidate.language === language,
    ) ?? DASHBOARD_SETTINGS_SDK_SAMPLES[0]

  if (!sample) return null

  const option = CODE_SAMPLE_OPTIONS[sample.language]

  const pick = (value: string) => {
    const next = DASHBOARD_SETTINGS_SDK_SAMPLES.find(
      (candidate) => candidate.language === value,
    )
    if (next) setLanguage(next.language)
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <ToggleGroup
        type="single"
        variant="chip"
        size="chip"
        value={language}
        onValueChange={pick}
        aria-label="SDK language"
        className="flex-wrap justify-start gap-1.5"
      >
        {DASHBOARD_SETTINGS_SDK_SAMPLES.map((candidate) => (
          <ToggleGroupItem
            key={candidate.language}
            value={candidate.language}
            data-demo={`sdk-${candidate.language}`}
            className="gap-1.5"
          >
            <LanguageMark language={CODE_SAMPLE_OPTIONS[candidate.language].mark} />
            {CODE_SAMPLE_OPTIONS[candidate.language].label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <CodeFigure
        code={sample.code}
        language={option.highlight}
        caption={`Send an email with the ${option.label} SDK`}
        actions={
          <CopyButton
            value={sample.code}
            label={`Copy the ${option.label} sample`}
            reveal={false}
          />
        }
      />
    </div>
  )
}
