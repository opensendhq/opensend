import { ServerClient } from 'postmark'

const postmark = new ServerClient(process.env.POSTMARK_SERVER_TOKEN)

const { MessageID } = await postmark.sendEmail({
  From: 'Acme <billing@mail.example.com>',
  To: 'Ada Lovelace <ada@example.com>',
  ReplyTo: 'support@example.com',
  Subject: 'Your receipt for November',
  HtmlBody: '<p>Thanks for your order.</p>',
  Tag: 'receipt',
  Metadata: { order: '1042' },
  MessageStream: 'outbound',
})

console.log(MessageID)
