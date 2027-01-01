import {
  AWS_FORM,
  AWS_JSON,
  AWS_METHODS,
  AWS_QUERY_VERSIONS,
  AWS_QUEUE_JSON,
  AWS_QUEUE_TARGET,
  AWS_SERVICES,
  AWS_TARGET_HEADER,
} from '#api/constants/aws'
import { awsQueryOf } from '#api/lib/dashboard/aws-signature'
import { awsXmlOf } from '#api/lib/dashboard/aws-xml'
import { serviceObject } from '#api/lib/dashboard/service-address'
import type {
  AwsAnswer,
  AwsJsonRequest,
  AwsQueryRequest,
  AwsRestRequest,
  AwsXmlNode,
} from '#api/types/interfaces/aws'
import type { AwsAsk } from '#api/types/types/aws'

const textOf = ({ bytes }: AwsAnswer): string => new TextDecoder().decode(bytes)

const objectOf = (answer: AwsAnswer): Record<string, unknown> => {
  try {
    return serviceObject(JSON.parse(textOf(answer) || '{}'))
  } catch {
    return {}
  }
}

export const awsRest = async (
  ask: AwsAsk,
  { body, ...request }: AwsRestRequest,
): Promise<Record<string, unknown>> =>
  objectOf(
    await ask({
      ...request,
      service: AWS_SERVICES.SES,
      ...(body === undefined
        ? {}
        : { body: JSON.stringify(body), headers: { 'content-type': AWS_JSON } }),
    }),
  )

export const awsQuery = async (
  ask: AwsAsk,
  { service, operation, params = {}, ...request }: AwsQueryRequest,
): Promise<AwsXmlNode> =>
  awsXmlOf(
    textOf(
      await ask({
        ...request,
        service,
        method: AWS_METHODS.POST,
        needs: `${service}:${operation}`,
        headers: { 'content-type': AWS_FORM },
        body: awsQueryOf({
          Action: operation,
          Version: AWS_QUERY_VERSIONS[service] ?? '',
          ...params,
        }),
      }),
    ),
  )

export const awsQueue = async (
  ask: AwsAsk,
  { operation, body, needs, ...request }: AwsJsonRequest,
): Promise<Record<string, unknown>> =>
  objectOf(
    await ask({
      ...request,
      service: AWS_SERVICES.SQS,
      method: AWS_METHODS.POST,
      needs: needs ?? `${AWS_SERVICES.SQS}:${operation}`,
      headers: {
        'content-type': AWS_QUEUE_JSON,
        [AWS_TARGET_HEADER]: `${AWS_QUEUE_TARGET}${operation}`,
      },
      body: JSON.stringify(body),
    }),
  )
