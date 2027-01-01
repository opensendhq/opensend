import { amazonSesRegionOf } from '#api/constants/amazon-ses-names'
import {
  FAKE_AMAZON_ACCOUNT,
  FAKE_AMAZON_NAMED,
  FAKE_AMAZON_PLUS,
  FAKE_AMAZON_PROVED,
  FAKE_AMAZON_RULE_FIELD,
  FAKE_AMAZON_RULE_NAME,
  FAKE_AMAZON_RULE_STOP,
  FAKE_AMAZON_RULES_MAX,
  FAKE_AMAZON_SETUP_OBJECT,
} from '#api/constants/fake-amazon-ses'
import {
  fakeAllows,
  fakeRefused,
  fakeText,
  fakeWritten,
  fakeXml,
} from '#api/testing/fake-amazon-door'
import type {
  FakeAmazonCall,
  FakeAmazonRule,
  FakeAmazonRuleSet,
  FakeAmazonState,
  FakeAmazonVerdict,
  FakeAmazonWorld,
} from '#api/types/interfaces/fake-amazon-ses'
import type { FakeAmazonHandler } from '#api/types/types/fake-amazon-ses'

const isStored = (
  { buckets }: FakeAmazonState,
  { bucket: name, prefix }: FakeAmazonRule,
  arn: string,
  leaf: string,
  bytes: Uint8Array<ArrayBuffer>,
): boolean => {
  const bucket = buckets[name]
  const allowed =
    bucket &&
    fakeAllows(bucket.policy, {
      service: 'ses.amazonaws.com',
      action: 's3:PutObject',
      resource: `arn:aws:s3:::${name}/${prefix}${leaf}`,
      account: FAKE_AMAZON_ACCOUNT,
      arn,
    })
  if (!bucket || !allowed) return false
  bucket.objects.set(`${prefix}${leaf}`, bytes)
  return true
}

const ruleArnOf = (
  { arnOf }: FakeAmazonWorld,
  { name: set }: FakeAmazonRuleSet,
  { name }: FakeAmazonRule,
): string => arnOf('ses', `receipt-rule-set/${set}:receipt-rule/${name}`)

const isMatched = (pattern: string, address: string): boolean => {
  const [, domain = ''] = address.toLowerCase().split('@')
  const wanted = pattern.toLowerCase()
  if (wanted.includes('@')) return address.toLowerCase().replace(FAKE_AMAZON_PLUS, '@') === wanted
  return wanted.startsWith('.') ? domain.endsWith(wanted) : domain === wanted
}

export const fakeArrived = (
  world: FakeAmazonWorld,
  from: string,
  to: string[],
  raw: string,
  verdicts: Record<string, string>,
): string | null => {
  const { state, now, next, published } = world
  const set = state.ruleSets[state.active]
  if (!set) return null
  const messageId = next('arrived')
  const said = (name: string): FakeAmazonVerdict => ({ status: verdicts[name] ?? 'PASS' })
  let kept: string | null = null
  for (const rule of set.rules) {
    const recipients = to.filter(
      (address) =>
        rule.enabled &&
        (rule.recipients.length === 0 ||
          rule.recipients.some((pattern) => isMatched(pattern, address))),
    )
    if (recipients.length === 0 || !rule.bucket) continue
    const arn = ruleArnOf(world, set, rule)
    if (!isStored(state, rule, arn, messageId, new TextEncoder().encode(raw))) continue
    kept = `${rule.prefix}${messageId}`
    const at = new Date(now()).toISOString()
    published(
      rule.topicArn,
      JSON.stringify({
        notificationType: 'Received',
        mail: {
          timestamp: at,
          source: from,
          messageId,
          destination: to,
          headersTruncated: false,
          headers: [],
          commonHeaders: {},
        },
        receipt: {
          timestamp: at,
          processingTimeMillis: 1,
          recipients,
          spamVerdict: said('spam'),
          virusVerdict: said('virus'),
          spfVerdict: said('spf'),
          dkimVerdict: said('dkim'),
          dmarcVerdict: said('dmarc'),
          action: {
            type: 'S3',
            topicArn: rule.topicArn,
            bucketName: rule.bucket,
            objectKeyPrefix: rule.prefix,
            objectKey: state.bareKeys ? messageId : kept,
          },
        },
      }),
      arn,
    )
  }
  return kept
}

const ruleShown = ({
  name,
  enabled,
  tls,
  recipients,
  bucket,
  prefix,
  topicArn,
  scans,
}: FakeAmazonRule): string => {
  const people = recipients.map((each) => `<member>${fakeWritten(each)}</member>`).join('')
  const stored = `<member><S3Action><BucketName>${bucket}</BucketName><ObjectKeyPrefix>${prefix}</ObjectKeyPrefix><TopicArn>${topicArn}</TopicArn></S3Action></member>`
  return `<member><Name>${name}</Name><Enabled>${enabled}</Enabled><TlsPolicy>${tls}</TlsPolicy><Recipients>${people}</Recipients><Actions>${bucket ? stored : FAKE_AMAZON_RULE_STOP}</Actions><ScanEnabled>${scans}</ScanEnabled></member>`
}

