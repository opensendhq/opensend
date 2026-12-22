import { bring, findOrMake, plainValues, read } from './move.mjs'

const key = Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString('base64')
const headers = { Authorization: `Basic ${key}` }

async function* everyOne(path) {
  for (let skip = 0; ; skip += 100) {
    const url = `https://api.mailgun.net/v3/${path}?limit=100&skip=${skip}`
    const { items } = await read(url, { headers })
    yield* items
    if (items.length < 100) return
  }
}

async function* membersOf(list, audience) {
  for await (const { address, name, vars, subscribed } of everyOne(`lists/${list}/members`)) {
    if (!subscribed) continue
    const [firstName = '', ...rest] = (name ?? '').trim().split(/\s+/)
    yield {
      email: address,
      firstName,
      lastName: rest.join(' '),
      properties: plainValues(vars),
      audienceIds: [audience],
    }
  }
}

for await (const { address, name } of everyOne('lists')) {
  const audience = await findOrMake('audiences', name || address)
  console.log(`${name || address}:`)
  await bring(membersOf(address, audience))
}
