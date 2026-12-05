export interface ShortcutListItem {
  id: string
  label: string
  keys: string | string[]
}

export interface ShortcutListSection {
  id: string
  title: string
  items: ShortcutListItem[]
}

export interface ShortcutListProps {
  sections: ShortcutListSection[]
  className?: string
}
