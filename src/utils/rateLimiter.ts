const RATE_KEY = 'aura_upload_times'
const MAX_UPLOADS = 5
const WINDOW_MS = 10 * 60 * 1000 // 10 minutes

export function checkUploadRateLimit(): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now()
  let times: number[] = []
  try {
    const raw = localStorage.getItem(RATE_KEY)
    times = raw ? JSON.parse(raw) : []
  } catch { times = [] }

  const recent = times.filter(t => now - t < WINDOW_MS)

  if (recent.length >= MAX_UPLOADS) {
    const oldest = Math.min(...recent)
    const waitMs = WINDOW_MS - (now - oldest)
    return { allowed: false, waitSeconds: Math.ceil(waitMs / 1000) }
  }

  recent.push(now)
  try { localStorage.setItem(RATE_KEY, JSON.stringify(recent)) } catch { /* ignore */ }
  return { allowed: true }
}

// Strip EXIF and metadata by redrawing through a canvas.
// Returns a new clean blob URL; caller must revoke it when done.
export function stripExifAndCreateUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const tempUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(tempUrl)
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('canvas')); return }
      ctx.drawImage(img, 0, 0)
      canvas.toBlob(blob => {
        if (!blob) { reject(new Error('canvas')); return }
        resolve(URL.createObjectURL(blob))
      }, 'image/jpeg', 0.92)
    }
    img.onerror = () => { URL.revokeObjectURL(tempUrl); reject(new Error('load')) }
    img.src = tempUrl
  })
}
