import { BRANDS_LANGUAGES } from '#ui/constants/brands-languages'
import { brandIcon } from '#ui/lib/brand-icon'
import type { LanguageIcons } from '#ui/types/interfaces/docs'

export const LANGUAGE_ICONS: LanguageIcons = {
  CURL: brandIcon(BRANDS_LANGUAGES, 'curl'),
  DOTNET: brandIcon(BRANDS_LANGUAGES, 'dotnet'),
  GO: brandIcon(BRANDS_LANGUAGES, 'go'),
  JAVA: brandIcon(BRANDS_LANGUAGES, 'java'),
  LARAVEL: brandIcon(BRANDS_LANGUAGES, 'laravel'),
  NODE: brandIcon(BRANDS_LANGUAGES, 'node'),
  PHP: brandIcon(BRANDS_LANGUAGES, 'php'),
  PYTHON: brandIcon(BRANDS_LANGUAGES, 'python'),
  RUBY: brandIcon(BRANDS_LANGUAGES, 'ruby'),
  RUST: brandIcon(BRANDS_LANGUAGES, 'rust'),
  TYPESCRIPT: brandIcon(BRANDS_LANGUAGES, 'typescript'),
}
