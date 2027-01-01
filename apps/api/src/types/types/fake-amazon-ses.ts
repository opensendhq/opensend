import type {
  FakeAmazonBucket,
  FakeAmazonCall,
  FakeAmazonLimits,
} from '#api/types/interfaces/fake-amazon-ses'

export type FakeAmazonLimit = FakeAmazonLimits[keyof FakeAmazonLimits]

export type FakeAmazonHandler = (call: FakeAmazonCall) => Response

export type FakeAmazonBucketSetting = keyof Pick<FakeAmazonBucket, 'policy' | 'lifecycle'>
