import { each, OpenSend } from '@open-send/sdk'

export const opensend = new OpenSend(process.env.OPENSEND_API_KEY, { maxRetries: 10 })

export const read = async (url, options) => {
  const answer = await fetch(url, options)
  if (!answer.ok) throw new Error(`${answer.status} from ${url}: ${await answer.text()}`)
  return answer.json()
}

const taken = async (label, call) => {
  try {
    await call()
    return true
  } catch (error) {
    if (error.code !== 'validation_error') throw error
    console.log(`Left out ${label}: ${error.message}`)
    return false
  }
}

const patient = async (call, tries = 0) => {
  try {
    return await call()
  } catch (error) {
    if (error.code !== 'platform_unreachable' || tries === 20) throw error
    if (tries === 0) console.log('The sending service is busy. This waits and goes on by itself.')
    await new Promise((resolve) => setTimeout(resolve, 20_000))
    return patient(call, tries + 1)
  }
}

const suppressed = async () => {
  const here = new Set()
  for await (const { email } of each(opensend.suppressions.list)) here.add(email)
  return here
}

export const suppress = async (addresses) => {
  const here = await patient(suppressed)
  const wanted = new Set([...addresses].map((address) => address.trim().toLowerCase()))
  let added = 0
  for (const email of wanted) {
    if (here.has(email)) continue
    const put = () => patient(() => opensend.suppressions.create({ email }))
    if (!(await taken(email, put))) continue
    added += 1
    if (added % 500 === 0) console.log(`${added} addresses so far`)
  }
  console.log(`${wanted.size} addresses found, ${added} added to the suppression list`)
}

const known = { topics: new Map(), audiences: new Map() }

export const findOrMake = async (kind, name, fields = {}) => {
  const ids = known[kind]
  if (ids.size === 0) for await (const item of each(opensend[kind].list)) ids.set(item.name, item.id)
  if (!ids.has(name)) ids.set(name, (await opensend[kind].create({ name, ...fields })).id)
  return ids.get(name)
}

export const plainValues = (values) =>
  Object.fromEntries(
    Object.entries(values ?? {})
      .map(([name, value]) => [name.replace(/\W/g, '_').toLowerCase(), value])
      .filter(([name]) => /^[a-z_]\w{0,47}$/.test(name))
      .filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value))
      .filter(([, value]) => value !== '' && String(value).length <= 500),
  )

const bringOne = async ({ email, audienceIds = [], ...person }) => {
  try {
    await opensend.contacts.create({ email, audienceIds, ...person })
  } catch (error) {
    if (error.code !== 'contact_taken') throw error
    const { status, ...changes } = person
    if (status === 'unsubscribed') changes.status = status
    if (Object.keys(changes).length > 0) await opensend.contacts.update(email, changes)
    for (const id of audienceIds) await opensend.audiences.join(id, { contact: email })
  }
}

export const bring = async (people) => {
  let brought = 0
  for await (const person of people) {
    if (!(await taken(person.email, () => bringOne(person)))) continue
    brought += 1
    if (brought % 500 === 0) console.log(`${brought} people so far`)
  }
  console.log(`${brought} people brought over`)
}

export const optOut = async (left) => {
  const people = new Map()
  for (const { email, topic } of left) {
    if (topic) people.set(email, { ...people.get(email), [topic]: 'opt_out' })
  }
  await bring([...people].map(([email, topics]) => ({ email, topics })))
}

const PLAIN = /\{\{\s*([A-Za-z_][\w.]*)\s*\}\}/g
const TAGS = /\{\{[^}]*\}+|\{%.*?%\}|\*\|.*?\|\*|<%.*?%>/gs

const slotted = (source) =>
  source
    .replace(/\{\{(\{[^{}]*\})\}\}/g, '{$1}')
    .replace(PLAIN, (tag, path) => `{{${path.replaceAll('.', '_')}}}`)

const toLookAt = (source) =>
  (source.match(TAGS) ?? []).filter((tag) => tag === '{{else}}' || tag.replace(PLAIN, '') !== '')

export const draft = async ({ name, subject, html, text, defaults = {} }) => {
  const found = [subject ?? '', html ?? '', text ?? '']
  const [newSubject, newHtml, newText] = found.map(slotted)
  const tags = [...new Set(found.flatMap(toLookAt))]
  try {
    const { alias } = await opensend.templates.create({
      name,
      subject: newSubject,
      html: newHtml,
      text: newText || null,
      defaults,
    })
    console.log(tags.length > 0 ? `${alias}: look at ${tags.join(' ')}` : alias)
  } catch (error) {
    if (error.code !== 'alias_taken') throw error
    console.log(`${name}: here already`)
  }
}
