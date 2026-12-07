import type { z } from 'zod'

export type InputIssue = z.core.$ZodIssue

export type InputIssuePath = readonly PropertyKey[]
