import { readFile } from 'node:fs/promises'
import { suppress } from './move.mjs'

const [file, column = 'email'] = process.argv.slice(2)

const cells = (line) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map(([, cell]) =>
    cell.startsWith('"') ? cell.slice(1, -1).replaceAll('""', '"') : cell,
  )

const text = (await readFile(file, 'utf8')).replace(/^\uFEFF/, '')
const [head, ...lines] = text.split(/\r?\n/).filter((line) => line.trim())
const names = cells(head).map((name) => name.trim().toLowerCase())
const place = names.indexOf(column.toLowerCase())
if (place === -1) throw new Error(`No column ${column}. The file has ${names.join(', ')}`)

await suppress(lines.map((line) => cells(line)[place] ?? '').filter(Boolean))
