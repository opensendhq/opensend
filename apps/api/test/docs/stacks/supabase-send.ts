import { OpenSend } from 'npm:@open-send/sdk'

const opensend = new OpenSend()

Deno.serve(async () => {
  const email = await opensend.emails.send({
    from: 'Acme <hello@mail.example.com>',
    to: 'ada@example.com',
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
  })

  return Response.json({ id: email.id, status: email.status })
})
