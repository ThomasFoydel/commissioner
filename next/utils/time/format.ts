export const timeStringFromSeconds = (secondsRemaining: number, full = true, exact = false) => {
  let seconds = secondsRemaining || 0
  seconds = Number(seconds)
  seconds = Math.abs(seconds)

  const d = Math.floor(seconds / (3600 * 24))
  const h = Math.floor((seconds % (3600 * 24)) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)

  if (full) {
    let res = ''
    res += `${d}d `
    res += `${h}h `
    res += `${m}m `
    res += `${s}s `
    return res
  }
  if (exact) {
    let res = ''
    res += d > 0 ? `${d}d ` : ''
    res += h > 0 ? `${h}h ` : ''
    res += m > 0 ? `${m}m ` : ''
    res += s > 0 ? `${s}s ` : ''
    return res || '0s'
  }
  if (d > 0) return `${d} day${d > 1 ? 's' : ''}`
  if (h > 0) return `${h} hour${h > 1 ? 's' : ''}`
  if (m > 0) return `${m} minute${m > 1 ? 's' : ''}`
  if (h > 0) return `${s} second${s > 1 ? 's' : ''}`
  if (s > 0) return `${s} second${s > 1 ? 's' : ''}`
}
