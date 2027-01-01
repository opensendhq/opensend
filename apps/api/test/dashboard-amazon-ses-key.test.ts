import { describe, expect, test } from 'bun:test'
import { AMAZON_SES_POLICY } from '#api/constants/amazon-ses-names'
import { AWS_KEY_TEMPORARY } from '#api/constants/aws'
import { amazonSesKeyChecked } from '#api/lib/dashboard/amazon-ses-key-check'
import { amazonSesKeyIn, amazonSesKeyOf, amazonSesKeyText } from '#api/lib/dashboard/amazon-ses-key'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { ACCOUNT, KEY } from '#api-test/amazon-ses-world'

const world = (key = KEY) => {
  const api = fakeAmazonSes(KEY, Date.now)
  const checked = () => amazonSesKeyChecked(key, null, { now: Date.now, wait: async () => undefined }, api.fetcher)
  return { api, checked, did: () => api.state.calls.map(({ operation }) => operation) }
}

describe('an access key, asked about at Amazon before it is kept', () => {
  test('is good, and says which account it is of', async () => {
    const { checked, api } = world()
    expect(await checked()).toEqual({ problem: null, accountId: ACCOUNT })
    expect(Object.keys(api.state.identities)).toEqual([])
    expect(Object.keys(api.state.queues)).toEqual([])
    expect(Object.keys(api.state.topics)).toEqual([])
  })

  test('names every missing permission it finds at once', async () => {
    const { checked, api } = world()
    api.state.lacking = ['ses:ListSuppressedDestinations', 'sqs:GetQueueUrl']
    const { problem } = await checked()
    expect(problem).toContain('ses:ListSuppressedDestinations')
    expect(problem).toContain('sqs:GetQueueUrl')
  })

  test('is refused when its secret or its id is wrong', async () => {
    for (const key of [
      { ...KEY, secretAccessKey: `${KEY.secretAccessKey.slice(0, -1)}0` },
      { ...KEY, accessKeyId: 'AKIAI44QH8DHBEXAMPLE' },
    ]) {
      const { problem, accountId } = await world(key).checked()
      expect(problem).toBeString()
      expect(problem).not.toContain(key.secretAccessKey)
      expect(accountId).toBeNull()
    }
  })

  test('is refused as a temporary one, which works with a token alone', async () => {
    const { problem, accountId } = await world({ ...KEY, accessKeyId: 'ASIAIOSFODNN7EXAMPLE' }).checked()
    expect({ problem, accountId }).toEqual({ problem: AWS_KEY_TEMPORARY, accountId: null })
  })

  test('is kept unchecked while Amazon cannot be reached, since that says nothing about the key', async () => {
    const { checked, api } = world()
    api.state.down = true
    expect(await checked()).toEqual({ problem: null, accountId: null })
  })

  test('needs no permission to receive in a Region where Amazon SES takes no mail in', async () => {
    const away = { ...KEY, region: 'ap-south-2' }
    const api = fakeAmazonSes(away, Date.now)
    api.state.lacking = ['ses:DescribeActiveReceiptRuleSet']
    const asked = { now: Date.now, wait: async () => undefined }
    expect((await amazonSesKeyChecked(away, null, asked, api.fetcher)).problem).toBeNull()
    const here = fakeAmazonSes(KEY, Date.now)
    here.state.lacking = ['ses:DescribeActiveReceiptRuleSet']
    expect((await amazonSesKeyChecked(KEY, null, asked, here.fetcher)).problem).toContain(
      'ses:DescribeActiveReceiptRuleSet',
    )
  })

  test('asks only for actions of the policy the dashboard hands out', async () => {
    const allowed = AMAZON_SES_POLICY.Statement.flatMap(({ Action }) => Action)
    const { checked, api, did } = world()
    api.state.lacking = [...allowed]
    const { problem } = await checked()
    expect(did()).toContain('GetCallerIdentity')
    expect(problem).toContain('ses:GetAccount')
  })
})

describe('the text one access key is kept as', () => {
  test('comes back as it went in, with the slashes a secret may have', () => {
    expect(KEY.secretAccessKey).toContain('/')
    expect(amazonSesKeyOf(amazonSesKeyText(KEY))).toEqual(KEY)
  })

  test('is nothing when a part is missing', () => {
    for (const text of ['', 'eu-west-1', 'eu-west-1/AKIAIOSFODNN7EXAMPLE', 'eu-west-1//secret', '/id/secret']) {
      expect(amazonSesKeyOf(text)).toBeNull()
    }
    expect(amazonSesKeyIn({ AWS_SES_REGION: KEY.region, AWS_SES_ACCESS_KEY_ID: KEY.accessKeyId })).toBeNull()
    expect(
      amazonSesKeyIn({
        AWS_SES_REGION: KEY.region,
        AWS_SES_ACCESS_KEY_ID: KEY.accessKeyId,
        AWS_SES_SECRET_ACCESS_KEY: KEY.secretAccessKey,
      }),
    ).toEqual(KEY)
  })
})
