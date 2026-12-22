import { bring, findOrMake, plainValues, read } from './move.mjs'

const KEEP = ['plan', 'company']

const customerIo = (path, body) =>
  read(`https://api.customer.io/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.CUSTOMER_IO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body && JSON.stringify(body),
  })

const topics = new Map()
for (const topic of (await customerIo('/subscription_topics')).topics) {
  const fields = {
    description: topic.description ?? '',
    defaultSubscription: topic.subscribed_by_default ? 'opt_in' : 'opt_out',
  }
  topics.set(topic.identifier, await findOrMake('topics', topic.name, fields))
}

const audience = await findOrMake('audiences', 'From Customer.io')

const personOf = ({ attributes, unsubscribed }) => {
  const { topics: chosen = {}, channels = {} } = JSON.parse(
    attributes._cio_subscription_preferences_computed || '{}',
  )
  const choices = Object.entries(chosen).filter(([id]) => topics.has(id))
  return {
    email: attributes.email,
    firstName: attributes.first_name ?? '',
    lastName: attributes.last_name ?? '',
    status: unsubscribed || channels.email === false ? 'unsubscribed' : 'subscribed',
    properties: plainValues(Object.fromEntries(KEEP.map((name) => [name, attributes[name]]))),
    topics: Object.fromEntries(
      choices.map(([id, yes]) => [topics.get(id), yes ? 'opt_in' : 'opt_out']),
    ),
    audienceIds: [audience],
  }
}

async function* people() {
  const filter = { and: [{ attribute: { field: 'email', operator: 'exists' } }] }
  let start = ''
  do {
    const page = await customerIo(`/customers?limit=1000${start && `&start=${start}`}`, { filter })
    const ids = page.identifiers.map((person) => person.cio_id)
    for (let from = 0; from < ids.length; from += 100) {
      const path = '/customers/attributes?id_type=cio_id'
      const { customers } = await customerIo(path, { ids: ids.slice(from, from + 100) })
      for (const entry of customers) yield personOf(entry.customer ?? entry)
    }
    start = page.next
  } while (start)
}

await bring(people())
