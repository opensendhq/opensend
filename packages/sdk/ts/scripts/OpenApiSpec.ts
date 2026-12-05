import type { OpenApiOperation } from '@/ts/scripts/OpenApiOperation'
import type { OpenApiSchema } from '@/ts/scripts/OpenApiSchema'
import type { OpenApiWebhook } from '@/ts/scripts/OpenApiWebhook'

export type OpenApiSpec = {
    paths?: Record<string, Record<string, OpenApiOperation>>
    webhooks?: Record<string, OpenApiWebhook>
    components?: { schemas?: Record<string, OpenApiSchema> }
}