import { dotnetLanguage } from '#api/lib/sdk-languages/dotnet'
import { goLanguage } from '#api/lib/sdk-languages/go'
import { javaLanguage } from '#api/lib/sdk-languages/java'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { phpLanguage } from '#api/lib/sdk-languages/php'
import { pythonLanguage } from '#api/lib/sdk-languages/python'
import { rubyLanguage } from '#api/lib/sdk-languages/ruby'
import { rustLanguage } from '#api/lib/sdk-languages/rust'
import type { DashboardDocsLanguages } from '#api/types/interfaces/dashboard-docs'
import type { SdkFile, SdkLanguage, SdkModel } from '#api/types/interfaces/sdk-languages'

export const sdkLanguages = (): SdkLanguage[] => [
  pythonLanguage,
  rubyLanguage,
  goLanguage,
  phpLanguage,
  javaLanguage,
  dotnetLanguage,
  rustLanguage,
]

export const sdkLanguageFacts = (): DashboardDocsLanguages => ({
  python: pythonLanguage.facts(),
  ruby: rubyLanguage.facts(),
  go: goLanguage.facts(),
  php: phpLanguage.facts(),
  java: javaLanguage.facts(),
  dotnet: dotnetLanguage.facts(),
  rust: rustLanguage.facts(),
})

export const sdkLanguageFiles = (model: SdkModel = sdkModel()): SdkFile[] =>
  sdkLanguages().flatMap((language) => language.files(model))
