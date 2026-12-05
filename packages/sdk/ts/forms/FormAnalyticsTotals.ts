import type { FormStats } from '@/ts/forms/FormStats'

export type FormAnalyticsTotals = FormStats & {
    conversion: number | null
}