import { draft, read } from './move.mjs'

const headers = { Authorization: `Bearer ${process.env.SENDGRID_API_KEY}` }

const withDefaults = ({ subject, html_content: html, plain_content: text }) => {
  const defaults = {}
  const plain = (source) =>
    (source ?? '').replace(
      /\{\{\s*insert ([\w.]+) "(?:default=)?([^"]*)"\s*\}\}/g,
      (tag, path, value) => {
        defaults[path.replaceAll('.', '_')] = value
        return `{{${path}}}`
      },
    )
  return { subject: plain(subject), html: plain(html), text: plain(text), defaults }
}

let next = 'https://api.sendgrid.com/v3/templates?generations=dynamic&page_size=200'
while (next) {
  const { result, _metadata } = await read(next, { headers })
  for (const { id, name } of result) {
    const { versions } = await read(`https://api.sendgrid.com/v3/templates/${id}`, { headers })
    const live = versions.find((version) => version.active === 1)
    if (live) await draft({ name, ...withDefaults(live) })
  }
  next = _metadata?.next
}
