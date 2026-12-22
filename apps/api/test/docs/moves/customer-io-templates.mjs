import { draft, read } from './move.mjs'

const headers = { Authorization: `Bearer ${process.env.CUSTOMER_IO_API_KEY}` }
const home = 'https://api.customer.io/v1/transactional'

const plain = (source) =>
  (source ?? '').replace(/\{\{\s*(?:trigger|message_data|customer)\.([\w.]+)\s*\}\}/g, '{{$1}}')

const { messages } = await read(home, { headers })
for (const { id, name } of messages) {
  const { contents } = await read(`${home}/${id}/contents`, { headers })
  for (const { type, language, subject, body } of contents) {
    if (type !== 'email') continue
    await draft({
      name: language ? `${name} ${language}` : name,
      subject: plain(subject),
      html: plain(body),
    })
  }
}
