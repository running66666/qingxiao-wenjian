let cached = ''
export function audioCreditsText() {
  if (cached) return cached
  const hook = (globalThis as { __qingxiaoReadText?: (path: string) => string }).__qingxiaoReadText
  if (typeof hook === 'function') {
    try { cached = hook('extra-ui/audio-credits.txt') || cached } catch { /* ignore */ }
  }
  const fs = typeof wx !== 'undefined' ? wx.getFileSystemManager : undefined
  if (!cached && typeof fs === 'function') {
    try {
      const data = fs().readFileSync('extra-ui/audio-credits.txt', 'utf8')
      cached = String(data)
    } catch { /* 分包未就绪时后补 */ }
  }
  return cached
}
export function setAudioCredits(text: string) { cached = text }
