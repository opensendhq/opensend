import { draft, read } from './move.mjs'

const templates = await read('https://mandrillapp.com/api/1.4/templates/list', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ key: process.env.MAILCHIMP_TRANSACTIONAL_KEY }),
})

const plain = (source) => (source ?? '').replace(/\*\|(\w+)\|\*/g, '{{$1}}')

for (const template of templates) {
  await draft({
    name: template.name,
    subject: plain(template.publish_subject ?? template.subject),
    html: plain(template.publish_code ?? template.code),
    text: plain(template.publish_text ?? template.text),
  })
}
