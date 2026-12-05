import type { TextHaystacks, TextMatchMode } from '#api/types/types/text-match'
import { LETTER_MAP, MAPPED_LETTERS, DIGIT_CHARACTER } from '#api/constants/generals'
import { FUZZY_EDIT, FUZZY_PREFIX_CHARS, FUZZY_RANK, FUZZY_WORD_START, REGEX_CACHE_LIMIT, SEPARATOR_RUNS, STRICT_RANK_LIMIT, TEXT_MATCH_MODES, TEXT_SEPARATORS, TYPO_LENGTHS } from '#api/constants/text-match'
import { WHITESPACE_RUN } from '#api/constants/template-design'

export const foldText = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .replace(MAPPED_LETTERS, (letter) => LETTER_MAP[letter] ?? letter)
    .toLowerCase()

export const compactText = (value: string): string => foldText(value).replace(SEPARATOR_RUNS, '')

export const textWords = (query: string): string[] =>
  foldText(query)
    .split(WHITESPACE_RUN)
    .map((word) => word.trim())
    .filter((word) => word.length > 0 && compactText(word).length > 0)

export const textRuns = (word: string): string[] => foldText(word).match(/[a-z0-9]+/g) ?? []

export const typoBudget = (run: string): number => {
  if (DIGIT_CHARACTER.test(run)) return 0
  if (run.length >= TYPO_LENGTHS.TWO) return 2
  if (run.length >= TYPO_LENGTHS.ONE) return 1
  return 0
}

export const joinedFuzzyRun = (value: string): string | null => {
  const run = compactText(value)
  return run.length <= FUZZY_PREFIX_CHARS && typoBudget(run) > 0 ? run : null
}

const editSlot = (letter: string) => `${FUZZY_EDIT}${letter}?`

export const fuzzyAlternatives = (run: string): string[] => {
  const word = run.slice(0, FUZZY_PREFIX_CHARS)
  const budget = typoBudget(run)
  if (budget === 0) return []
  const found = new Set<string>()
  const last = word.length
  for (let index = 0; index < last - 1; index += 1) {
    found.add(`${word.slice(0, index)}${word[index + 1]}${word[index]}${word.slice(index + 2)}`)
  }
  if (budget === 1) {
    for (let index = 0; index < last; index += 1) {
      found.add(`${word.slice(0, index)}${editSlot(word[index]!)}${word.slice(index + 1)}`)
    }
  } else {
    for (let first = 0; first < last; first += 1) {
      for (let second = first + 1; second < last; second += 1) {
        found.add(
          `${word.slice(0, first)}${editSlot(word[first]!)}${word.slice(first + 1, second)}${editSlot(word[second]!)}${word.slice(second + 1)}`,
        )
      }
    }
  }
  return Array.from(found)
}

const coreCache = new Map<string, string | null>()

export const fuzzyCore = (run: string): string | null => {
  const cached = coreCache.get(run)
  if (cached !== undefined) return cached
  const alternatives = fuzzyAlternatives(run)
  const core = alternatives.length === 0 ? null : `(?:${alternatives.join('|')})`
  if (coreCache.size >= REGEX_CACHE_LIMIT) coreCache.clear()
  coreCache.set(run, core)
  return core
}

export const fuzzyPattern = (run: string): string | null => {
  const core = fuzzyCore(run)
  return core === null ? null : `${FUZZY_WORD_START}${core}`
}

export const hasFuzzyTerms = (query: string): boolean =>
  textWords(query).some((word) => textRuns(word).some((run) => typoBudget(run) > 0)) ||
  joinedFuzzyRun(query) !== null

const regexCache = new Map<string, RegExp>()

const cachedRegex = (source: string, flags = ''): RegExp => {
  const key = `${flags}/${source}`
  const cached = regexCache.get(key)
  if (cached) return cached
  if (regexCache.size >= REGEX_CACHE_LIMIT) regexCache.clear()
  const compiled = new RegExp(source, flags)
  regexCache.set(key, compiled)
  return compiled
}

export const fuzzyPieces = (run: string): string[] => {
  const word = run.slice(0, FUZZY_PREFIX_CHARS)
  const first = Math.floor(word.length / 3)
  const second = Math.floor((word.length * 2) / 3)
  return [word.slice(0, first), word.slice(first, second), word.slice(second)]
}

const runMatches = (run: string, folded: string): boolean => {
  const pattern = fuzzyPattern(run)
  if (pattern === null) return folded.includes(run)
  if (!fuzzyPieces(run).some((piece) => folded.includes(piece))) return false
  return cachedRegex(pattern).test(folded)
}

const wordFound = (word: string, folded: string[], compacted: string[]) => {
  const packed = compactText(word)
  return (
    folded.some((haystack) => haystack.includes(word)) ||
    (packed.length > 0 && compacted.some((haystack) => haystack.includes(packed)))
  )
}

