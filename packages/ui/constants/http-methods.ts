import type { HttpMethods } from '#ui/types/interfaces/docs'
import { valuesOf } from '@repo/api/constants/sets'

export const HTTP_METHODS: HttpMethods = {
  GET: 'GET',
  POST: 'POST',
  PATCH: 'PATCH',
  PUT: 'PUT',
  DELETE: 'DELETE',
}

export const HTTP_METHOD_VALUES: Set<string> = new Set<string>(valuesOf(HTTP_METHODS))
