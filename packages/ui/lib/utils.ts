import { extendTailwindMerge } from 'tailwind-merge'
import { clsx, type ClassValue } from 'clsx'
import { COOKIE_PAIR_SPLIT } from '#ui/constants/lib'

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: { transition: [{ transition: ['hover'] }] },
    theme: {
      radius: ['control', 'control-inset', 'area', 'surface'],
      shadow: ['raised', 'overlay'],
      text: ['support', 'caption'],
    },
  },
})

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
export const getCookie = (key: string): string | null => {
  const cookies = Object.fromEntries(
    document.cookie.split('; ').map((v) => v.split(COOKIE_PAIR_SPLIT).map(decodeURIComponent)),
  )
  return cookies?.[key] ?? null
}

export const convertJsonToHtml = (json: any): string => {
  if (!json) return ''

  if (typeof json === 'string') return json
  if (typeof json === 'number' || typeof json === 'boolean') return json.toString()
  if (json === null) return ''

  if (Array.isArray(json)) {
    return json.map((item) => convertJsonToHtml(item)).join('')
  }

  if (typeof json === 'object') {
    if (json.type === 'text') {
      let text = json.text || ''

      if (json.bold) text = `<strong>${text}</strong>`
      if (json.italic) text = `<em>${text}</em>`
      if (json.underline) text = `<u>${text}</u>`
      if (json.code) text = `<code>${text}</code>`

      return text
    }

    if (json.type === 'paragraph') {
      return `<p>${convertJsonToHtml(json.children)}</p>`
    }

    if (json.type?.startsWith('heading-')) {
      const level = json.type.split('-')[1]
      return `<h${level}>${convertJsonToHtml(json.children)}</h${level}>`
    }

    if (json.type === 'bulleted-list') {
      return `<ul>${convertJsonToHtml(json.children)}</ul>`
    }

    if (json.type === 'numbered-list') {
      return `<ol>${convertJsonToHtml(json.children)}</ol>`
    }

    if (json.type === 'list-item') {
      return `<li>${convertJsonToHtml(json.children)}</li>`
    }

    if (json.type === 'link') {
      return `<a href="${json.url}">${convertJsonToHtml(json.children)}</a>`
    }

    if (json.type === 'image') {
      return `<img src="${json.url}" alt="${json.alt || ''}" />`
    }

    if (json.type === 'block-quote') {
      return `<blockquote>${convertJsonToHtml(json.children)}</blockquote>`
    }

    if (json.type === 'code-block') {
      return `<pre><code>${convertJsonToHtml(json.children)}</code></pre>`
    }

    if (json.children) {
      return convertJsonToHtml(json.children)
    }

    return Object.values(json)
      .map((value) => convertJsonToHtml(value))
      .join('')
  }

  return ''
}
