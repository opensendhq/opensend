import type {
  amazonSesArrival,
  amazonSesEvent,
  amazonSesPerson,
} from '#api/lib/dashboard/amazon-ses-shapes'
import type { AmazonSesMarks } from '#api/types/interfaces/amazon-ses'
import type { z } from 'zod'

export type AmazonSesMark = AmazonSesMarks[keyof AmazonSesMarks]

export type AmazonSesNothing = Record<string, never>

export type AmazonSesEvent = z.output<typeof amazonSesEvent>

export type AmazonSesPerson = z.output<typeof amazonSesPerson>

export type AmazonSesArrived = z.output<typeof amazonSesArrival>
