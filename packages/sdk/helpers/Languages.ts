import type { LanguageResource } from '@/ts'

import { LANGUAGE_ALIASES, LANGUAGE_SUBTAG_PATTERN, LANGUAGES } from '@/data/runtime'

const Key = (value: string): string => value.trim().toLowerCase()

const byCode = new Map(LANGUAGES.map(language => [Key(language.code), language]))
const byLabel = new Map(LANGUAGES.map(language => [Key(language.label), language]))
const byNative = new Map(LANGUAGES.map(language => [Key(language.native), language]))
const aliasCodes = new Map(LANGUAGE_ALIASES.map(([alias, code]) => [Key(alias), Key(code)]))

export const LanguageByCode = (code: string | null | undefined): LanguageResource | undefined =>
    code ? byCode.get(Key(code)) : undefined

export const ResolveLanguage = (input: string | null | undefined): LanguageResource | undefined => {
    if (!input) return undefined

    const key = Key(input)

    if (!key) return undefined

    const aliased = aliasCodes.get(key)

    if (aliased) return byCode.get(aliased)

    const direct = byCode.get(key) ?? byLabel.get(key) ?? byNative.get(key)

    if (direct) return direct

    const base = key.split(LANGUAGE_SUBTAG_PATTERN)[0]

    if (!base || base === key) return undefined

    return byCode.get(aliasCodes.get(base) ?? base)
}

export const IsRtlLanguage = (code: string | null | undefined): boolean => ResolveLanguage(code)?.rtl === true