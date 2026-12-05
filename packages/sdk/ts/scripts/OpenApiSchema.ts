export type OpenApiSchema = {
    $ref?: string
    oneOf?: Array<OpenApiSchema>
    allOf?: Array<OpenApiSchema>
    properties?: Record<string, OpenApiSchema>
}