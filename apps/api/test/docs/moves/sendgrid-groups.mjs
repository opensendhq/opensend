import { findOrMake, optOut, read } from './move.mjs'

const headers = { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}` }

const topics = new Map()
for (const group of await read('https://api.sendgrid.com/v3/asm/groups', { headers })) {
  const { name, description = '' } = group
  topics.set(group.id, await findOrMake('topics', name, { description }))
}

const left = await read('https://api.sendgrid.com/v3/asm/suppressions', { headers })
await optOut(left.map(({ email, group_id }) => ({ email, topic: topics.get(group_id) })))
