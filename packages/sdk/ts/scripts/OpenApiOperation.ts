type OpenApiEnumItems = {
    enum?: Array<string>
}

export type OpenApiRequestSchema = {
    properties?: Record<string, { items?: OpenApiEnumItems }>
}

export type OpenApiOperation = {
    summary?: string
    tags?: Array<string>
    security?: Array<Record<string, Array<string>>>
    'x-required-scopes'?: Array<string>
    requestBody?: {
        content?: Record<string, { schema?: OpenApiRequestSchema }>
    }
}