import { read, suppress } from './move.mjs'

const headers = { Authorization: `Bearer ${process.env.CUSTOMER_IO_API_KEY}` }

const found = new Set()
for (const list of ['bounces', 'spam_reports']) {
  for (let offset = 0; ; offset += 1000) {
    const url = `https://api.customer.io/v1/esp/suppression/${list}?limit=1000&offset=${offset}`
    const { suppressions } = await read(url, { headers })
    for (const { email } of suppressions ?? []) found.add(email)
    if ((suppressions ?? []).length < 1000) break
  }
}
await suppress(found)
