import type { MarkdownAssistant } from '@/types/interfaces/markdown'

export const MARKDOWN_EXTENSION: string = '.md'

export const MARKDOWN_TRAILING_SLASHES: RegExp = /\/+$/

export const MARKDOWN_BLOB_TYPE: string = 'text/markdown;charset=utf-8'

export const MARKDOWN_MIME: string = 'text/markdown'

export const MARKDOWN_ASSISTANT_PARAM: string = 'q'

export const MARKDOWN_NEW_TAB: string = '_blank'

export const MARKDOWN_NEW_TAB_FEATURES: string = 'noopener,noreferrer'

export const MARKDOWN_ASSISTANTS: MarkdownAssistant[] = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/', mark: 'chatgpt' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new', mark: 'claude' },
  { id: 'perplexity', name: 'Perplexity', url: 'https://www.perplexity.ai/search', mark: 'perplexity' },
]
