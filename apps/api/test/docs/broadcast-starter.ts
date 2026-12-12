import { OpenSend } from '@open-send/sdk'

const opensend = new OpenSend()

const audience = await opensend.audiences.create({ name: 'Product news' })

const broadcast = await opensend.broadcasts.create({
  name: 'August changelog',
  audienceId: audience.id,
  starter: 'product-announcement',
  style: 'dark',
})

console.log(broadcast.subject, broadcast.status)
