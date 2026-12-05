import type { CodeSample } from '#ui/types/interfaces/code-samples'
import { useLocalStorageValue } from '#ui/hooks/use-local-storage-value'
import { CODE_SAMPLE_LANGUAGE_KEY } from '#ui/constants/code-samples'
import { writeLocalStorage } from '#ui/lib/local-storage-value'

export function useCodeSampleLanguage(samples: CodeSample[]) {
  const stored = useLocalStorageValue(CODE_SAMPLE_LANGUAGE_KEY)
  const current = samples.find((sample) => sample.language === stored) ?? samples[0]

  const choose = (value: string) => {
    const picked = samples.find((sample) => sample.language === value)
    if (picked) writeLocalStorage(CODE_SAMPLE_LANGUAGE_KEY, picked.language)
  }

  return { current, choose }
}
