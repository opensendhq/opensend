import { DNS_HELPER_BLANK, DNS_HELPER_FIELDS, DNS_HELPER_TEXT_LIMIT } from '@/constants/dns-helper'
import { DNS_HELPER_EXAMPLES } from '@/constants/site-tool-dns-record-helper'
import { SITE_TOOL_PROVIDER_PARAM } from '@/constants/site-tools'
import { dnsHelperAnswer, dnsHelperProviderOf, dnsHelperRead } from '@/lib/dns-helper'
import { dnsHelperRowOf } from '@/lib/dns-helper-row'
import { dnsHelperTypeFor } from '@/lib/dns-helper-value'
import type { DnsHelper, DnsHelperTexts } from '@/types/interfaces/site-tool-dns-record-helper'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

export function useSiteToolDnsRecordHelper(): DnsHelper {
  const hydrated = useHydrated()
  const [params, setParams] = useSearchParams()
  const [texts, setTexts] = useState<DnsHelperTexts>(DNS_HELPER_BLANK)
  const provider = dnsHelperProviderOf(hydrated ? params.get(SITE_TOOL_PROVIDER_PARAM) : null)
  const reading = useMemo(() => dnsHelperRead(texts), [texts])
  const answer = useMemo(() => {
    const whole = !reading.missing && Object.keys(reading.troubles).length === 0
    return provider && whole ? dnsHelperAnswer(reading, provider) : null
  }, [provider, reading])

  const setProvider = (id: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set(SITE_TOOL_PROVIDER_PARAM, id)
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  return {
    texts,
    reading,
    provider,
    answer,
    begun: Object.values(DNS_HELPER_FIELDS).some((field: keyof DnsHelperTexts) => texts[field]),
    setType: (type) => setTexts((held) => ({ ...held, type })),
    setText: (field, text) =>
      setTexts((held) => {
        const next = { ...held, [field]: text.slice(0, DNS_HELPER_TEXT_LIMIT + 1) }
        return field === DNS_HELPER_FIELDS.VALUE
          ? { ...next, type: dnsHelperTypeFor(next.value, held.type) }
          : next
      }),
    setProvider,
    pasteRow: (text) => {
      const row = dnsHelperRowOf(text)
      if (!row) return false
      setTexts((held) => ({
        ...held,
        type: row.type || held.type,
        host: row.host || held.host,
        value: row.value,
        priority: row.priority,
      }))
      return true
    },
    pickExample: (id) => {
      const example = DNS_HELPER_EXAMPLES.find((entry) => entry.id === id)
      if (!example) return
      setTexts(example.texts)
      if (!provider) setProvider(example.provider)
    },
    clear: () => setTexts(DNS_HELPER_BLANK),
  }
}
