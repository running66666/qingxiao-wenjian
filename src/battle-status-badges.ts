import { imageOf } from './assets'
import type { Engine, Rect } from './engine'
import type { CardSlot } from './vendor/ui/battle-page-layout'
import type { Combatant } from './vendor/types'

/** r1.2 显示格与排法。y 按槽写死，不按血条临时抬移。 */
export const BADGE_SIZE = { w: 28, h: 34 } as const
export const BADGE_ANCHOR_X = 117
export const BADGE_STRIDE_X = -30
export const BADGE_ROW_STRIDE_Y = -36
export const BADGE_MAX_PER_ROW = 4

export const BADGE_SLOT_Y: Record<string, { yRow1: number; yRow2: number }> = {
  E1: { yRow1: 108, yRow2: 72 },
  E2: { yRow1: 108, yRow2: 72 },
  E3: { yRow1: 108, yRow2: 72 },
  E4: { yRow1: 108, yRow2: 72 },
  E5: { yRow1: 109, yRow2: 73 },
  E6: { yRow1: 109, yRow2: 73 },
  A1: { yRow1: 103, yRow2: 67 },
  A2: { yRow1: 103, yRow2: 67 },
  A3: { yRow1: 103, yRow2: 67 },
  A4: { yRow1: 104, yRow2: 68 },
  A6: { yRow1: 104, yRow2: 68 },
  A5: { yRow1: 105, yRow2: 69 },
}

/** 右到左、再下到上的建议顺序。 */
export const BADGE_PRIORITY = [
  'dingshen',
  'fengxi',
  'chizhi',
  'beitiaofeng',
  'zhuoshao',
  'pojia',
  'chaofeng',
  'guwu',
] as const

export type BadgeId = (typeof BADGE_PRIORITY)[number]

const BADGE_META: Record<BadgeId, { name: string; kind: 'buff' | 'debuff' }> = {
  dingshen: { name: '定身', kind: 'debuff' },
  fengxi: { name: '封息', kind: 'debuff' },
  chizhi: { name: '迟滞', kind: 'debuff' },
  beitiaofeng: { name: '被嘲讽', kind: 'debuff' },
  zhuoshao: { name: '灼烧', kind: 'debuff' },
  pojia: { name: '破甲', kind: 'debuff' },
  chaofeng: { name: '嘲讽', kind: 'buff' },
  guwu: { name: '鼓舞', kind: 'buff' },
}

const SHELL_WELL = {
  buff: [3, 4, 25, 30] as const,
  debuff: [2, 1, 26, 32] as const,
}

export type StatusBadge = { id: BadgeId; name: string; kind: 'buff' | 'debuff'; turns: number }

/**
 * 被嘲讽（显示派生，不改索敌/伤害）：
 * pickFoes 对非全体/非前排全体/非后排全体技能，若敌方场上存在 taunt>0 的单位，
 * 就把索敌池改成这些嘲讽单位（多个则全部进入池，再按原 pickOne 计分选取）。
 * 因此：己方场上存活单位，在对方场上至少有一个嘲讽时，显示「被嘲讽」。
 * 剩余回合取对方场上存活嘲讽单位的 taunt 最大值——嘲讽全部结束前，索敌都会被改。
 */
export function derivedTauntedTurns(unit: Combatant, units: Combatant[]): number {
  if (!unit.alive || !unit.onField) return 0
  const foeSide = unit.side === 'ally' ? 'foe' : 'ally'
  let max = 0
  for (const other of units) {
    if (!other.alive || !other.onField || other.side !== foeSide) continue
    if (other.taunt > max) max = other.taunt
  }
  return max
}

export function collectStatusBadges(unit: Combatant, units: Combatant[]): StatusBadge[] {
  if (!unit.alive || !unit.onField) return []
  const raw: Partial<Record<BadgeId, number>> = {}
  if (unit.stun > 0) raw.dingshen = unit.stun
  if (unit.silence > 0) raw.fengxi = unit.silence
  if (unit.slow > 0) raw.chizhi = unit.slow
  const taunted = derivedTauntedTurns(unit, units)
  if (taunted > 0) raw.beitiaofeng = taunted
  if (unit.burnTurns > 0 && unit.burn > 0) raw.zhuoshao = unit.burnTurns
  if (unit.armorBreakTurns > 0 && unit.armorBreak > 0) raw.pojia = unit.armorBreakTurns
  if (unit.taunt > 0) raw.chaofeng = unit.taunt
  if (unit.atkBuffTurns > 0 && unit.atkBuff > 0) raw.guwu = unit.atkBuffTurns
  const out: StatusBadge[] = []
  for (const id of BADGE_PRIORITY) {
    const turns = raw[id]
    if (!turns || turns <= 0) continue
    const meta = BADGE_META[id]
    out.push({ id, name: meta.name, kind: meta.kind, turns })
  }
  return out
}

export function badgeLocalRect(slotId: string, index: number): Rect | null {
  const ys = BADGE_SLOT_Y[slotId]
  if (!ys) return null
  const col = index % BADGE_MAX_PER_ROW
  const row = Math.floor(index / BADGE_MAX_PER_ROW)
  const y = row === 1 ? ys.yRow2 : ys.yRow1 + row * BADGE_ROW_STRIDE_Y
  return {
    x: BADGE_ANCHOR_X + col * BADGE_STRIDE_X,
    y,
    w: BADGE_SIZE.w,
    h: BADGE_SIZE.h,
  }
}

function iconDest(kind: 'buff' | 'debuff', badge: Rect): Rect {
  const [wx0, wy0, wx1, wy1] = SHELL_WELL[kind]
  const margin = 1
  const boxW = Math.max(8, wx1 - wx0 - margin * 2)
  const boxH = Math.max(8, wy1 - wy0 - margin * 2)
  const x = wx0 + margin
  const y = Math.max(0, wy0 + margin - 1)
  const iw = 18
  const ih = 18
  return {
    x: badge.x + x + Math.floor((boxW - iw) / 2),
    y: badge.y + y + Math.floor((boxH - ih) / 2),
    w: iw,
    h: ih,
  }
}

function typeKey(turns: number): string | null {
  if (turns < 1) return null
  const shown = turns > 9 ? 9 : turns
  return `battle-badge-type-${shown}`
}

export function drawUnitStatusBadges(engine: Engine, slot: CardSlot, unit: Combatant, units: Combatant[]) {
  const badges = collectStatusBadges(unit, units)
  if (!badges.length) return
  if (!imageOf('battle-badge-shell-debuff') && !imageOf('battle-badge-shell-buff')) return
  for (let i = 0; i < badges.length; i++) {
    const local = badgeLocalRect(slot.id, i)
    if (!local) continue
    const dest = { x: slot.x + local.x, y: slot.y + local.y, w: local.w, h: local.h }
    const badge = badges[i]!
    const shellKey = badge.kind === 'buff' ? 'battle-badge-shell-buff' : 'battle-badge-shell-debuff'
    engine.drawAsset(shellKey, dest)
    engine.drawAsset(`battle-badge-icon-${badge.id}`, iconDest(badge.kind, dest))
    const typ = typeKey(badge.turns)
    if (typ) engine.drawAsset(typ, dest)
  }
}
