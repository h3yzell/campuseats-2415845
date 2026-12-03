import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatSpecialCountdown } from '../features.js'

describe('formatSpecialCountdown', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2026-12-03T12:00:00+08:00'))
    })

    afterEach(() => vi.useRealTimers())

    it('formats two hours and five minutes', () => {
        const endsAt = Date.parse('2026-12-03T14:05:00+08:00')
        expect(formatSpecialCountdown(endsAt, Date.now())).toBe('02:05:00')
    })

    it('formats less than one minute', () => {
        const endsAt = Date.parse('2026-12-03T12:00:09+08:00')
        expect(formatSpecialCountdown(endsAt, Date.now())).toBe('00:00:09')
    })

    it('returns null when the special has ended', () => {
        const now = Date.now()
        expect(formatSpecialCountdown(now, now)).toBeNull()
        expect(formatSpecialCountdown(now - 1000, now)).toBeNull()
    })
})
