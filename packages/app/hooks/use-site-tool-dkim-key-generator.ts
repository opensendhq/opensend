import { DKIM_KEY_TYPES, DKIM_SELECTORS } from '@/constants/dkim-key'
import {
  SITE_TOOL_DKIM_EXAMPLES,
  SITE_TOOL_DKIM_FIELDS,
  SITE_TOOL_DKIM_TYPE_PARAM,
} from '@/constants/site-tool-dkim-key-generator'
import { useSiteToolChoice } from '@/hooks/use-site-tool-choice'
import { dkimNamesOf, makeDkimKey } from '@/lib/dkim-key'
import type { DkimNames } from '@/types/interfaces/dkim-key'
import type {
  SiteToolDkimMade,
  SiteToolDkimState,
} from '@/types/interfaces/site-tool-dkim-key-generator'
import type { DkimKeyError, DkimKeyType } from '@/types/types/dkim-key'
import type { SiteToolDkimField } from '@/types/types/site-tool-dkim-key-generator'
import { valuesOf } from '@repo/api/constants/sets'
import { useState } from 'react'

export function useSiteToolDkimKeyGenerator(): SiteToolDkimState {
  const [type, chooseType] = useSiteToolChoice<DkimKeyType>(
    SITE_TOOL_DKIM_TYPE_PARAM,
    valuesOf(DKIM_KEY_TYPES),
    DKIM_KEY_TYPES.RSA_2048,
  )
  const [domain, setDomain] = useState('')
  const [typedSelector, setTypedSelector] = useState<string | null>(null)
  const [left, setLeft] = useState<SiteToolDkimField[]>([])
  const [making, setMaking] = useState(false)
  const [made, setMade] = useState<SiteToolDkimMade | null>(null)
  const [error, setError] = useState<DkimKeyError | null>(null)

  const selector = typedSelector ?? DKIM_SELECTORS[type]
  const read = dkimNamesOf(domain, selector)

  const make = async (wanted: DkimKeyType, names: DkimNames) => {
    setMaking(true)
    setError(null)
    const result = await makeDkimKey(wanted, globalThis.crypto?.subtle)
    const { key } = result
    if (key) setMade((before) => ({ key, names, count: (before?.count ?? 0) + 1 }))
    setError(result.error)
    setMaking(false)
  }

  return {
    type,
    domain,
    selector,
    domainError: left.includes(SITE_TOOL_DKIM_FIELDS.DOMAIN) ? read.domainError : null,
    selectorError: left.includes(SITE_TOOL_DKIM_FIELDS.SELECTOR) ? read.selectorError : null,
    error,
    making,
    made,
    changed:
      made !== null &&
      !making &&
      (read.names?.full !== made.names.full || type !== made.key.type),
    onType: (next) => {
      setError(null)
      chooseType(next)
    },
    onDomain: setDomain,
    onSelector: setTypedSelector,
    onLeave: (field) => {
      const typed = field === SITE_TOOL_DKIM_FIELDS.DOMAIN ? domain : selector
      if (typed.trim()) setLeft((before) => [...new Set([...before, field])])
    },
    onMake: () => {
      if (!read.names) {
        setLeft([SITE_TOOL_DKIM_FIELDS.DOMAIN, SITE_TOOL_DKIM_FIELDS.SELECTOR])
        return read.domainError ? SITE_TOOL_DKIM_FIELDS.DOMAIN : SITE_TOOL_DKIM_FIELDS.SELECTOR
      }
      if (!making) void make(type, read.names)
      return null
    },
    onExample: (id) => {
      const example = SITE_TOOL_DKIM_EXAMPLES.find((entry) => entry.id === id)
      if (!example || making) return
      const { names } = dkimNamesOf(example.domain, DKIM_SELECTORS[example.type])
      setDomain(example.domain)
      setTypedSelector(null)
      chooseType(example.type)
      if (names) void make(example.type, names)
    },
  }
}
