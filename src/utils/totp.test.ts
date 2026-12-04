import {describe, expect, it} from 'vitest'
import {totp} from './totp'

// RFC 6238 appendix B, SHA-1 key "12345678901234567890".
const secret = '3132333435363738393031323334353637383930'

describe('totp', () => {
    it.each([
        [59, '94287082'],
        [1111111109, '07081804'],
        [1234567890, '89005924'],
        [2000000000, '69279037'],
    ])('matches the RFC test vector at %i', async (time, code) => {
        expect(await totp(secret, time, 30, 8)).toBe(code)
    })
})
