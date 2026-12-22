import { draft, read } from './move.mjs'

const postmark = (path) =>
  read(`https://api.postmarkapp.com${path}`, {
    headers: {
      Accept: 'application/json',
      'X-Postmark-Server-Token': process.env.POSTMARK_SERVER_TOKEN,
    },
  })

const inLayout = (layout, body) =>
  layout ? layout.replace(/\{\{\{\s*@?content\s*\}\}\}/, () => body ?? '') : (body ?? '')

const { Templates } = await postmark('/templates?count=100&offset=0&TemplateType=Standard')
for (const { TemplateId, Name } of Templates) {
  const template = await postmark(`/templates/${TemplateId}`)
  const layout = template.LayoutTemplate && (await postmark(`/templates/${template.LayoutTemplate}`))
  await draft({
    name: Name,
    subject: template.Subject,
    html: inLayout(layout?.HtmlBody, template.HtmlBody),
    text: inLayout(layout?.TextBody, template.TextBody),
  })
}
