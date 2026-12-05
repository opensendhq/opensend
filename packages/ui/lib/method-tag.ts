import type { HttpMethod } from '#ui/types/types/docs'
import { HTTP_METHOD_VALUES } from '#ui/constants/docs'

export const isKnown = (method: string): method is HttpMethod => HTTP_METHOD_VALUES.has(method)
