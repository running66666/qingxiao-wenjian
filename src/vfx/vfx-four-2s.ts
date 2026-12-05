import { vfxTables } from './vfx-specs'
import { ACTION_WINDOW_MS, normalizedTick } from './presentation-timing'

// Shapes copied from the four approved executable tables; clock is ALWAYS the current action window.
// Integer tick indices are authoritative: never use rounded t_norm or accumulated frame milliseconds.
export const VFX_FOUR_VERSION = 'four-normalized-2s-r1' as const
export const VFX_FOUR_BASE = '/art/approved/battle-vfx/four-normalized-2s-r1/'
export const VFX_FOUR_TICKS = 12
export const VFX_FOUR_HIT = 2 / VFX_FOUR_TICKS
export const VFX_FOUR_CLEAR = 11 / VFX_FOUR_TICKS
export function VFX_FOUR_TABLES() { return vfxTables() }
export function vfxFourTick(elapsed: number, speed: number) {
  const progress = Math.max(0, elapsed) * Math.max(1, speed) / ACTION_WINDOW_MS
  return progress >= 1 ? VFX_FOUR_TICKS : normalizedTick(progress, VFX_FOUR_TICKS)
}
export type QiPart = { role: 'swing' | 'hit' | 'cinnabar'; asset: string; size: number; opacity: number }
export function swordQiParts(tick: number): QiPart[] {
  const tables = vfxTables()
  if (!tables) return []
  const t = tables.sword_qi_r1c[tick]
  if (!t) return []
  const parts: QiPart[] = []
  if (t.sw_d && t.sw_a) parts.push({ role: 'swing', asset: 'qi-body-512.png', size: t.sw_d, opacity: t.sw_a / 255 })
  if (t.ht_d && t.ht_a) parts.push({ role: 'hit', asset: 'qi-body-512.png', size: t.ht_d, opacity: t.ht_a / 255 })
  if (t.cin && t.cin_d && t.cin_a) parts.push({ role: 'cinnabar', asset: `cinnabar-${t.cin}-512.png`, size: t.cin_d, opacity: t.cin_a / 255 })
  return parts
}
export const SWORD_QI_FRAME_URLS = ['qi-body', 'cinnabar-contact', 'cinnabar-peak', 'cinnabar-scatter'].map(n => VFX_FOUR_BASE + 'sword-qi/' + n + '-512.png')
export function petBiteTimeline() {
  const tables = vfxTables()
  if (!tables) return [] as { tick: number; swing: string | null; hit: string | null }[]
  return tables.pet_bite.map((t, tick) => ({ tick,
    swing: t.swing ? `${VFX_FOUR_BASE}pet-bite/swing/frames/${t.swing}.png` : null,
    hit: t.hit ? `${VFX_FOUR_BASE}pet-bite/hit/frames/${t.hit}.png` : null,
  }))
}
