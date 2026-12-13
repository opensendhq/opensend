import type { CodeSampleLanguages, CodeSampleOption } from '#ui/types/interfaces/code-samples'
import type { CodeSampleLanguage } from '#ui/types/types/code-samples'
import { CODE_LANGUAGES } from '#ui/constants/docs'

export const CODE_SAMPLE_LANGUAGES: CodeSampleLanguages = {
  TYPESCRIPT: 'typescript',
  PYTHON: 'python',
  RUBY: 'ruby',
  PHP: 'php',
  GO: 'go',
  JAVA: 'java',
  CSHARP: 'csharp',
  RUST: 'rust',
  CURL: 'curl',
  CLI: 'cli',
  MCP: 'mcp',
}

export const CODE_SAMPLE_OPTIONS: Record<CodeSampleLanguage, CodeSampleOption> = {
  [CODE_SAMPLE_LANGUAGES.TYPESCRIPT]: {
    label: 'TypeScript',
    mark: 'typescript',
    highlight: CODE_LANGUAGES.TS,
  },
  [CODE_SAMPLE_LANGUAGES.PYTHON]: {
    label: 'Python',
    mark: 'python',
    highlight: CODE_LANGUAGES.PYTHON,
  },
  [CODE_SAMPLE_LANGUAGES.RUBY]: { label: 'Ruby', mark: 'ruby', highlight: CODE_LANGUAGES.RUBY },
  [CODE_SAMPLE_LANGUAGES.PHP]: { label: 'PHP', mark: 'php', highlight: CODE_LANGUAGES.PHP },
  [CODE_SAMPLE_LANGUAGES.GO]: { label: 'Go', mark: 'go', highlight: CODE_LANGUAGES.GO },
  [CODE_SAMPLE_LANGUAGES.JAVA]: { label: 'Java', mark: 'java', highlight: CODE_LANGUAGES.JAVA },
  [CODE_SAMPLE_LANGUAGES.CSHARP]: {
    label: 'C#',
    mark: 'csharp',
    highlight: CODE_LANGUAGES.CSHARP,
  },
  [CODE_SAMPLE_LANGUAGES.RUST]: { label: 'Rust', mark: 'rust', highlight: CODE_LANGUAGES.RUST },
  [CODE_SAMPLE_LANGUAGES.CURL]: { label: 'cURL', mark: 'curl', highlight: CODE_LANGUAGES.BASH },
  [CODE_SAMPLE_LANGUAGES.CLI]: { label: 'CLI', mark: 'shell', highlight: CODE_LANGUAGES.BASH },
  [CODE_SAMPLE_LANGUAGES.MCP]: { label: 'MCP', mark: 'mcp', highlight: CODE_LANGUAGES.JSON },
}

export const CODE_SAMPLE_LANGUAGE_KEY: string = 'app:code-language'
