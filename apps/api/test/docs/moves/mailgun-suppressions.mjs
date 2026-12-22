import { findOrMake, optOut, read, suppress } from './move.mjs'

const key = Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString('base64')
const headers = { Authorization: `Basic ${key}` }
const wholeDomain = process.argv[2]

async function* everyOne(list) {
  let url = `https://api.mailgun.net/v3/${process.env.MAILGUN_DOMAIN}/${list}?limit=1000`
  for (;;) {
    const { items, paging } = await read(url, { headers })
    if (items.length === 0) return
    yield* items
    url = paging.next
  }
}

const found = new Set()
for (const list of ['bounces', 'complaints']) {
  for await (const { address } of everyOne(list)) found.add(address)
}

const left = []
for await (const { address, tags = ['*'] } of everyOne('unsubscribes')) {
  const names = tags.includes('*') ? [wholeDomain].filter(Boolean) : tags
  if (names.length === 0) found.add(address)
  for (const name of names) left.push({ email: address, topic: await findOrMake('topics', name) })
}
await suppress(found)
await optOut(left)
