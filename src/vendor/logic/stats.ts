import type {
  BeastProgress,
  BeastStage,
  Cost,
  DiscipleProgress,
  GearSlot,
  ItemInstance,
  ItemQuality,
  MasterProgress,
  Realm,
  Stats,
  UnitTemplate,
} from '../types.ts'
import { BEAST_STAGES, REALMS } from '../types.ts'
import { starMultiplier } from './askling.ts'
import { equippedItems, statsFromItems } from './inventory.ts'

/**
 * 己方灵宠品质倍率。只作用在玩家侧灵宠的气血/攻击/防御，以及战斗里的技能倍率。
 * 试剑敌人走 scaledStats / 模板原值，不受此倍率，以免被模板加数带高。
 * 灵相对凡已够高，倍率保持 1；宝 1.24、珍 1.80，使同一定位「下一档最弱 ≥ 上一档最强 ×1.2」。
 * 属性和技能倍率各乘一档，实际伤害/治疗会叠加超过 20%，按要求保留。
 */
export const ALLY_BEAST_QUALITY_MUL: Record<ItemQuality, number> = {
  凡: 1,
  灵: 1,
  宝: 1.24,
  珍: 1.8,
}

export function allyBeastQualityMul(template: UnitTemplate): number {
  if (template.kind !== 'beast') return 1
  return ALLY_BEAST_QUALITY_MUL[template.quality ?? '凡'] ?? 1
}

const REALM_MUL = [1, 2, 3.5]

export function growthFactor(rankIndex: number, layer: number): number {
  const steps = rankIndex * 9 + (layer - 1)
  return 1 + steps * 0.07
}

export function discipleStats(template: UnitTemplate, progress: DiscipleProgress, inventory: ItemInstance[] = []): Stats {
  const mul = growthFactor(REALMS.indexOf(progress.realm), progress.layer)
  const gear = statsFromItems(equippedItems(progress, inventory))
  return {
    hp: Math.round((template.hp + gear.hp) * mul),
    atk: Math.round((template.atk + gear.atk) * mul),
    def: Math.round((template.def + gear.def) * mul),
    spd: template.spd + gear.spd,
    crit: template.crit + gear.crit,
  }
}

export function beastStats(template: UnitTemplate, progress: BeastProgress): Stats {
  const mul = growthFactor(BEAST_STAGES.indexOf(progress.stage), progress.level)
  const stars = starMultiplier(progress.star ?? 1)
  const quality = allyBeastQualityMul(template)
  return {
    hp: Math.round(template.hp * mul * stars * quality),
    atk: Math.round(template.atk * mul * stars * quality),
    def: Math.round(template.def * mul * stars * quality),
    spd: template.spd,
    crit: template.crit,
  }
}

export function scaledStats(template: UnitTemplate, rank: number, layer: number, scale: number): Stats {
  const mul = growthFactor(rank, layer) * scale
  return {
    hp: Math.round(template.hp * mul),
    atk: Math.round(template.atk * mul),
    def: Math.round(template.def * mul),
    spd: template.spd,
    crit: template.crit,
  }
}

export function powerOf(stats: Stats): number {
  return Math.round(stats.hp * 0.07 + stats.atk * 2.4 + stats.def * 1.5 + stats.spd + stats.crit * 2)
}

export function discipleCost(progress: DiscipleProgress): Cost | null {
  const rank = REALMS.indexOf(progress.realm)
  const mul = REALM_MUL[rank] ?? 1
  if (progress.layer < 9) {
    return {
      stones: Math.round(35 * mul * progress.layer),
      cultivation: Math.round(45 * mul * progress.layer),
      scrolls: 0,
      pills: 0,
      action: '升级',
    }
  }
  if (progress.realm === '金丹') return null
  return {
    stones: Math.round(180 * mul),
    cultivation: Math.round(240 * mul),
    scrolls: rank + 2,
    pills: 0,
    action: '突破',
  }
}

export function beastCost(progress: BeastProgress): Cost | null {
  const rank = BEAST_STAGES.indexOf(progress.stage)
  const mul = REALM_MUL[rank] ?? 1
  if (progress.level < 9) {
    return {
      stones: Math.round(30 * mul * progress.level),
      cultivation: Math.round(28 * mul * progress.level),
      scrolls: 0,
      pills: 0,
      action: '升级',
    }
  }
  if (progress.stage === '瑞兽') return null
  return {
    stones: Math.round(120 * mul),
    cultivation: Math.round(80 * mul),
    scrolls: 0,
    pills: rank + 1,
    action: '进阶',
  }
}

export function gearCost(level: number): number | null {
  if (level >= 6) return null
  return 45 * (level + 1)
}

export function nextRealm(realm: Realm): Realm {
  const index = REALMS.indexOf(realm)
  return REALMS[Math.min(REALMS.length - 1, index + 1)] ?? realm
}

export function nextStage(stage: BeastStage): BeastStage {
  const index = BEAST_STAGES.indexOf(stage)
  return BEAST_STAGES[Math.min(BEAST_STAGES.length - 1, index + 1)] ?? stage
}

export function gearHint(slot: GearSlot): string {
  if (slot === 'weapon') return '每一级攻击 +12'
  if (slot === 'armor') return '每一级气血 +80、防御 +8'
  return '每一级气血 +40、速度 +3、会心 +2'
}

export function realmMul(realm: Realm): number {
  return REALM_MUL[REALMS.indexOf(realm)] ?? 1
}

export function masterCost(progress: MasterProgress): Cost | null {
  const mul = realmMul(progress.realm)
  if (progress.layer < 9) {
    return {
      stones: Math.round(20 * mul * progress.layer),
      cultivation: Math.round(60 * mul * progress.layer),
      scrolls: 0,
      pills: 0,
      action: '升级',
    }
  }
  if (progress.realm === '金丹') return null
  return {
    stones: Math.round(100 * mul),
    cultivation: Math.round(320 * mul),
    scrolls: 0,
    pills: 0,
    action: '突破',
  }
}

/** 传功所得修为 = 30 × 境界系数 × 层数。境界系数：炼气 1、筑基 2、金丹 3.5。 */
export function teachGain(progress: MasterProgress): number {
  return Math.round(30 * realmMul(progress.realm) * progress.layer)
}

/** 传功消耗灵石 = 25 × 境界系数 × 层数。 */
export function teachStoneCost(progress: MasterProgress): number {
  return Math.round(25 * realmMul(progress.realm) * progress.layer)
}

export function bondCap(realm: Realm): number {
  return REALMS.indexOf(realm) + 1
}

export const ART_MAX = 5
export const ART_RATIO_PER_LEVEL = 0.08

/** 功法等级 1 为原倍率，此后每级伤害/治疗倍率 +8%。等级 5 为 1.32 倍。 */
export function artMultiplier(level: number): number {
  const clamped = Math.max(1, Math.min(ART_MAX, level))
  return 1 + (clamped - 1) * ART_RATIO_PER_LEVEL
}

export function artCost(level: number): Cost | null {
  if (level >= ART_MAX) return null
  return {
    stones: 20 * level,
    cultivation: 0,
    scrolls: level,
    pills: 0,
    action: '修习功法',
  }
}

/** 师传只减免下一次「升级」的灵石与修为，突破不受影响。 */
export function withTutelage(cost: Cost): Cost {
  return {
    ...cost,
    stones: Math.floor(cost.stones / 2),
    cultivation: Math.floor(cost.cultivation / 2),
  }
}
