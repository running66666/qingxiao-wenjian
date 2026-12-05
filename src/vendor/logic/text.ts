import type { BeastProgress, Cost, DiscipleProgress, ItemInstance, MasterProgress, Reward } from '../types.ts'
import { starLabel } from './askling.ts'

const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

export function layerText(layer: number) {
  return `${CN[layer] ?? layer}层`
}

export function discipleRank(progress: DiscipleProgress) {
  return `${progress.realm}·${layerText(progress.layer)}`
}

export function beastRank(progress: BeastProgress) {
  return `${progress.stage}·${layerText(progress.level)} · ${starLabel(progress.star ?? 1)}`
}

export function rewardText(reward: Reward) {
  const parts: string[] = []
  if (reward.stones) parts.push(`灵石 ${reward.stones}`)
  if (reward.cultivation) parts.push(`修为 ${reward.cultivation}`)
  if (reward.scrolls) parts.push(`功法残卷 ${reward.scrolls}`)
  if (reward.pills) parts.push(`灵兽丹 ${reward.pills}`)
  if (reward.points) parts.push(`论剑积分 ${reward.points}`)
  if (reward.incense) parts.push(`问灵香 ${reward.incense} 炷`)
  return parts.join(' · ') || '没有额外收获'
}

export function dropText(drops: ItemInstance[]) {
  if (!drops.length) return ''
  return drops.map((item) => `${item.name} ×${item.qty}`).join('、')
}

export function costText(cost: Cost) {
  const parts: string[] = []
  if (cost.stones) parts.push(`灵石 ${cost.stones}`)
  if (cost.cultivation) parts.push(`修为 ${cost.cultivation}`)
  if (cost.scrolls) parts.push(`功法残卷 ${cost.scrolls}`)
  if (cost.pills) parts.push(`灵兽丹 ${cost.pills}`)
  return parts.join(' · ')
}

export function idleHours(elapsed: number) {
  const hours = Math.floor(elapsed / (60 * 60 * 1000))
  const minutes = Math.floor(elapsed / (60 * 1000)) % 60
  if (hours <= 0) return `${minutes} 分钟`
  if (minutes <= 0) return `${hours} 小时`
  return `${hours} 小时 ${minutes} 分钟`
}

export function masterRank(progress: MasterProgress) {
  return `${progress.realm}·${layerText(progress.layer)}`
}

export function spanText(ms: number) {
  const total = Math.max(0, Math.round(ms))
  const hours = Math.floor(total / (60 * 60 * 1000))
  const minutes = Math.floor(total / (60 * 1000)) % 60
  if (hours <= 0) {
    if (minutes <= 0) return total > 0 ? '不足 1 分钟' : '0 分钟'
    return `${minutes} 分钟`
  }
  if (minutes <= 0) return `${hours} 小时`
  return `${hours} 小时 ${minutes} 分钟`
}
