import { HTML_EMAIL_MOST } from '@/constants/html-email'
import {
  HTML_CHECKER_ERRORS,
  HTML_CHECKER_EXAMPLES,
  HTML_CHECKER_LETTER,
  HTML_CHECKER_LOOK_SHARE,
} from '@/constants/site-tool-html-email-checker'
import { htmlCheckerCheck, htmlCheckerText } from '@/lib/html-checker'
import { fileText } from '@/lib/text-bytes'
import type { HtmlEmailPlace } from '@/types/interfaces/html-email'
import type { HtmlCheckerState } from '@/types/interfaces/site-tool-html-email-checker'
import type { HtmlCheckerError } from '@/types/types/site-tool-html-email-checker'
import { useDeferredValue, useMemo, useRef, useState } from 'react'

const letterWidth = (font: string): number => {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return 0
  context.font = font
  return context.measureText(HTML_CHECKER_LETTER).width
}

const showPlace = (area: HTMLTextAreaElement, { from, to, line, column }: HtmlEmailPlace) => {
  const { font, lineHeight } = getComputedStyle(area)
  area.focus({ preventScroll: true })
  area.setSelectionRange(from, to)
  area.scrollTop =
    (line - 1) * Number.parseFloat(lineHeight) - area.clientHeight / HTML_CHECKER_LOOK_SHARE
  area.scrollLeft = (column - 1) * letterWidth(font) - area.clientWidth / HTML_CHECKER_LOOK_SHARE
  area.scrollIntoView({ block: 'nearest' })
}

export function useSiteToolHtmlEmailChecker(): HtmlCheckerState {
  const [text, setText] = useState('')
  const [failed, setFailed] = useState<HtmlCheckerError | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const settled = useDeferredValue(text)
  const check = useMemo(() => htmlCheckerCheck(settled), [settled])

  const fail = (error: HtmlCheckerError) => {
    setText('')
    setFailed(error)
  }

  const onText = (next: string) => {
    setFailed(null)
    setText(htmlCheckerText(next))
  }

  const openFile = async (file: File) => {
    if (file.size > HTML_EMAIL_MOST) {
      fail(HTML_CHECKER_ERRORS.TOO_LARGE)
      return
    }
    try {
      const read = fileText(new Uint8Array(await file.arrayBuffer()))
      if (read === null) fail(HTML_CHECKER_ERRORS.UNREADABLE)
      else onText(read)
    } catch {
      fail(HTML_CHECKER_ERRORS.UNREADABLE)
    }
  }

  return {
    ...(failed ? { error: failed, report: null } : check),
    text,
    field,
    onText,
    onFiles: ([file]) => {
      if (file) void openFile(file)
    },
    onExample: (id) =>
      onText(HTML_CHECKER_EXAMPLES.find((example) => example.id === id)?.html() ?? ''),
    onClear: () => onText(''),
    onShow: (place) => {
      if (field.current) showPlace(field.current, place)
    },
  }
}
