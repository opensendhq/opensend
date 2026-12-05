import type { OpenApiSchema } from '@/ts/scripts/OpenApiSchema'

export type OpenApiWebhook = {
    post?: {
        requestBody?: {
            content?: Record<string, { schema?: OpenApiSchema }>
        }
    }
}