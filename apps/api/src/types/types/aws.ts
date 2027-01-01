import type { AwsAnswer, AwsMethods, AwsRequest, AwsServices } from '#api/types/interfaces/aws'

export type AwsService = AwsServices[keyof AwsServices]

export type AwsMethod = AwsMethods[keyof AwsMethods]

export type AwsAsk = (request: AwsRequest) => Promise<AwsAnswer>