export const fakeRulesHandled = (world: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const { state, published } = world
  const answered = (call: FakeAmazonCall, result: string): Response =>
    amazonSesRegionOf(state.key.region)?.receives
      ? fakeXml(call.operation, 'http://ses.amazonaws.com/doc/2010-12-01/', result)
      : refuse(call, 'InvalidAction', `Could not find operation ${call.operation}`)

  const refuse = (call: FakeAmazonCall, code: string, message: string): Response =>
    fakeRefused(call, { status: 400, code, message })

  const withSet = (call: FakeAmazonCall, work: (set: FakeAmazonRuleSet) => Response): Response => {
    const name = fakeText(call.body.RuleSetName)
    const set = state.ruleSets[name]
    return set ? work(set) : refuse(call, 'RuleSetDoesNotExist', `Rule set does not exist: ${name}`)
  }

  const ruleOf = ({ body }: FakeAmazonCall): FakeAmazonRule => ({
    name: fakeText(body['Rule.Name']),
    enabled: body['Rule.Enabled'] === 'true',
    scans: body['Rule.ScanEnabled'] === 'true',
    tls: fakeText(body['Rule.TlsPolicy']),
    recipients: Object.entries(body)
      .filter(([name]) => name.startsWith('Rule.Recipients.member.'))
      .map(([, value]) => fakeText(value)),
    bucket: fakeText(body[`${FAKE_AMAZON_RULE_FIELD}BucketName`]),
    prefix: fakeText(body[`${FAKE_AMAZON_RULE_FIELD}ObjectKeyPrefix`]),
    topicArn: fakeText(body[`${FAKE_AMAZON_RULE_FIELD}TopicArn`]),
  })

  const written = (
    call: FakeAmazonCall,
    set: FakeAmazonRuleSet,
    rule: FakeAmazonRule,
    held: FakeAmazonRule | undefined,
  ): Response => {
    const { bucket, topicArn, name } = rule
    if (!FAKE_AMAZON_RULE_NAME.test(name)) return refuse(call, 'ValidationError', 'Bad rule name.')
    const arn = ruleArnOf(world, set, rule)
    const proof = new TextEncoder().encode('Amazon SES may write to this bucket.')
    if (!isStored(state, rule, arn, FAKE_AMAZON_SETUP_OBJECT, proof)) {
      return refuse(call, 'InvalidS3Configuration', `Could not write to bucket: ${bucket}`)
    }
    if (!published(topicArn, FAKE_AMAZON_PROVED, arn)) {
      return refuse(call, 'InvalidSnsTopic', `Invalid SNS topic: ${topicArn}`)
    }
    set.rules = held
      ? set.rules.map((each) => (each === held ? rule : each))
      : [rule, ...set.rules]
    return answered(call, '')
  }

  return {
    DescribeActiveReceiptRuleSet: (call) => {
      const set = state.ruleSets[state.active]
      return answered(
        call,
        set
          ? `<Metadata><Name>${set.name}</Name><CreatedTimestamp>2026-01-01T00:00:00Z</CreatedTimestamp></Metadata><Rules>${set.rules.map(ruleShown).join('')}</Rules>`
          : '',
      )
    },
    CreateReceiptRuleSet: (call) => {
      const name = fakeText(call.body.RuleSetName)
      if (!FAKE_AMAZON_NAMED.test(name)) return refuse(call, 'ValidationError', 'Bad set name.')
      if (state.ruleSets[name]) return refuse(call, 'AlreadyExists', `Rule set exists: ${name}`)
      state.ruleSets[name] = { name, rules: [] }
      return answered(call, '')
    },
    SetActiveReceiptRuleSet: (call) => {
      if (call.body.RuleSetName === undefined) {
        state.active = ''
        return answered(call, '')
      }
      return withSet(call, ({ name }) => {
        state.active = name
        return answered(call, '')
      })
    },
    DeleteReceiptRuleSet: (call) => {
      const name = fakeText(call.body.RuleSetName)
      if (state.active === name) return refuse(call, 'CannotDelete', 'The rule set is active.')
      delete state.ruleSets[name]
      return answered(call, '')
    },
    CreateReceiptRule: (call) =>
      withSet(call, (set) => {
        const rule = ruleOf(call)
        if (set.rules.some(({ name }) => name === rule.name)) {
          return refuse(call, 'AlreadyExists', `Rule already exists: ${rule.name}`)
        }
        return set.rules.length >= FAKE_AMAZON_RULES_MAX
          ? refuse(call, 'LimitExceeded', 'Too many rules in this rule set.')
          : written(call, set, rule, undefined)
      }),
    UpdateReceiptRule: (call) =>
      withSet(call, (set) => {
        const rule = ruleOf(call)
        const held = set.rules.find(({ name }) => name === rule.name)
        return held
          ? written(call, set, rule, held)
          : refuse(call, 'RuleDoesNotExist', `Rule does not exist: ${rule.name}`)
      }),
    DeleteReceiptRule: (call) =>
      withSet(call, (set) => {
        const name = fakeText(call.body.RuleName)
        set.rules = set.rules.filter((rule) => rule.name !== name)
        return answered(call, '')
      }),
  }
}
