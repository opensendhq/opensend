import { HTTP_METHOD_VALUES } from '#ui/constants/http-methods'
import type { HttpMethod } from '#ui/types/types/docs'

export const isKnown = (method: string): method is HttpMethod => HTTP_METHOD_VALUES.has(method)
