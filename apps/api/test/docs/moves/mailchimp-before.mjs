import transactional from '@mailchimp/mailchimp_transactional'

const mailchimp = transactional(process.env.MAILCHIMP_TRANSACTIONAL_KEY)

const [sent] = await mailchimp.messages.send({
  message: {
    from_name: 'Acme',
    from_email: 'billing@mail.example.com',
    to: [{ name: 'Ada Lovelace', email: 'ada@example.com' }],
    headers: { 'Reply-To': 'support@example.com' },
    subject: 'Your receipt for November',
    html: '<p>Thanks for your order.</p>',
    tags: ['receipt'],
    metadata: { order: '1042' },
  },
})

console.log(sent._id)
