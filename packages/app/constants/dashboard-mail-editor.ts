import type { MailMark } from '@/types/interfaces/dashboard-mail-editor'
import { m } from '@repo/messages/paraglide/messages'
import {
  ListBullets,
  ListNumbers,
  Quotes,
  TextB,
  TextItalic,
  TextUnderline,
} from '@phosphor-icons/react'
import type { Attributes } from '@tiptap/core'
import type { StarterKitOptions } from '@tiptap/starter-kit'

export const MAIL_HEADINGS: StarterKitOptions['heading'] = { levels: [1, 2, 3] }

export const MAIL_KEPT_ATTRIBUTES: Record<string, Attributes> = {
  link: { href: { default: null, parseHTML: (element) => element.getAttribute('href') } },
  codeBlock: {},
}

export const MAIL_LINK_DEFAULT: string = 'https'

export const MAIL_LINK_KEY: string = 'k'

export const MAIL_LINK_KEYS: string[] = ['mod', MAIL_LINK_KEY]

export const MAIL_LINK_SCHEMES: string[] = ['http:', 'https:', 'mailto:', 'tel:']

export const MAIL_LINK_HAS_SCHEME: RegExp = /^[a-z][a-z0-9+.-]*:/i

export const MAIL_LINK_END: RegExp = /\/$/

export const MAIL_LINK_ADDRESS: RegExp = /^[^\s@/]+@[^\s@/]+$/

export const MAIL_PICTURE_NODE: string = 'picture'

export const MAIL_PICTURE_MARK: string = 'cid:'

export const MAIL_PICTURE_PREFIX: string = 'picture-'

export const MAIL_PICTURE_SELECTOR: string = 'img[src^="cid:"]'

export const MAIL_PICTURE_TAG: string = '<img'

export const MAIL_PICTURE_SOURCE: string = 'src="cid:'

export const MAIL_PICTURE_STYLE: string = 'max-width:100%'

export const MAIL_PICTURE_TYPES: string[] = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']

export const MAIL_EMPTY_LINE: string = '<p></p>'

export const MAIL_BLANK_LINE: string = '<p><br></p>'

export const MAIL_TEXT_PARAGRAPHS: RegExp = /\n{2,}/

export const MAIL_TEXT_LINES: RegExp = /\r\n?/g

export const MAIL_TEXT_GAPS: RegExp = /\n{3,}/g

export const MAIL_ESCAPED: RegExp = /[&<>"]/g

export const MAIL_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
}

export const MAIL_TEXT_RULE: string = '---'

export const MAIL_TEXT_BULLET: string = '- '

export const MAIL_TEXT_QUOTE: string = '> '

export const MAIL_EDITABLE_TAGS: string[] = [
  'html',
  'head',
  'body',
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'a',
  'ul',
  'ol',
  'li',
  'blockquote',
  'img',
  'code',
  'pre',
  'h1',
  'h2',
  'h3',
  'hr',
]

export const MAIL_STYLED: string = '[style]:not(img), [class], [bgcolor], [align], [width]:not(img)'

export const MAIL_EDITOR_CLASS: string =
  'min-h-40 w-full text-sm leading-6 [&_.tiptap]:min-h-40 [&_.tiptap]:outline-none [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:bg-muted [&_code]:rounded [&_code]:px-1 [&_code]:font-mono [&_code]:text-caption [&_h1]:my-3 [&_h1]:text-lg [&_h1]:font-medium [&_h2]:my-3 [&_h2]:text-base [&_h2]:font-medium [&_h3]:my-3 [&_h3]:font-medium [&_hr]:my-4 [&_img]:inline-block [&_img]:max-w-full [&_li>p]:my-0 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_pre]:bg-muted [&_pre]:my-3 [&_pre]:rounded-lg [&_pre]:p-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-left [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]'

export const MAIL_MARKS: MailMark[] = [
  {
    id: 'bold',
    icon: TextB,
    label: () => m['dashboard.composer.tools.bold'](),
    keys: ['mod', 'b'],
    isOn: (editor) => editor.isActive('bold'),
    toggle: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    id: 'italic',
    icon: TextItalic,
    label: () => m['dashboard.composer.tools.italic'](),
    keys: ['mod', 'i'],
    isOn: (editor) => editor.isActive('italic'),
    toggle: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    id: 'underline',
    icon: TextUnderline,
    label: () => m['dashboard.composer.tools.underline'](),
    keys: ['mod', 'u'],
    isOn: (editor) => editor.isActive('underline'),
    toggle: (editor) => editor.chain().focus().toggleUnderline().run(),
  },
  {
    id: 'bullets',
    icon: ListBullets,
    label: () => m['dashboard.composer.tools.bullets'](),
    keys: ['mod', 'shift', '8'],
    isOn: (editor) => editor.isActive('bulletList'),
    toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'numbers',
    icon: ListNumbers,
    label: () => m['dashboard.composer.tools.numbers'](),
    keys: ['mod', 'shift', '7'],
    isOn: (editor) => editor.isActive('orderedList'),
    toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    id: 'quote',
    icon: Quotes,
    label: () => m['dashboard.composer.tools.quote'](),
    keys: ['mod', 'shift', 'b'],
    isOn: (editor) => editor.isActive('blockquote'),
    toggle: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
]
