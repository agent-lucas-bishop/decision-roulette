import { WheelOption } from './types'

export function encodeWheel(name: string, options: WheelOption[]): string {
  const data = JSON.stringify({ n: name, o: options.map(o => [o.label, o.color]) })
  return btoa(encodeURIComponent(data))
}

export function decodeWheel(encoded: string): { name: string; options: WheelOption[] } | null {
  try {
    const data = JSON.parse(decodeURIComponent(atob(encoded)))
    return {
      name: data.n,
      options: data.o.map((o: [string, string]) => ({ label: o[0], color: o[1] }))
    }
  } catch { return null }
}

export function getSharedWheel(): { name: string; options: WheelOption[] } | null {
  const params = new URLSearchParams(window.location.search)
  const w = params.get('w')
  if (w) return decodeWheel(w)
  return null
}

export function buildShareUrl(name: string, options: WheelOption[]): string {
  return `${window.location.origin}?w=${encodeWheel(name, options)}`
}
