const RetryAfter = (value: string | null): number | undefined => {
    if (!value) return undefined

    const seconds = Number(value)

    if (Number.isFinite(seconds) && seconds >= 0) return seconds

    const at = Date.parse(value)

    if (!Number.isNaN(at)) return Math.max(0, Math.ceil((at - Date.now()) / 1000))

    return undefined
}

export default RetryAfter