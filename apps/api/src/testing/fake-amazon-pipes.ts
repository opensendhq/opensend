import {
  FAKE_AMAZON_ACCOUNT,
  FAKE_AMAZON_BATCH_MAX,
  FAKE_AMAZON_BUCKET_NAME,
  FAKE_AMAZON_QUEUE_REST_MS,
  FAKE_AMAZON_REFUSALS,
  FAKE_AMAZON_SECOND_MS,
  FAKE_AMAZON_USER,
  FAKE_AMAZON_VISIBILITY,
  FAKE_AMAZON_VISIBILITY_SECONDS,
} from '#api/constants/fake-amazon-ses'
import {
  fakeAllows,
  fakeJson,
  fakeObject,
  fakeRefused,
  fakeText,
  fakeWritten,
  fakeXml,
} from '#api/testing/fake-amazon-door'
import type {
  FakeAmazonCall,
  FakeAmazonQueue,
  FakeAmazonState,
  FakeAmazonTopic,
  FakeAmazonWorld,
} from '#api/types/interfaces/fake-amazon-ses'
import type {
  FakeAmazonBucketSetting,
  FakeAmazonHandler,
} from '#api/types/types/fake-amazon-ses'
import { createHash } from 'node:crypto'

export const fakePublished = (
  state: FakeAmazonState,
  next: (stem: string) => string,
  now: () => number,
  topicArn: string,
  message: string,
  sourceArn: string,
): boolean => {
  const topic = state.topics[topicArn]
  if (!topic) return false
  const allowed = fakeAllows(topic.policy, {
    service: 'ses.amazonaws.com',
    action: 'sns:Publish',
    resource: topicArn,
    account: FAKE_AMAZON_ACCOUNT,
    arn: sourceArn,
  })
  if (!allowed) return false
  for (const { endpoint, raw } of topic.subscriptions) {
    const queue = state.queues[endpoint.split(':').pop() ?? '']
    const isLetIn =
      queue &&
      fakeAllows(queue.attributes.Policy ?? '', {
        service: 'sns.amazonaws.com',
        action: 'sqs:SendMessage',
        resource: endpoint,
        account: FAKE_AMAZON_ACCOUNT,
        arn: topicArn,
      })
    if (!queue || !isLetIn) continue
    const id = next('msg-')
    queue.messages.push({
      id,
      handle: '',
      body: raw
        ? message
        : JSON.stringify({
            Type: 'Notification',
            MessageId: id,
            TopicArn: topicArn,
            Message: message,
            Timestamp: new Date(now()).toISOString(),
          }),
      taken: 0,
      visibleAt: now(),
    })
  }
  return true
}

const topicsHandled = ({ state, arnOf }: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const answered = (call: FakeAmazonCall, result: string): Response =>
    fakeXml(call.operation, 'http://sns.amazonaws.com/doc/2010-03-31/', result)
  const withTopic = (
    call: FakeAmazonCall,
    work: (topic: FakeAmazonTopic) => string,
  ): Response => {
    const topic = state.topics[fakeText(call.body.TopicArn)]
    return topic
      ? answered(call, work(topic))
      : fakeRefused(call, FAKE_AMAZON_REFUSALS.noTopic)
  }
  return {
    CreateTopic: (call) => {
      const arn = arnOf('sns', fakeText(call.body.Name))
      state.topics[arn] ??= { arn, policy: '', subscriptions: [] }
      return answered(call, `<TopicArn>${arn}</TopicArn>`)
    },
    SetTopicAttributes: (call) =>
      withTopic(call, (topic) => {
        if (call.body.AttributeName === 'Policy') topic.policy = fakeText(call.body.AttributeValue)
        return ''
      }),
    Subscribe: (call) =>
      withTopic(call, (topic) => {
        const endpoint = fakeText(call.body.Endpoint)
        const raw =
          call.body['Attributes.entry.1.key'] === 'RawMessageDelivery' &&
          call.body['Attributes.entry.1.value'] === 'true'
        if (!topic.subscriptions.some((held) => held.endpoint === endpoint)) {
          topic.subscriptions.push({ endpoint, raw })
        }
        return `<SubscriptionArn>${topic.arn}:sub</SubscriptionArn>`
      }),
    DeleteTopic: (call) => {
      delete state.topics[fakeText(call.body.TopicArn)]
      return new Response(
        '<DeleteTopicResponse><ResponseMetadata><RequestId>r</RequestId></ResponseMetadata></DeleteTopicResponse>',
      )
    },
  }
}

