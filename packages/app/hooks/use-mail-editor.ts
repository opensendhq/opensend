import {
  MAIL_PICTURE_MARK,
  MAIL_PICTURE_NODE,
  MAIL_PICTURE_TYPES,
} from '@/constants/dashboard-mail-editor'
import { contentIdOf, mailExtensions } from '@/lib/mail-editor'
import { htmlWritten, textWritten } from '@/lib/mail-writing'
import type {
  MailEditorHandle,
  MailEditorOptions,
  MailEditorState,
} from '@/types/interfaces/dashboard-mail-editor'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { pastedFiles } from '@repo/ui/lib/clipboard-files'
import { Editor } from '@tiptap/core'
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useReducer,
  useRef,
  useState,
} from 'react'
import type { Ref } from 'react'

export function useMailEditor(
  {
    value,
    placeholder,
    label,
    disabled,
    autoFocus,
    sourceOf,
    onChange,
    onFiles,
    onPicture,
    onSubmit,
  }: MailEditorOptions,
  ref: Ref<MailEditorHandle> | undefined,
): MailEditorState {
  const [editor, setEditor] = useState<Editor | null>(null)
  const [, redraw] = useReducer((count: number) => count + 1, 0)
  const shown = useRef(value)
  const sourceNow = useLatestCallback(sourceOf)
  const changed = useLatestCallback(onChange)
  const submitted = useLatestCallback(onSubmit)
  const pictured = useLatestCallback(onPicture)
  const filed = useLatestCallback(onFiles)

  const taken = useLatestCallback((made: Editor, files: File[], at: number | null): boolean => {
    if (files.length === 0) return false
    const pictures = files.filter(({ type }) => MAIL_PICTURE_TYPES.includes(type))
    const others = files.filter(({ type }) => !MAIL_PICTURE_TYPES.includes(type))
    const nodes = pictures.flatMap((file) => {
      const contentId = pictured(file)
      if (!contentId) return []
      const attrs = { src: `${MAIL_PICTURE_MARK}${contentId}`, alt: file.name }
      return [{ type: MAIL_PICTURE_NODE, attrs }]
    })
    if (nodes.length > 0) {
      made
        .chain()
        .focus()
        .insertContentAt(at ?? made.state.selection.from, nodes)
        .run()
    }
    if (others.length > 0) filed(others)
    return true
  })

  const setHost = useCallback(
    (host: HTMLDivElement | null) => {
      if (!host) return
      const made: Editor = new Editor({
        element: host,
        extensions: mailExtensions({ placeholder, sourceOf: sourceNow }),
        content: shown.current,
        autofocus: autoFocus ? 'start' : false,
        editorProps: {
          attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': label },
          handleKeyDown: (_view, event) => {
            if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return false
            event.preventDefault()
            submitted()
            return true
          },
          handlePaste: (_view, event) => taken(made, pastedFiles(event.clipboardData), null),
          handleDrop: (view, event, _slice, moved) => {
            if (moved) return false
            const at = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos ?? null
            const landed = taken(made, [...(event.dataTransfer?.files ?? [])], at)
            if (landed) event.preventDefault()
            return landed
          },
        },
        onUpdate: ({ editor: current }) => {
          const html = htmlWritten(current.getHTML())
          shown.current = html
          changed({ html, text: textWritten(current.getJSON()) })
        },
        onTransaction: redraw,
      })
      setEditor(made)
      return () => {
        made.destroy()
        setEditor(null)
      }
    },
    [placeholder, label, autoFocus, sourceNow, changed, submitted, taken],
  )

  useEffect(() => {
    if (!editor || value === shown.current) return
    shown.current = value
    editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])

  useEffect(() => {
    editor?.setEditable(!disabled, false)
  }, [editor, disabled])

  useEffect(() => {
    if (!editor) return
    for (const picture of editor.view.dom.querySelectorAll<HTMLImageElement>(
      'img[data-content-id]',
    )) {
      const source = sourceOf(picture.dataset.contentId ?? '')
      if (source && picture.src !== source) picture.src = source
    }
  }, [editor, sourceOf, value])

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        editor?.commands.focus('end')
      },
      refocus: () => {
        editor?.commands.focus()
      },
      replace: (html) => {
        editor?.chain().focus().selectAll().insertContent(html).run()
      },
      dropPicture: (contentId) => {
        if (!editor) return
        const { tr, doc } = editor.state
        const places: number[] = []
        doc.descendants((node, position) => {
          if (node.type.name === MAIL_PICTURE_NODE && contentIdOf(node.attrs.src) === contentId) {
            places.push(position)
          }
        })
        if (places.length === 0) return
        for (const position of places.reverse()) tr.delete(position, position + 1)
        editor.view.dispatch(tr)
      },
    }),
    [editor],
  )

  return { editor, setHost }
}
