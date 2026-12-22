import { read, suppress } from './move.mjs'

const headers = { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}` }

const found = new Set()
for (const list of ['bounces', 'invalid_emails', 'spam_reports', 'unsubscribes']) {
  let offset = 0
  for (;;) {
    const page = await read(
      `https://api.sendgrid.com/v3/suppression/${list}?limit=500&offset=${offset}`,
      { headers },
    )
    for (const { email } of page) found.add(email)
    if (page.length < 500) break
    offset += 500
  }
}
await suppress(found)
