import {
  MAIL_HEADINGS,
  MAIL_KEPT_ATTRIBUTES,
  MAIL_LINK_DEFAULT,
  MAIL_PICTURE_MARK,
  MAIL_PICTURE_NODE,
  MAIL_PICTURE_SELECTOR,
  MAIL_PICTURE_STYLE,
} from '@/constants/dashboard-mail-editor'
import { mailLinkOf } from '@/lib/mail-writing'
import type { MailEditorSetup, MailPictureOptions } from '@/types/interfaces/dashboard-mail-editor'
import { mergeAttributes, Node } from '@tiptap/core'
import type { Extensions } from '@tiptap/core'
import { Placeholder } from '@tiptap/extensions'
import { StarterKit } from '@tiptap/starter-kit'

export const contentIdOf = (source: unknown): string =>
  typeof source === 'string' && source.startsWith(MAIL_PICTURE_MARK)
    ? source.slice(MAIL_PICTURE_MARK.length)
    : ''

const mailPicture = Node.create<MailPictureOptions>({
  name: MAIL_PICTURE_NODE,
  group: 'inline',
  inline: true,
  draggable: true,
  addOptions: () => ({ sourceOf: () => null }),
  addAttributes: () => ({ src: { default: null }, alt: { default: null } }),
  parseHTML: () => [{ tag: MAIL_PICTURE_SELECTOR }],
  renderHTML: ({ HTMLAttributes }) => [
    'img',
    mergeAttributes(HTMLAttributes, { style: MAIL_PICTURE_STYLE }),
  ],
  addNodeView() {
    return ({ node }) => {
      const picture = document.createElement('img')
      const contentId = contentIdOf(node.attrs.src)
      picture.alt = typeof node.attrs.alt === 'string' ? node.attrs.alt : ''
      picture.dataset.contentId = contentId
      const source = this.options.sourceOf(contentId)
      if (source) picture.src = source
      return { dom: picture }
    }
  },
})

const mailKit = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) => {
      const kept = MAIL_KEPT_ATTRIBUTES[extension.name]
      return kept ? extension.extend({ addAttributes: () => kept }) : extension
    })
  },
})

export const mailExtensions = ({ placeholder, sourceOf }: MailEditorSetup): Extensions => [
  mailKit.configure({
    heading: MAIL_HEADINGS,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: MAIL_LINK_DEFAULT,
      HTMLAttributes: { target: null, rel: null, class: null },
      isAllowedUri: (href) => mailLinkOf(href) !== null,
    },
    trailingNode: false,
  }),
  Placeholder.configure({ placeholder }),
  mailPicture.configure({ sourceOf }),
]
