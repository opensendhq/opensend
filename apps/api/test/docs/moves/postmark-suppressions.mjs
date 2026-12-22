import { findOrMake, optOut, read, suppress } from './move.mjs'

const postmark = (path) =>
  read(`https://api.postmarkapp.com${path}`, {
    headers: {
      Accept: 'application/json',
      'X-Postmark-Server-Token': process.env.POSTMARK_SERVER_TOKEN,
    },
  })

const stopped = new Set()
const left = []
const { MessageStreams } = await postmark('/message-streams?MessageStreamType=all')
for (const { ID, Name, Description, MessageStreamType } of MessageStreams) {
  if (MessageStreamType === 'Inbound') continue
  const topic =
    MessageStreamType === 'Broadcasts' &&
    (await findOrMake('topics', Name, { description: Description ?? '' }))
  const { Suppressions } = await postmark(`/message-streams/${ID}/suppressions/dump`)
  for (const { EmailAddress: email, SuppressionReason } of Suppressions) {
    if (topic && SuppressionReason === 'ManualSuppression') left.push({ email, topic })
    else stopped.add(email)
  }
}
await suppress(stopped)
await optOut(left)