const queuesHandled = ({ state, now, next }: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const withQueue = (call: FakeAmazonCall, work: (queue: FakeAmazonQueue) => Response): Response => {
    const name = fakeText(call.body.QueueUrl).split('/').pop() ?? ''
    const queue = state.queues[name]
    return queue ? work(queue) : fakeRefused(call, FAKE_AMAZON_REFUSALS.noQueue)
  }
  const inBatch = (
    call: FakeAmazonCall,
    work: (queue: FakeAmazonQueue, entry: Record<string, unknown>) => boolean,
  ): Response =>
    withQueue(call, (queue) => {
      const entries = (Array.isArray(call.body.Entries) ? call.body.Entries : []).map(fakeObject)
      const ids = entries.map(({ Id }) => fakeText(Id))
      const wrong = (code: string): Response =>
        fakeRefused(call, { status: 400, code: `com.amazonaws.sqs#${code}`, message: code })
      if (entries.length === 0) return wrong('EmptyBatchRequest')
      if (entries.length > FAKE_AMAZON_BATCH_MAX) return wrong('TooManyEntriesInBatchRequest')
      if (new Set(ids).size !== ids.length) return wrong('BatchEntryIdsNotDistinct')
      const done = entries.map((entry) => ({ Id: entry.Id, ok: work(queue, entry) }))
      return fakeJson({
        Successful: done.filter(({ ok }) => ok).map(({ Id }) => ({ Id })),
        Failed: done
          .filter(({ ok }) => !ok)
          .map(({ Id }) => ({ Id, Code: 'ReceiptHandleIsInvalid', SenderFault: true })),
      })
    })
  return {
    CreateQueue: (call) => {
      const name = fakeText(call.body.QueueName)
      const gone = state.goneQueues[name]
      if (gone !== undefined && now() - gone < FAKE_AMAZON_QUEUE_REST_MS) {
        return fakeRefused(call, {
          status: 400,
          code: 'com.amazonaws.sqs#QueueDeletedRecently',
          message: 'You must wait 60 seconds after deleting a queue before you can create another.',
        })
      }
      const url = `https://sqs.${state.key.region}.amazonaws.com/${FAKE_AMAZON_ACCOUNT}/${name}`
      state.queues[name] ??= { name, url, attributes: {}, messages: [] }
      return fakeJson({ QueueUrl: url })
    },
    GetQueueUrl: (call) => {
      const queue = state.queues[fakeText(call.body.QueueName)]
      return queue
        ? fakeJson({ QueueUrl: queue.url })
        : fakeRefused(call, FAKE_AMAZON_REFUSALS.noQueue)
    },
    SetQueueAttributes: (call) =>
      withQueue(call, (queue) => {
        for (const [name, value] of Object.entries(fakeObject(call.body.Attributes))) {
          queue.attributes[name] = fakeText(value)
        }
        return fakeJson({})
      }),
    ReceiveMessage: (call) =>
      withQueue(call, (queue) => {
        const most = Number(call.body.MaxNumberOfMessages ?? 1)
        const hidden =
          Number(queue.attributes[FAKE_AMAZON_VISIBILITY] ?? FAKE_AMAZON_VISIBILITY_SECONDS) *
          FAKE_AMAZON_SECOND_MS
        const taken = queue.messages.filter(({ visibleAt }) => visibleAt <= now()).slice(0, most)
        for (const message of taken) {
          message.taken += 1
          message.handle = next('handle-')
          message.visibleAt = now() + hidden
        }
        const wanted = call.body.MessageSystemAttributeNames
        const counted = Array.isArray(wanted) && wanted.includes('ApproximateReceiveCount')
        return fakeJson(
          taken.length === 0
            ? {}
            : {
                Messages: taken.map(({ id, handle, body, taken: count }) => ({
                  MessageId: id,
                  ReceiptHandle: handle,
                  MD5OfBody: createHash('md5').update(body).digest('hex'),
                  Body: body,
                  ...(counted
                    ? { Attributes: { ApproximateReceiveCount: String(count) } }
                    : {}),
                })),
              },
        )
      }),
    DeleteMessageBatch: (call) =>
      inBatch(call, (queue, { ReceiptHandle }) => {
        const before = queue.messages.length
        queue.messages = queue.messages.filter(({ handle }) => handle !== ReceiptHandle)
        return queue.messages.length < before
      }),
    ChangeMessageVisibilityBatch: (call) =>
      inBatch(call, (queue, { ReceiptHandle, VisibilityTimeout }) => {
        const message = queue.messages.find(({ handle }) => handle === ReceiptHandle)
        if (message) message.visibleAt = now() + Number(VisibilityTimeout) * FAKE_AMAZON_SECOND_MS
        return Boolean(message)
      }),
    DeleteQueue: (call) =>
      withQueue(call, ({ name }) => {
        delete state.queues[name]
        state.goneQueues[name] = now()
        return fakeJson({})
      }),
  }
}

