import {
  DNS_HELPER_BREAK,
  DNS_HELPER_SPACES,
  DNS_HELPER_TEXT_LIMIT,
  SPF_ALL,
  SPF_EXP,
  SPF_INCLUDE,
  SPF_IP4,
  SPF_IP4_SHAPE,
  SPF_IP6,
  SPF_IP6_SHAPE,
  SPF_LOOKUP_TERMS,
  SPF_MECHANISMS,
  SPF_MODIFIERS,
  SPF_NEEDS_DOMAIN,
  SPF_PASS,
  SPF_PTR,
  SPF_REDIRECT,
  SPF_TERM,
  SPF_TERM_SOURCES,
  SPF_VERSION,
} from '@/constants/dns-helper'
import type { SpfJoined, SpfRecord, SpfTerm } from '@/types/interfaces/site-tool-dns-record-helper'
import type { SpfTermSource } from '@/types/types/site-tool-dns-record-helper'
import { dnsHelperQuoted, dnsHelperUnescaped } from '@/lib/dns-helper-value'
import { dnsHelperPlain } from '@/lib/dns-helper-name'

const isKnown = (mark: string, name: string, sign: string, rest: string): boolean => {
  if (sign === '=') {
    const given = !SPF_MODIFIERS.includes(name) || Boolean(rest)
    return !mark && given && !SPF_MECHANISMS.includes(name)
  }
  if (!SPF_MECHANISMS.includes(name)) return false
  if (name === SPF_ALL) return !sign
  if (name === SPF_IP4) return sign === ':' && SPF_IP4_SHAPE.test(rest)
  if (name === SPF_IP6) return sign === ':' && SPF_IP6_SHAPE.test(rest)
  if (SPF_NEEDS_DOMAIN.includes(name)) return sign === ':' && Boolean(rest)
  return !sign || Boolean(rest)
}

export const spfTermOf = (text: string, source: SpfTermSource): SpfTerm => {
  const [, mark = '', word = '', sign = '', rest = ''] = SPF_TERM.exec(text) ?? []
  const name = word.toLowerCase()

  return {
    text,
    mark,
    name,
    rest,
    modifier: sign === '=',
    known: isKnown(mark, name, sign, rest),
    costs: SPF_LOOKUP_TERMS.includes(name),
    source,
  }
}

const keyOf = ({ text, mark, name }: SpfTerm): string => {
  if (name === SPF_EXP) return SPF_EXP
  const body = mark === SPF_PASS ? text.slice(mark.length) : text
  return body.includes('%') ? body : body.toLowerCase()
}

const linesIn = (text: string): string[] => {
  const lines: string[] = []
  let inside = false
  let line = ''
  for (const char of text) {
    if (char === '"') inside = !inside
    if (!DNS_HELPER_BREAK.test(char)) line += char
    else if (inside) line += ' '
    else {
      lines.push(line)
      line = ''
    }
  }
  return [...lines, line]
}

const wordsIn = (line: string): string[] =>
  (line.includes('"') ? dnsHelperQuoted(line) : dnsHelperUnescaped(line))
    .split(DNS_HELPER_SPACES)
    .filter(Boolean)

const goesOn = (word: string): boolean => spfTermOf(word, SPF_TERM_SOURCES.HELD).known

export const spfRecordsIn = (raw: string): string[][] => {
  const records: string[][] = []
  let open: string[] | null = null
  for (const line of linesIn(dnsHelperPlain(raw.slice(0, DNS_HELPER_TEXT_LIMIT)))) {
    const quoted = line.includes('"')
    const words = wordsIn(line)
    if (quoted || !goesOn(words[0] ?? '')) open = null
    for (const word of words) {
      if (word.toLowerCase() === SPF_VERSION) {
        open = []
        records.push(open)
      } else if (open) open.push(word)
    }
    if (quoted) open = null
  }
  return records
}

const recordOf = (words: string[], source: SpfTermSource): SpfRecord => {
  const terms = words.map((word) => spfTermOf(word, source))
  const at = terms.findIndex(({ known, name }) => known && name === SPF_ALL)
  const all = terms[at] ?? null
  const redirect = terms.find(({ known, name }) => known && name === SPF_REDIRECT) ?? null
  const others = terms.filter(
    ({ known, name }) => !known || (name !== SPF_ALL && name !== SPF_REDIRECT),
  )

  return {
    all,
    redirect: all ? null : redirect,
    idle: Boolean(all && redirect),
    others,
    moved: all ? terms.slice(at + 1).filter((term) => others.includes(term) && !term.modifier) : [],
  }
}

const includeOf = ({ rest, source }: SpfTerm): SpfTerm =>
  spfTermOf(`${SPF_INCLUDE}:${rest}`, source)

const isOpen = (term: SpfTerm | null): boolean =>
  term?.name === SPF_ALL && (!term.mark || term.mark === SPF_PASS)

const isSame = (one: SpfTerm | null, other: SpfTerm | null): boolean =>
  Boolean(one && other && keyOf(one) === keyOf(other))

export const spfJoin = (held: string[][], added: string[]): SpfJoined => {
  const records = [
    ...held.map((words) => recordOf(words, SPF_TERM_SOURCES.HELD)),
    recordOf(added, SPF_TERM_SOURCES.ADDED),
  ]
  const endings = records.filter(({ all, redirect }) => all ?? redirect)
  const [own] = endings
  const first = endings.find(({ all }) => !isOpen(all)) ?? own
  const last = first?.all ?? first?.redirect ?? null
  const beside = records.filter((record) => record !== first)
  const turned = beside.flatMap(({ redirect }) =>
    redirect && !isSame(redirect, last) ? [redirect] : [],
  )
  const dropped = beside.flatMap(({ all }) => (all && !isSame(all, last) ? [all] : []))
  const again = beside.some(({ all, redirect }) => isSame(all ?? redirect, last))

  const senders = new Map<string, SpfTerm>()
  for (const { others } of [...records, { others: turned.map(includeOf) }]) {
    for (const term of others) {
      const key = keyOf(term)
      const there = senders.get(key)
      if (!there) senders.set(key, term)
      else if (there.source !== term.source) {
        senders.set(key, { ...there, source: SPF_TERM_SOURCES.BOTH })
      }
    }
  }

  const all = [...senders.values()]
  const closing = last
    ? [{ ...last, source: again && held.length === 1 ? SPF_TERM_SOURCES.BOTH : last.source }]
    : []
  const terms = [
    ...all.filter(({ modifier }) => !modifier),
    ...closing.filter(({ modifier }) => !modifier),
    ...all.filter(({ modifier }) => modifier),
    ...closing.filter(({ modifier }) => modifier),
  ]

  return {
    value: [SPF_VERSION, ...terms.map(({ text }) => text)].join(' '),
    terms,
    lookups: terms.filter(({ costs }) => costs).length,
    fresh: terms.filter(({ source }) => source === SPF_TERM_SOURCES.ADDED).length,
    kept: last?.text ?? '',
    dropped: dropped[0]?.text ?? '',
    replaced: own && own !== first ? (own.all?.text ?? '') : '',
    moved: records.flatMap(({ moved }) => moved.map(({ text }) => text)),
    unknown: terms.filter(({ known }) => !known).map(({ text }) => text),
    turned: turned[0]?.text ?? '',
    included: turned[0] ? includeOf(turned[0]).text : '',
    idle: records.some(({ idle }) => idle),
    open: isOpen(last),
    ended: last !== null,
    ptr: terms.some(({ name, modifier }) => !modifier && name === SPF_PTR),
  }
}
