import {
  DASHBOARD_DESIGN_BODY_WRAPPER,
  DASHBOARD_DESIGN_BODY_WRAPPER_PATH,
  DASHBOARD_DESIGN_BODY_WRAPPER_STYLE,
  DASHBOARD_DESIGN_STYLE_ATTRIBUTE,
  DASHBOARD_DESIGN_TABLE_TAG,
} from '@/constants/dashboard-design-studio'

const onlyChild = (element: Element | null, tag: string): Element | null => {
  if (!element || element.children.length !== 1) return null
  const [child] = [...element.children]
  return child?.tagName === tag ? child : null
}

const wrapperCell = (table: Element, ground: string): HTMLElement | null => {
  if (table.tagName !== DASHBOARD_DESIGN_TABLE_TAG) return null
  if (table.attributes.length !== DASHBOARD_DESIGN_BODY_WRAPPER.length) return null
  const ours = DASHBOARD_DESIGN_BODY_WRAPPER.every(
    ({ name, value }) => table.getAttribute(name)?.toLowerCase() === value,
  )
  if (!ours) return null
  const cell = DASHBOARD_DESIGN_BODY_WRAPPER_PATH.reduce<Element | null>(
    (parent, tag) => onlyChild(parent, tag),
    table,
  )
  if (!(cell instanceof HTMLElement)) return null
  if ([...cell.attributes].some((attribute) => attribute.name !== DASHBOARD_DESIGN_STYLE_ATTRIBUTE)) {
    return null
  }
  const declared = Array.from(cell.style)
  const plain = declared.every((property) => property === DASHBOARD_DESIGN_BODY_WRAPPER_STYLE)
  const sameGround = declared.length === 0 || cell.style.backgroundColor === ground
  return plain && sameGround ? cell : null
}

export const unwrapBodyTable = (body: HTMLElement): void => {
  const ground = body.style.backgroundColor
  for (const child of body.children) {
    const cell = wrapperCell(child, ground)
    if (!cell) continue
    child.replaceWith(...cell.childNodes)
    return
  }
}
