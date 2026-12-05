import { SELECT_PARTS } from '#ui/constants/select'
import type {
  SelectMarked,
  SelectOption,
  SelectPartProps,
  SelectSection,
} from '#ui/types/interfaces/select'
import type { SelectItemProps } from '#ui/types/interfaces/ui'
import type { SearchHaystacks } from '#ui/types/types/search'
import type { SelectPart } from '#ui/types/types/select'
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'

const partOf = (element: ReactElement): SelectPart | undefined =>
  typeof element.type === 'string' ? undefined : (element.type as SelectMarked).selectPart

export const selectTextOf = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(selectTextOf).join('')
  return isValidElement<SelectPartProps>(node) ? selectTextOf(node.props.children) : ''
}

const optionOf = (props: SelectItemProps): SelectOption => ({
  value: props.value,
  label: props.children,
  text: props.textValue ?? selectTextOf(props.children),
  description: props.description,
  about: selectTextOf(props.description),
  hint: props.hint,
  keywords: props.keywords,
  disabled: props.disabled === true,
})

export const selectContentOf = (children: ReactNode): ReactNode => {
  for (const child of Children.toArray(children)) {
    if (!isValidElement<SelectPartProps>(child)) continue
    if (partOf(child) === SELECT_PARTS.CONTENT) return child.props.children
    if (child.type === Fragment) {
      const inner = selectContentOf(child.props.children)
      if (inner !== undefined) return inner
    }
  }
  return undefined
}

export const selectSectionsOf = (children: ReactNode): SelectSection[] => {
  const sections: SelectSection[] = []
  let open: SelectSection | undefined
  const add = (option: SelectOption, into: SelectSection | undefined): void => {
    if (into) {
      into.items.push(option)
      return
    }
    if (!open) {
      open = { key: String(sections.length), items: [] }
      sections.push(open)
    }
    open.items.push(option)
  }
  const visit = (node: ReactNode, into: SelectSection | undefined): void => {
    for (const child of Children.toArray(node)) {
      if (!isValidElement<SelectPartProps>(child)) continue
      const part = partOf(child)
      if (child.type === Fragment) visit(child.props.children, into)
      else if (part === SELECT_PARTS.ITEM) add(optionOf(child.props as SelectItemProps), into)
      else if (part === SELECT_PARTS.LABEL && into) into.heading = selectTextOf(child.props.children)
      else if (part === SELECT_PARTS.SEPARATOR) open = undefined
      else if (part === SELECT_PARTS.GROUP) {
        const group: SelectSection = { key: String(sections.length), items: [] }
        sections.push(group)
        open = undefined
        visit(child.props.children, group)
      }
    }
  }
  visit(children, undefined)
  return sections.filter((section) => section.items.length > 0)
}

export const selectCount = (sections: SelectSection[]): number =>
  sections.reduce((sum, section) => sum + section.items.length, 0)

export const selectOptionOf = (sections: SelectSection[], value: string): SelectOption | undefined =>
  sections.flatMap((section) => section.items).find((option) => option.value === value)

export const selectTypedOption = (value: string, label: string, text: string): SelectOption => ({
  value,
  label,
  text,
  about: '',
  keywords: value,
  disabled: false,
})

export const selectOptionKey = (option: SelectOption): string => option.value

export const selectOptionHaystacks = (option: SelectOption): SearchHaystacks => [
  option.text,
  option.about,
  option.keywords,
  option.value,
]

export const selectOptionDisabled = (option: SelectOption): boolean => option.disabled
