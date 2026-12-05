import { vfxApprovedSpec } from './vfx-specs'
import type { BattleState } from '../vendor/types'
import type { ApprovedVisualEvent, ObservedSlot } from '../vendor/logic/approved-vfx-events'
import { CARD_SLOTS } from '../vendor/ui/battle-page-layout'
type SpecSkill = {
  name: string
  kind: string
  hitTick: number
  hitMs: number
  windowMs: number
  ticks: number
  frameMs?: number
  baseKey: string
  assets: Record<string, string>
  table: { tick: number; caster: (string | number)[][]; other: (string | number)[][]; by_slot?: Record<string, (string | number)[][]> }[]
}
type ApprovedSpec = {
  version: string
  designCardWidth: number
  allyChestOffset: number[]
  foeChestOffset: number[]
  bases: Record<string, string>
  skills: Record<string, SpecSkill>
}
function spec() { return vfxApprovedSpec() as ApprovedSpec | null }
export function approvedVfxVersion() { return spec()?.version ?? '' }
export function approvedVfxBases() { return spec()?.bases ?? {} }
export type ApprovedPart = { uid: string; role: 'cast' | 'hit'; slotId: string; href: string; asset: string; x: number; y: number; size: number; opacity: number }
export function approvedFrameUrls() {
  const current = spec()
  if (!current) return []
  const urls: string[] = []
  for (const skill of Object.values(current.skills)) {
    const base = current.bases[skill.baseKey]
    if (!base) continue
    for (const file of Object.values(skill.assets)) urls.push(base + file)
  }
  return [...new Set(urls)]
}
function actualSlot(battle: BattleState, uid: string, observed: ObservedSlot) {
  const unit = battle.units.find(u => u.uid === uid && u.onField && u.side === observed.side && u.position === observed.position)
  return unit ? CARD_SLOTS.find(s => s.side === observed.side && s.position === observed.position) : undefined
}
function sprite(item: readonly (string | number)[]) {
  const asset = item[0], d = item[1], alpha = item[2]
  if (typeof asset !== 'string' || typeof d !== 'number' || typeof alpha !== 'number') return null
  return { asset, d, alpha }
}
/** Short-window ticks use original package frame times inside the 2000 ms action clock; they are not remapped onto the formal 12-beat table. */
export function approvedTick(progress: number, windowMs: number, ticks: number, frameMs: number) {
  if (progress < 0) return -1
  const elapsed = progress * 2000
  if (elapsed >= windowMs) return ticks
  return Math.min(ticks - 1, Math.max(0, Math.floor((elapsed + 1e-12) / frameMs)))
}
export function approvedParts(events: readonly ApprovedVisualEvent[], progress: number, battle: BattleState): { tick: number; parts: ApprovedPart[] } {
  const current = spec()
  if (!current || !events.length) return { tick: -1, parts: [] }
  const first = events[0]!
  const table = current.skills[first.skillId]
  if (!table) return { tick: -1, parts: [] }
  const tick = table.kind === 'short-window'
    ? approvedTick(progress, table.windowMs, table.ticks, table.frameMs ?? 83)
    : (progress >= 1 ? table.ticks : Math.max(0, Math.floor((progress + 1e-12) * table.ticks)))
  if (tick < 0 || tick >= table.ticks) return { tick, parts: [] }
  const row = table.table.find(t => t.tick === tick)
  if (!row) return { tick, parts: [] }
  const base = current.bases[table.baseKey]
  const parts: ApprovedPart[] = []
  const add = (uid: string, observed: ObservedSlot, role: ApprovedPart['role'], asset: string, d: number, alpha: number) => {
    if (d <= 0 || alpha <= 0 || !base) return
    const slot = actualSlot(battle, uid, observed)
    if (!slot) return
    const scale = slot.w / current.designCardWidth
    const offset = observed.side === 'ally' ? current.allyChestOffset : current.foeChestOffset
    const file = table.assets[asset as keyof typeof table.assets] ?? `${asset}-512.png`
    parts.push({
      uid, role, slotId: slot.id, asset, href: base + file,
      x: slot.portrait.x + slot.portrait.w / 2 + offset[0]! * scale,
      y: slot.portrait.y + slot.portrait.h / 2 + offset[1]! * scale,
      size: d * scale, opacity: alpha / 255,
    })
  }
  for (const item of row.caster) {
    const part = sprite(item)
    if (part) add(first.casterUid, first.casterSlot, 'cast', part.asset, part.d, part.alpha)
  }
  const seen = new Set<string>()
  for (const event of events) {
    if (event.skillId !== first.skillId || event.casterUid !== first.casterUid || seen.has(event.targetUid)) continue
    seen.add(event.targetUid)
    const slot = actualSlot(battle, event.targetUid, event.targetSlot)
    const slotted = slot ? row.by_slot?.[slot.id] : undefined
    const items = slotted ?? row.other
    for (const item of items) {
      const part = sprite(item)
      if (part) add(event.targetUid, event.targetSlot, 'hit', part.asset, part.d, part.alpha)
    }
  }
  return { tick, parts }
}
