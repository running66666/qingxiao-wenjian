import type { FabaoEffectId, ItemDef, ItemKind, ItemQuality } from '../types.ts'

function def(
  id: string,
  kind: ItemKind,
  quality: ItemQuality,
  name: string,
  stats: Partial<Pick<ItemDef, 'hp' | 'atk' | 'def' | 'spd' | 'crit' | 'effect' | 'effectValue'>> = {},
): ItemDef {
  return {
    id,
    kind,
    quality,
    name,
    hp: stats.hp ?? 0,
    atk: stats.atk ?? 0,
    def: stats.def ?? 0,
    spd: stats.spd ?? 0,
    crit: stats.crit ?? 0,
    effect: stats.effect,
    effectValue: stats.effectValue,
  }
}

export const ITEM_DEFS: ItemDef[] = [
  def('sword-fan', '兵器', '凡', '粗炼短剑', { atk: 12 }),
  def('blade-fan', '兵器', '凡', '精锻横刀', { atk: 18 }),
  def('sword-ling', '兵器', '灵', '青锋残剑', { atk: 27 }),
  def('blade-ling', '兵器', '灵', '灵纹长刀', { atk: 29 }),
  def('sword-bao', '兵器', '宝', '霜纹剑', { atk: 44 }),
  def('blade-bao', '兵器', '宝', '玄铁刀', { atk: 46 }),
  def('sword-zhen', '兵器', '珍', '宗门问剑', { atk: 69 }),

  def('cloth-fan', '甲胄', '凡', '布衣', { hp: 80, def: 8 }),
  def('leather-fan', '甲胄', '凡', '皮甲', { hp: 90, def: 9 }),
  def('chain-ling', '甲胄', '灵', '锁子甲', { hp: 130, def: 13 }),
  def('rune-ling', '甲胄', '灵', '灵纹甲', { hp: 140, def: 14 }),
  def('iron-bao', '甲胄', '宝', '玄铁甲', { hp: 200, def: 20 }),
  def('guard-zhen', '甲胄', '珍', '护宗宝甲', { hp: 260, def: 26 }),

  def('bone-fan', '灵佩', '凡', '骨佩', { hp: 40, spd: 3, crit: 2 }),
  def('jade-fan', '灵佩', '灵', '玉佩', { hp: 48, spd: 4, crit: 3 }),
  def('lingyu-ling', '灵佩', '灵', '灵玉', { hp: 64, spd: 5, crit: 3 }),
  def('gather-ling', '灵佩', '宝', '聚气佩', { hp: 77, spd: 6, crit: 4 }),
  def('heart-bao', '灵佩', '宝', '护心佩', { hp: 100, spd: 7, crit: 5 }),
  def('qingxiao-zhen', '灵佩', '珍', '青霄佩', { hp: 130, spd: 9, crit: 7 }),

  def('crit-fan', '法宝', '凡', '会心木签', { crit: 4, effect: 'crit', effectValue: 4 }),
  def('shield-ling', '法宝', '灵', '护心铜镜', { hp: 60, def: 4, effect: 'shield', effectValue: 8 }),
  def('break-ling', '法宝', '灵', '破甲短锥', { atk: 8, effect: 'break', effectValue: 8 }),
  def('heal-bao', '法宝', '宝', '回春药壶', { hp: 80, effect: 'heal', effectValue: 12 }),
  def('spd-bao', '法宝', '宝', '追风铜铃', { spd: 8, effect: 'spd', effectValue: 4 }),
  def('seal-zhen', '法宝', '珍', '青霄印', { hp: 96, crit: 4, effect: 'shield', effectValue: 10 }),

  def('mat-fan', '材料', '凡', '玄铁屑'),
  def('mat-ling', '材料', '灵', '灵纹砂'),
  def('mat-bao', '材料', '宝', '聚灵髓'),
  def('mat-zhen', '材料', '珍', '淬宝露'),
]

const map = new Map(ITEM_DEFS.map((item) => [item.id, item]))

export function itemDefMaybe(id: string | null | undefined): ItemDef | undefined {
  if (!id) return undefined
  return map.get(id)
}

export function itemDefOf(id: string): ItemDef {
  const found = map.get(id)
  if (!found) throw new Error(`找不到物品：${id}`)
  return found
}

export const MATERIAL_BY_QUALITY: Record<ItemQuality, string> = {
  凡: 'mat-fan',
  灵: 'mat-ling',
  宝: 'mat-bao',
  珍: 'mat-zhen',
}

export const QUALITY_INDEX: Record<ItemQuality, number> = {
  凡: 0,
  灵: 1,
  宝: 2,
  珍: 3,
}

export const ENHANCE_MAX = 6

export const SLOT_KIND = {
  weapon: '兵器',
  armor: '甲胄',
  charm: '灵佩',
  fabao: '法宝',
} as const

export const KIND_SLOT = {
  兵器: 'weapon',
  甲胄: 'armor',
  灵佩: 'charm',
  法宝: 'fabao',
} as const

export const FABAO_EFFECT_TEXT: Record<FabaoEffectId, string> = {
  crit: '额外提高会心',
  shield: '开场获得少量护盾',
  break: '攻击附带破甲',
  heal: '治疗与回复更有效',
  spd: '身法更迅捷',
}
