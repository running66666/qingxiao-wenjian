import { ENHANCE_MAX, FABAO_EFFECT_TEXT } from './vendor/logic/inventory'
import type { FabaoEffectId, ItemInstance } from './vendor/types'

export const COMPARE_SLOTS = {
  headerLeft: { x: 100, y: 327, w: 232, h: 47 },
  headerRight: { x: 386, y: 327, w: 236, h: 47 },
  iconLeft: { x: 132, y: 446, w: 171, h: 228 },
  iconRight: { x: 419, y: 446, w: 170, h: 228 },
  nameLeft: { x: 125, y: 729, w: 182, h: 47 },
  nameRight: { x: 411, y: 729, w: 183, h: 47 },
  statsLeft: { x: 90, y: 800, w: 250, h: 130 },
  statsRight: { x: 380, y: 800, w: 250, h: 130 },
  cancel: { x: 115, y: 996, w: 215, h: 85 },
  replace: { x: 377, y: 996, w: 226, h: 85 },
} as const

export const COMPARE_STAT_BASELINES = [856, 894] as const
export const COMPARE_STAT_STEP = 38
export const COMPARE_INK = '#2a1a0c'
export const COMPARE_GOLD = '#ecc684'
export const COMPARE_GOLD_STROKE = 'rgb(58, 34, 12)'

export function compareStatLines(item: ItemInstance): string[] {
  const lines: string[] = []
  if (item.kind === '材料') return [`持有 ${item.qty}`]
  if (item.atk) lines.push(`攻击+${item.atk}`)
  if (item.hp) lines.push(`气血+${item.hp}`)
  if (item.def) lines.push(`防御+${item.def}`)
  if (item.spd) lines.push(`速度+${item.spd}`)
  if (item.crit) lines.push(`会心+${item.crit}`)
  if (item.effect) {
    const extra = item.effectValue ? `（${item.effectValue}${item.effect === 'shield' || item.effect === 'heal' ? '%' : ''}）` : ''
    lines.push(`${FABAO_EFFECT_TEXT[item.effect as FabaoEffectId]}${extra}`)
  }
  lines.push(`强化 ${item.level}/${ENHANCE_MAX}`)
  return lines
}

export function sharedStatBaselines(lineCount: number): number[] {
  const official = [...COMPARE_STAT_BASELINES]
  if (lineCount <= official.length) return official.slice(0, Math.max(0, lineCount))
  return Array.from({ length: lineCount }, (_, i) => official[0]! + i * COMPARE_STAT_STEP)
}
