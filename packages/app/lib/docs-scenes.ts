import { DOCS_SCENE_SCROLL_MARGIN } from '@/constants/docs-scenes'

export const docsSceneScrollTop = (frame: HTMLElement, marked: HTMLElement): number => {
  const top = marked.getBoundingClientRect().top - frame.getBoundingClientRect().top + frame.scrollTop
  const bottom = top + marked.offsetHeight
  const room = frame.clientHeight - DOCS_SCENE_SCROLL_MARGIN
  const shown =
    top >= frame.scrollTop + DOCS_SCENE_SCROLL_MARGIN && bottom <= frame.scrollTop + room
  if (shown) return frame.scrollTop
  return Math.max(0, Math.min(top - DOCS_SCENE_SCROLL_MARGIN, bottom - room))
}