const storedHandled = ({ state }: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const refusals = FAKE_AMAZON_REFUSALS
  const isChecked = ({ headers, text }: FakeAmazonCall): boolean =>
    headers.get('x-amz-checksum-sha256') === createHash('sha256').update(text).digest('base64')
  const empty = (status: number): Response => new Response(null, { status })
  const configured = (call: FakeAmazonCall, field: FakeAmazonBucketSetting): Response => {
    const bucket = state.buckets[call.bucket]
    if (!bucket) return fakeRefused(call, refusals.noBucket)
    if (!isChecked(call)) return fakeRefused(call, refusals.noChecksum)
    bucket[field] = call.text
    return empty(204)
  }
  return {
    CreateBucket: (call) => {
      const { bucket: name, text } = call
      const { region } = state.key
      if (!FAKE_AMAZON_BUCKET_NAME.test(name)) {
        return fakeRefused(call, { status: 400, code: 'InvalidBucketName', message: 'Not valid.' })
      }
      if (state.takenBuckets.includes(name)) return fakeRefused(call, refusals.bucketTaken)
      if (state.buckets[name]) {
        return region === 'us-east-1' ? empty(200) : fakeRefused(call, refusals.bucketOwned)
      }
      const told = text.includes(`<LocationConstraint>${region}</LocationConstraint>`)
      if (region === 'us-east-1' ? text !== '' : !told) {
        return fakeRefused(call, refusals.bucketPlace)
      }
      state.buckets[name] = { name, region, policy: '', lifecycle: '', objects: new Map() }
      return empty(200)
    },
    PutBucketPolicy: (call) => configured(call, 'policy'),
    PutBucketLifecycleConfiguration: (call) => configured(call, 'lifecycle'),
    ListObjectsV2: (call) => {
      const bucket = state.buckets[call.bucket]
      if (!bucket) return fakeRefused(call, refusals.noBucket)
      const keys = [...bucket.objects.keys()].toSorted().slice(0, 1_000)
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><Name>${call.bucket}</Name><KeyCount>${keys.length}</KeyCount>${keys.map((key) => `<Contents><Key>${fakeWritten(key)}</Key><Size>1</Size></Contents>`).join('')}</ListBucketResult>`,
        { headers: { 'content-type': 'application/xml' } },
      )
    },
    GetObject: (call) => {
      const bucket = state.buckets[call.bucket]
      if (!bucket) return fakeRefused(call, refusals.noBucket)
      const held = bucket.objects.get(call.key)
      return held ? new Response(held) : fakeRefused(call, refusals.noKey)
    },
    DeleteObject: (call) => {
      const bucket = state.buckets[call.bucket]
      if (!bucket) return fakeRefused(call, refusals.noBucket)
      bucket.objects.delete(call.key)
      return empty(204)
    },
    DeleteBucket: (call) => {
      const bucket = state.buckets[call.bucket]
      if (!bucket) return fakeRefused(call, refusals.noBucket)
      if (bucket.objects.size > 0) return fakeRefused(call, refusals.notEmpty)
      delete state.buckets[call.bucket]
      return empty(204)
    },
  }
}

export const fakePipesHandled = (
  world: FakeAmazonWorld,
): Record<string, Record<string, FakeAmazonHandler>> => ({
  sts: {
    GetCallerIdentity: (call) =>
      fakeXml(
        call.operation,
        'https://sts.amazonaws.com/doc/2011-06-15/',
        `<Arn>arn:aws:iam::${FAKE_AMAZON_ACCOUNT}:user/${FAKE_AMAZON_USER}</Arn><UserId>AIDA</UserId><Account>${FAKE_AMAZON_ACCOUNT}</Account>`,
      ),
  },
  sns: topicsHandled(world),
  sqs: queuesHandled(world),
  s3: storedHandled(world),
})
