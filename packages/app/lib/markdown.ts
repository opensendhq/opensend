import {
  MARKDOWN_ASSISTANT_PARAM,
  MARKDOWN_EXTENSION,
  MARKDOWN_MIME,
  MARKDOWN_TRAILING_SLASHES,
} from '@/constants/markdown'
import type { MarkdownAssistant } from '@/types/interfaces/markdown'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { MetaDescriptor } from 'react-router'

export const markdownPathOf = (pathname: string): string => {
  const path = pathname.replace(MARKDOWN_TRAILING_SLASHES, '')
  return path === '' ? APP_PATHS.HOME_MARKDOWN : `${path}${MARKDOWN_EXTENSION}`
}

export const markdownAssistantUrl = (assistant: MarkdownAssistant, prompt: string): string => {
  const url = new URL(assistant.url)
  url.searchParams.set(MARKDOWN_ASSISTANT_PARAM, prompt)
  return url.toString()
}

export const markdownAlternate = (pathname: string): MetaDescriptor => ({
  tagName: 'link',
  rel: 'alternate',
  type: MARKDOWN_MIME,
  href: markdownPathOf(pathname),
})
