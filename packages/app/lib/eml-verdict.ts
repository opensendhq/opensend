import {
  EML_ALIGNMENTS,
  EML_DMARC,
  EML_FAIL,
  EML_PASS,
  EML_RESULT_DOMAINS,
  EML_VERDICTS,
} from '@/constants/eml'
import type { EmlResult, EmlResults } from '@/types/interfaces/eml'
import { emlAlignment, emlDomainOf } from '@/lib/eml-fields'
import type { EmlVerdict } from '@/types/types/eml'

export const emlTopResults = (checks: EmlResults[]): EmlResult[] => {
  const [top] = checks
  if (!top) return []
  const end = checks.findIndex(({ server }) => server !== top.server)
  return checks.slice(0, end === -1 ? undefined : end).flatMap(({ results }) => results)
}

export const emlResultDomain = ({ method, values }: EmlResult): string => {
  const written = (EML_RESULT_DOMAINS.get(method) ?? [])
    .map((name) => values.get(name))
    .find(Boolean)
  return written?.includes('@') ? emlDomainOf(written) : (written ?? '').toLowerCase()
}

const isFrom = (domain: string, from: string): boolean => {
  const fit = emlAlignment(from, domain)
  return fit === EML_ALIGNMENTS.SAME || fit === EML_ALIGNMENTS.RELATED
}

const isAbout = (result: EmlResult, from: string): boolean => {
  const domain = emlResultDomain(result)
  return !domain || isFrom(domain, from)
}

const standsFor = (result: EmlResult, from: string): boolean =>
  result.method !== EML_DMARC && result.result === EML_PASS && isFrom(emlResultDomain(result), from)

export const emlVerdict = (results: EmlResult[], from: string): EmlVerdict => {
  const known = results.filter(({ method }) => EML_RESULT_DOMAINS.has(method))
  const dmarc = known.find((result) => result.method === EML_DMARC && isAbout(result, from))
  if (known.length === 0) return EML_VERDICTS.MISSING
  if (dmarc?.result === EML_PASS) return EML_VERDICTS.PASSED
  if (dmarc?.result === EML_FAIL) return EML_VERDICTS.FAILED
  return known.some((result) => standsFor(result, from)) ? EML_VERDICTS.PASSED : EML_VERDICTS.OPEN
}
