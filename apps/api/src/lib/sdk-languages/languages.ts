import { goLanguage } from '#api/lib/sdk-languages/go'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { pythonLanguage } from '#api/lib/sdk-languages/python'
import { rubyLanguage } from '#api/lib/sdk-languages/ruby'
import type { DashboardDocsLanguages } from '#api/types/interfaces/dashboard-docs'
import type { SdkFile, SdkLanguage, SdkModel } from '#api/types/interfaces/sdk-languages'

export const sdkLanguages = (): SdkLanguage[] => [pythonLanguage, rubyLanguage, goLanguage]

export const sdkLanguageFacts = (): DashboardDocsLanguages => ({
  python: pythonLanguage.facts(),
  ruby: rubyLanguage.facts(),
  go: goLanguage.facts(),
})

export const sdkLanguageFiles = (model: SdkModel = sdkModel()): SdkFile[] =>
  sdkLanguages().flatMap((language) => language.files(model))
