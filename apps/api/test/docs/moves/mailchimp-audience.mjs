import { bring, findOrMake, plainValues, read, suppress } from './move.mjs'

const mailchimp = (path) =>
  read(`https://api.mailchimp.com/3.0/lists/${process.env.MAILCHIMP_AUDIENCE_ID}${path}`, {
    headers: { Authorization: `Bearer ${process.env.MAILCHIMP_API_KEY}` },
  })

async function* membersWho(status) {
  for (let offset = 0; ; offset += 1000) {
    const { members } = await mailchimp(`/members?status=${status}&count=1000&offset=${offset}`)
    yield* members
    if (members.length < 1000) return
  }
}

const { name } = await mailchimp('')

async function* people() {
  for (const status of ['subscribed', 'unsubscribed']) {
    for await (const { email_address, merge_fields, tags } of membersWho(status)) {
      const { FNAME = '', LNAME = '', ...fields } = merge_fields
      const audienceIds = [await findOrMake('audiences', name)]
      for (const tag of tags.slice(0, 49)) {
        audienceIds.push(await findOrMake('audiences', tag.name))
      }
      yield {
        email: email_address,
        firstName: FNAME,
        lastName: LNAME,
        status,
        properties: plainValues(fields),
        audienceIds: [...new Set(audienceIds)],
      }
    }
  }
}

const cleaned = []
for await (const { email_address } of membersWho('cleaned')) cleaned.push(email_address)
await suppress(cleaned)
await bring(people())
