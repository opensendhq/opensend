import { RETRY } from '@/data/runtime'

const Backoff = (attempt: number, base: number = RETRY.BASE_BACKOFF_MS, ceiling: number = RETRY.MAX_BACKOFF_MS): number => {
    const limit = Math.min(ceiling, base * 2 ** attempt)

    return Math.round(limit * (0.5 + Math.random() * 0.5))
}

export default Backoff