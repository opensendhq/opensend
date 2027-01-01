import { beforeAll, describe, expect, test } from 'bun:test'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { siteTemplates } from '#api/lib/dashboard/site-templates'
import type { DashboardSiteTemplate } from '#api/types/interfaces/dashboard-site-templates'

type Notes = { when: string; points: string[]; subjects: string[]; leaveOut: string }
type NoteSet = { kind: string; id: string; notes: Notes }

const productCode = resolve(dirname(fileURLToPath(import.meta.url)), '../../../packages/app')

const NOTES_SCRIPT = `
import { TEMPLATE_NOTE_LOADERS } from '@/constants/template-note-loaders'
import { templateNoteLinks, siteTemplates, templatePath, templateNoteTag } from '@/lib/templates'
const sets = []
for (const [kind, load] of Object.entries(TEMPLATE_NOTE_LOADERS)) {
  for (const [id, notes] of Object.entries(await load())) sets.push({ kind, id, notes })
}
console.log(JSON.stringify({
  sets,
  links: templateNoteLinks(),
  tags: Object.fromEntries(siteTemplates().map((template) => [templateNoteTag(template.id), template.id])),
  paths: Object.fromEntries(siteTemplates().map((template) => [template.id, templatePath(template)])),
}))`

const WORDS = { least: 90, most: 140 }
const LINK = /<([A-Za-z][A-Za-z0-9]*)>([\s\S]*?)<\/\1>/g
const TAG = /<\/?[A-Za-z][A-Za-z0-9]*>/g
const SLOT = /\{\{([^}]*)\}\}/g

const partsOf = (notes: Notes): string[] => [
  notes.when,
  ...notes.points,
  ...notes.subjects,
  notes.leaveOut,
]
const plain = (text: string): string => text.replace(TAG, '')
const wordsIn = (notes: Notes): number =>
  plain(partsOf(notes).join(' ')).split(/\s+/).filter(Boolean).length
const sentencesIn = (text: string): string[] =>
  plain(text)
    .split(/(?<=[.?!])\s+/)
    .map((sentence) => sentence.trim().toLowerCase())
    .filter(Boolean)

let templates: DashboardSiteTemplate[] = []
let sets: NoteSet[] = []
let links: Record<string, string> = {}
let tags: Record<string, string> = {}
let paths: Record<string, string> = {}

describe('the notes on the page of a template', () => {
  beforeAll(async () => {
    templates = (await siteTemplates()).items
    const run = Bun.spawnSync(['bun', '-e', NOTES_SCRIPT], { cwd: productCode })
    expect(run.stderr.toString()).toBe('')
    ;({ sets, links, tags, paths } = JSON.parse(run.stdout.toString()))
  })

  test('every template has one set of them, in the file of its kind, and none is left over', () => {
    const listed = sets.map(({ kind, id }) => `${kind} ${id}`).sort()
    expect(listed).toEqual(templates.map(({ category, id }) => `${category} ${id}`).sort())
    expect(new Set(sets.map(({ id }) => id)).size).toBe(templates.length)
  })

  test('a set has three points, three subject lines and the length of a short read', () => {
    for (const { id, notes } of sets) {
      expect({ id, points: notes.points.length }).toEqual({ id, points: 3 })
      expect({ id, subjects: notes.subjects.length }).toEqual({ id, subjects: 3 })
      expect({ id, empty: partsOf(notes).filter((part) => !part.trim()) }).toEqual({ id, empty: [] })
      const words = wordsIn(notes)
      expect({ id, words, fits: words >= WORDS.least && words <= WORDS.most }).toEqual({
        id,
        words,
        fits: true,
      })
    }
  })

  test('a subject line names only variables its template has', () => {
    for (const { id, notes } of sets) {
      const held = new Set(templates.find((template) => template.id === id)?.variables.map(({ name }) => name))
      const named = notes.subjects.flatMap((subject) => [...subject.matchAll(SLOT)].map((match) => match[1] ?? ''))
      expect({ id, unknown: named.filter((name) => !held.has(name)) }).toEqual({ id, unknown: [] })
      const outside = [notes.when, ...notes.points, notes.leaveOut].filter((text) => text.includes('{{'))
      expect({ id, outside }).toEqual({ id, outside: [] })
    }
  })

  test('no sentence stands in two of them', () => {
    const seen = new Map<string, string>()
    const twice: string[] = []
    for (const { id, notes } of sets) {
      for (const sentence of partsOf(notes).flatMap(sentencesIn)) {
        const other = seen.get(sentence)
        if (other) twice.push(`${other} and ${id}: ${sentence}`)
        seen.set(sentence, id)
      }
    }
    expect(twice).toEqual([])
  })

  test('a template named in them is a link to its page, by the name it has now', () => {
    const wrong: string[] = []
    for (const { id, notes } of sets) {
      for (const text of partsOf(notes)) {
        for (const [, tag = '', label = ''] of text.matchAll(LINK)) {
          const to = templates.find((template) => template.id === tags[tag])
          if (!to || to.id === id || links[tag] !== paths[to.id]) wrong.push(`${id}: ${tag}`)
          else if (to.name.toLowerCase() !== label.toLowerCase()) wrong.push(`${id}: ${label}`)
        }
        if (/<|>/.test(text.replace(LINK, ''))) wrong.push(`${id}: ${text}`)
      }
    }
    expect(wrong).toEqual([])
  })

  test('they are written without a dash between two thoughts', () => {
    const dashed = sets.flatMap(({ id, notes }) =>
      partsOf(notes)
        .filter((part) => /[\u2013\u2014;]|--/.test(part))
        .map((part) => `${id}: ${part}`),
    )
    expect(dashed).toEqual([])
  })
})
