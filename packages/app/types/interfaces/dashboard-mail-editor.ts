import type { Editor } from '@tiptap/core'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode, Ref, RefCallback } from 'react'

export interface MailWriting {
  html: string
  text: string
}

export interface MailPictureOptions {
  sourceOf: (contentId: string) => string | null
}

export interface MailEditorSetup extends MailPictureOptions {
  placeholder: string
}

export interface MailEditorHandle {
  focus: () => void
  refocus: () => void
  replace: (html: string) => void
  dropPicture: (contentId: string) => void
}

export interface MailEditorOptions extends MailEditorSetup {
  value: string
  label: string
  disabled: boolean
  autoFocus: boolean
  onChange: (writing: MailWriting) => void
  onFiles: (files: File[]) => void
  onPicture: (file: File) => string | null
  onSubmit: () => void
}

export interface MailEditorState {
  editor: Editor | null
  setHost: RefCallback<HTMLDivElement>
}

export interface DashboardMailEditorProps extends MailEditorOptions {
  ref?: Ref<MailEditorHandle>
}

export interface DashboardMailToolbarProps {
  editor: Editor | null
  disabled: boolean
}

export interface DashboardMailLinkProps {
  editor: Editor
  disabled: boolean
}

export interface DashboardMailToolProps {
  label: string
  keys?: string | string[]
  pressed: boolean
  disabled: boolean
  onPress: () => void
  children: ReactNode
}

export interface MailMark {
  id: string
  icon: Icon
  label: () => string
  keys: string[]
  isOn: (editor: Editor) => boolean
  toggle: (editor: Editor) => void
}
