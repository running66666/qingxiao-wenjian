const PREFIX = '/art/approved/battle-vfx/'

export function vfxKey(href: string): string | null {
  if (!href) return null
  const path = href.startsWith(PREFIX) ? href.slice(PREFIX.length) : href.replace(/^\//, '')
  if (!path) return null
  return `vfx:${path}`
}
