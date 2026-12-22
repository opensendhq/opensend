import { draft, read } from './move.mjs'

const key = Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString('base64')
const headers = { Authorization: `Basic ${key}` }
const home = `https://api.mailgun.net/v3/${process.env.MAILGUN_DOMAIN}/templates`

let url = `${home}?limit=100`
for (;;) {
  const { items, paging } = await read(url, { headers })
  if (items.length === 0) break
  for (const { name } of items) {
    const { template } = await read(`${home}/${encodeURIComponent(name)}?active=yes`, { headers })
    const { version } = template
    if (!version) continue
    await draft({ name, subject: version.headers?.Subject, html: version.template })
  }
  url = paging.next
}
