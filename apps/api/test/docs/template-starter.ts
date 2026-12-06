import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

const starters = await opensend.templates.starters({ category: 'commerce' })

const template = await opensend.templates.create({
  name: 'Shipping notice',
  starter: 'order-shipped',
  style: 'modern',
})

console.log(starters.total, template.subject, template.defaults)
