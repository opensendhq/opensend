import { findOrMake, optOut, read, suppress } from './move.mjs'

const entries = await read('https://mandrillapp.com/api/1.4/rejects/list', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: process.env.MAILCHIMP_TRANSACTIONAL_KEY, include_expired: true }),
})

const found = []
const left = []
for (const { email, reason, sender } of entries) {
  if (reason === 'soft-bounce') continue
  if (sender) left.push({ email, topic: await findOrMake('topics', sender) })
  else found.push(email)
}
await suppress(found)
await optOut(left)

if (entries.length >= 1000) console.log('The answer stops at 1000 entries. Bring the export too.')
