import { DASHBOARD_DESIGN_CONVERT_ORDER } from '@/constants/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_ADDRESS_EMPTY,
  DASHBOARD_DESIGN_ADDRESS_FULL,
  DASHBOARD_DESIGN_ADDRESS_LONG,
  DASHBOARD_DESIGN_ADDRESS_PART,
  DASHBOARD_DESIGN_ADDRESS_SCHEME,
  DASHBOARD_DESIGN_FIELD_DETAILS,
  DASHBOARD_DESIGN_FIELD_PLACEHOLDERS,
  DASHBOARD_DESIGN_SLOT_CLOSE,
  DASHBOARD_DESIGN_SLOT_OPEN,
  DASHBOARD_DESIGN_VARIABLES_HEADING,
} from '@/constants/dashboard-design-panels-inspector'
import {
  designBlockAt,
  designFits,
  designIsContainer,
  designNewBlock,
  designParentPath,
} from '@/lib/dashboard-design'
import type { DashboardDesignNamedField } from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignPath } from '@/types/types/dashboard-design'
import type {
  DashboardDesignFieldName,
  DashboardDesignFieldValue,
} from '@/types/types/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_KIND_FIELDS,
  DASHBOARD_DESIGN_URL_MAX,
  DASHBOARD_DESIGN_URL_SCHEMES,
  DASHBOARD_DESIGN_WHOLE_SLOT,
} from '@repo/api/constants/dashboard-design'
import { DASHBOARD_SLOT } from '@repo/api/constants/dashboard-emails'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'
import { createContext } from 'react'

export const DashboardDesignVariablesHeadingContext = createContext<string>(
  DASHBOARD_DESIGN_VARIABLES_HEADING,
)

export const designAncestors = (
  body: readonly DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignBlock[] => {
  const trail: DashboardDesignBlock[] = []
  let siblings = body
  for (const step of path.slice(0, -1)) {
    const parent = siblings[step]
    if (!parent) break
    trail.push(parent)
    siblings = parent.children ?? []
  }
  return trail
}

const isFieldName = (name: string): name is DashboardDesignFieldName =>
  Object.hasOwn(DASHBOARD_DESIGN_FIELD_DETAILS, name)

export const designFieldsOf = (kind: DashboardDesignKind): DashboardDesignNamedField[] =>
  DASHBOARD_DESIGN_KIND_FIELDS[kind].flatMap((name) => {
    const field = isFieldName(name) ? DASHBOARD_DESIGN_FIELD_DETAILS[name] : undefined
    if (!field || !isFieldName(name)) return []
    const placeholder = DASHBOARD_DESIGN_FIELD_PLACEHOLDERS[kind]?.[name] ?? field.placeholder
    return [{ name, field: placeholder === undefined ? field : { ...field, placeholder } }]
  })

export const designWithField = (
  block: DashboardDesignBlock,
  name: DashboardDesignFieldName,
  next: DashboardDesignFieldValue,
): DashboardDesignBlock => {
  const copy: DashboardDesignBlock = { ...block }
  if (next === undefined || next === '') delete copy[name]
  else Object.assign(copy, { [name]: next })
  return copy
}

export const designConvertKinds = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignKind[] => {
  const block = designBlockAt(body, path)
  if (!block || !DASHBOARD_DESIGN_CONVERT_ORDER.includes(block.kind)) return []
  const parentPath = designParentPath(path)
  const parent = parentPath ? (designBlockAt(body, parentPath)?.kind ?? null) : null
  const container = designIsContainer(block.kind)
  return DASHBOARD_DESIGN_CONVERT_ORDER.filter(
    (kind) =>
      designIsContainer(kind) === container &&
      designFits(parent, kind) &&
      (block.children ?? []).every((child) => designFits(kind, child.kind)),
  )
}

export const designConverted = (
  current: DashboardDesignBlock,
  kind: DashboardDesignKind,
): DashboardDesignBlock => {
  const kept = Object.fromEntries(
    DASHBOARD_DESIGN_KIND_FIELDS[kind].flatMap((name) =>
      current[name] === undefined ? [] : [[name, current[name]]],
    ),
  )
  return {
    ...designNewBlock(kind),
    ...kept,
    id: current.id,
    ...(current.align ? { align: current.align } : {}),
    ...(current.style ? { style: current.style } : {}),
    ...(current.className ? { className: current.className } : {}),
    ...(current.only ? { only: current.only } : {}),
    ...(current.phone ? { phone: current.phone } : {}),
    ...(current.dark ? { dark: current.dark } : {}),
  }
}

const parsedUrl = (value: string): URL | null => {
  try {
    return new URL(value)
  } catch {
    return null
  }
}

export const designAddressProblem = (text: string): string | null => {
  const value = text.trim()
  if (!value) return DASHBOARD_DESIGN_ADDRESS_EMPTY
  if (value.length > DASHBOARD_DESIGN_URL_MAX) return DASHBOARD_DESIGN_ADDRESS_LONG
  if (DASHBOARD_DESIGN_WHOLE_SLOT.test(value)) return null
  if (value.match(DASHBOARD_SLOT)) return DASHBOARD_DESIGN_ADDRESS_PART
  const url = parsedUrl(value)
  if (!url) return DASHBOARD_DESIGN_ADDRESS_FULL
  return DASHBOARD_DESIGN_URL_SCHEMES.includes(url.protocol)
    ? null
    : DASHBOARD_DESIGN_ADDRESS_SCHEME
}

export const designSlotOf = (name: string): string =>
  `${DASHBOARD_DESIGN_SLOT_OPEN}${name}${DASHBOARD_DESIGN_SLOT_CLOSE}`

export const designTextWithSlot = (text: string, name: string, from: number, to: number): string =>
  `${text.slice(0, from)}${designSlotOf(name)}${text.slice(to)}`
