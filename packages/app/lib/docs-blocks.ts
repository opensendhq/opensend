import { DOCS_SCENE_SCROLL_MARGIN, DOCS_SCENE_TALL_START } from '@/constants/docs-scenes'
import type { DocsKeyed } from '@/types/interfaces/docs'
import { DOCS_HASH } from '@/constants/docs'

export const docsHashOf = (id: string): string => `${DOCS_HASH}${id}`

export const docsKeyed = <Item>(
  items: Item[],
  textOf: (item: Item) => string,
): DocsKeyed<Item>[] => {
  const seen = new Map<string, number>()
  return items.map((item) => {
    const base = textOf(item)
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return { key: count ? `${base}#${count}` : base, item }
  })
}

export const docsSceneScrollTop = (frame: HTMLElement, marked: HTMLElement): number => {
  const top =
    marked.getBoundingClientRect().top - frame.getBoundingClientRect().top + frame.scrollTop
  const bottom = top + marked.offsetHeight
  const room = frame.clientHeight - DOCS_SCENE_SCROLL_MARGIN
  const begun = top >= frame.scrollTop + DOCS_SCENE_SCROLL_MARGIN
  if (begun && bottom <= frame.scrollTop + room) return frame.scrollTop
  const tall = marked.offsetHeight > room - DOCS_SCENE_SCROLL_MARGIN
  const high = top <= frame.scrollTop + frame.clientHeight * DOCS_SCENE_TALL_START
  if (tall && begun && high) return frame.scrollTop
  return Math.max(0, Math.min(top - DOCS_SCENE_SCROLL_MARGIN, bottom - room))
}
