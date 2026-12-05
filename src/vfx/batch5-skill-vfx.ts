import { vfxBatch5Spec } from './vfx-specs'
import type { BattleState } from '../vendor/types'
import type { Batch5VisualEvent, ObservedSlot } from '../vendor/logic/batch5-vfx-events'
import { CARD_SLOTS } from '../vendor/ui/battle-page-layout'
export const BATCH5_BASE = '/art/approved/battle-vfx/batch5-shen-tie-su-r1/'
function spec(){ return vfxBatch5Spec() }
export function batch5Version(){ return spec()?.version ?? '' }
export type Batch5Part = { uid: string; role: 'cast' | 'hit'; slotId: string; asset: string; x: number; y: number; size: number; opacity: number }
function actualSlot(battle: BattleState, uid: string, observed: ObservedSlot) {
  const unit = battle.units.find(u => u.uid === uid && u.onField && u.side === observed.side && u.position === observed.position)
  return unit ? CARD_SLOTS.find(s => s.side === observed.side && s.position === observed.position) : undefined
}
function sprite(item: readonly (string | number)[]) {
  const asset = item[0], d = item[1], alpha = item[2]
  if (typeof asset !== 'string' || typeof d !== 'number' || typeof alpha !== 'number') return null
  return { asset, d, alpha }
}
export function batch5Parts(events: readonly Batch5VisualEvent[], tick: number, battle: BattleState): Batch5Part[] {
  const current = spec()
  if (!current || tick < 0 || tick >= current.clearTick || !events.length) return []
  const first = events[0]!
  const table = current.skills[first.skillId]
  const row = table?.table.find(t => t.tick === tick)
  if (!row) return []
  const parts: Batch5Part[] = []
  const add = (uid: string, observed: ObservedSlot, role: Batch5Part['role'], asset: string, d: number, alpha: number) => {
    if (d <= 0 || alpha <= 0) return
    const slot = actualSlot(battle, uid, observed)
    if (!slot) return
    const scale = slot.w / current.designCardWidth
    const offset = observed.side === 'ally' ? current.allyChestOffset : current.foeChestOffset
    parts.push({
      uid, role, slotId: slot.id, asset,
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
    for (const item of row.other) {
      const part = sprite(item)
      if (part) add(event.targetUid, event.targetSlot, 'hit', part.asset, part.d, part.alpha)
    }
  }
  return parts
}