const fuzzyWordFound = (word: string, folded: string[]) => {
  const runs = textRuns(word)
  return runs.length > 0 && folded.some((haystack) => runs.every((run) => runMatches(run, haystack)))
}

const presentHaystacks = (haystacks: TextHaystacks) =>
  haystacks.filter((value): value is string => Boolean(value))

export const matchesText = (
  haystacks: TextHaystacks,
  query: string,
  mode: TextMatchMode = TEXT_MATCH_MODES.STRICT,
): boolean => {
  const words = textWords(query)
  if (words.length === 0) return true
  const present = presentHaystacks(haystacks)
  const folded = present.map(foldText)
  const compacted = present.map(compactText)
  const fuzzy = mode === TEXT_MATCH_MODES.FUZZY
  if (
    words.every(
      (word) => wordFound(word, folded, compacted) || (fuzzy && fuzzyWordFound(word, folded)),
    )
  ) {
    return true
  }
  const whole = compactText(query)
  if (whole.length === 0) return false
  if (compacted.some((haystack) => haystack.includes(whole))) return true
  return (
    fuzzy &&
    words.length > 1 &&
    joinedFuzzyRun(whole) !== null &&
    folded.some((haystack) => runMatches(whole, haystack))
  )
}

export const textMatchRank = (
  haystacks: TextHaystacks,
  query: string,
  mode: TextMatchMode = TEXT_MATCH_MODES.STRICT,
): number => {
  const whole = foldText(query).trim()
  if (!whole) return 0
  const present = presentHaystacks(haystacks).map(foldText)
  const first = present[0] ?? ''
  if (first === whole) return 0
  if (first.startsWith(whole)) return 1
  if (present.some((haystack) => haystack.split(SEPARATOR_RUNS).some((part) => part.startsWith(whole)))) {
    return 2
  }
  if (present.some((haystack) => haystack.includes(whole))) return 3
  if (matchesText(haystacks, query)) return STRICT_RANK_LIMIT
  if (mode === TEXT_MATCH_MODES.FUZZY && matchesText(haystacks, query, TEXT_MATCH_MODES.FUZZY)) {
    return FUZZY_RANK
  }
  return Number.POSITIVE_INFINITY
}

export const textMatchModeFor = (
  candidates: readonly TextHaystacks[],
  query: string,
): TextMatchMode =>
  !hasFuzzyTerms(query) || candidates.some((haystacks) => matchesText(haystacks, query))
    ? TEXT_MATCH_MODES.STRICT
    : TEXT_MATCH_MODES.FUZZY

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const foldWithOrigin = (text: string) => {
  let folded = ''
  const origin: number[] = []
  let offset = 0
  for (const char of text) {
    const piece = foldText(char)
    for (let index = 0; index < piece.length; index += 1) origin.push(offset)
    folded += piece
    offset += char.length
  }
  origin.push(text.length)
  return { folded, origin }
}

const originalRange = (
  text: string,
  origin: number[],
  start: number,
  length: number,
): [number, number] => {
  const from = origin[start] ?? 0
  const lastOriginal = origin[start + length - 1] ?? text.length - 1
  const end = lastOriginal + (text.codePointAt(lastOriginal)! > 0xffff ? 2 : 1)
  return [from, end]
}

const strictRanges = (text: string, folded: string, origin: number[], term: string) => {
  const letters = Array.from(compactText(term))
  if (letters.length === 0) return []
  const pattern = cachedRegex(letters.map(escapeRegExp).join(`${TEXT_SEPARATORS}{0,2}`), 'g')
  return Array.from(folded.matchAll(pattern), (match) =>
    originalRange(text, origin, match.index, match[0].length),
  )
}

const fuzzyRanges = (text: string, folded: string, origin: number[], term: string) =>
  textRuns(term).flatMap((run) => {
    const core = fuzzyCore(run)
    if (core === null) return []
    const pattern = cachedRegex(`${FUZZY_WORD_START}(${core})`, 'g')
    return Array.from(folded.matchAll(pattern), (match) => {
      const hit = match[1] ?? ''
      if (!hit) return null
      return originalRange(text, origin, match.index + match[0].length - hit.length, hit.length)
    }).filter((range): range is [number, number] => range !== null)
  })

export const textMatchRanges = (
  text: string,
  terms: readonly string[],
): (readonly [number, number])[] => {
  if (!text) return []
  const { folded, origin } = foldWithOrigin(text)

  const ranges: [number, number][] = []
  for (const term of terms) {
    const exact = strictRanges(text, folded, origin, term)
    ranges.push(...(exact.length > 0 ? exact : fuzzyRanges(text, folded, origin, term)))
  }

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const merged: [number, number][] = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([range[0], range[1]])
  }
  return merged
}
