/**
 * RFC 6238 time-based codes (HMAC-SHA1), matching the backend's
 * App\Support\Totp and Google Wallet's TOTP_SHA1 rotating barcodes.
 */
const hexToBytes = (hex: string): Uint8Array<ArrayBuffer> => {
    const bytes = new Uint8Array(hex.length / 2)
    for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
    return bytes
}

export async function totp(secretHex: string, timestampSeconds: number, period: number, digits: number): Promise<string> {
    const key = await crypto.subtle.importKey('raw', hexToBytes(secretHex), {name: 'HMAC', hash: 'SHA-1'}, false, ['sign'])
    const counter = new DataView(new ArrayBuffer(8))
    counter.setBigUint64(0, BigInt(Math.floor(timestampSeconds / period)))
    const hash = new Uint8Array(await crypto.subtle.sign('HMAC', key, counter.buffer))
    const offset = hash[19]! & 0x0f
    const value = ((hash[offset]! & 0x7f) << 24) | (hash[offset + 1]! << 16) | (hash[offset + 2]! << 8) | hash[offset + 3]!

    return String(value % 10 ** digits).padStart(digits, '0')
}
