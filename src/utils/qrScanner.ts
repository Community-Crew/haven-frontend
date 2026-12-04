/**
 * Reads a QR code from a playing <video>. Uses the browser's own
 * BarcodeDetector where there is one (Chrome, Android WebView) and falls back
 * to jsQR (iPhone/Safari, Firefox), which is only loaded when needed.
 */
export type QrReader = (video: HTMLVideoElement) => Promise<string | null>

interface DetectedBarcode {
    rawValue: string
}

interface NativeBarcodeDetector {
    detect(source: CanvasImageSource): Promise<DetectedBarcode[]>
}

declare global {
    interface Window {
        BarcodeDetector?: {
            new(options: { formats: string[] }): NativeBarcodeDetector
            getSupportedFormats(): Promise<string[]>
        }
    }
}

async function nativeReader(): Promise<QrReader | null> {
    if (!window.BarcodeDetector) return null
    try {
        if (!(await window.BarcodeDetector.getSupportedFormats()).includes('qr_code')) return null
    } catch {
        return null
    }
    const detector = new window.BarcodeDetector({formats: ['qr_code']})

    return async (video) => (await detector.detect(video))[0]?.rawValue ?? null
}

async function jsQrReader(): Promise<QrReader> {
    const {default: jsQR} = await import('jsqr')
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', {willReadFrequently: true})!

    return async (video) => {
        if (!video.videoWidth) return null
        // Downscaled: plenty for a QR code held up to the camera, and fast.
        const scale = Math.min(1, 640 / video.videoWidth)
        canvas.width = Math.round(video.videoWidth * scale)
        canvas.height = Math.round(video.videoHeight * scale)
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        const image = context.getImageData(0, 0, canvas.width, canvas.height)

        return jsQR(image.data, image.width, image.height, {inversionAttempts: 'dontInvert'})?.data ?? null
    }
}

export async function createQrReader(): Promise<QrReader> {
    return (await nativeReader()) ?? jsQrReader()
}
