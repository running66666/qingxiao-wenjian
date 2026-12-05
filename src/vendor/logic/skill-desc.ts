import type { SkillDef, UnitTemplate } from '../types.ts'
import { allyBeastQualityMul } from './stats.ts'

/**
 * 己方灵宠技能说明：只改写战斗会按品质乘到的非被动 `ratio` 百分比。
 * 对应文案为「造成攻击 N% 的伤害」「恢复攻击 N% 的气血」（含「每次造成…」）。
 * 护盾、灼烧、减速、波及、破甲、会心附加、次数、回合和被动数字都不改。
 * 功法倍率不写入说明。凡/灵、弟子、以及非灵宠保持原文。
 */
const RATIO_PHRASE = /(造成|恢复)攻击 (\d+)% 的(伤害|气血)/g

export function rewriteAllyQualityRatioDesc(desc: string, ratio: number, quality: number): string {
  const orig = Math.round(ratio * 100)
  const next = Math.round(ratio * quality * 100)
  if (orig === next) return desc
  return desc.replace(RATIO_PHRASE, (full, verb: string, num: string, noun: string) => {
    if (Number(num) !== orig) return full
    return `${verb}攻击 ${next}% 的${noun}`
  })
}

export function skillDescForAllyDisplay(skill: SkillDef, template: UnitTemplate): string {
  if (skill.slot === 'passive' || template.kind !== 'beast') return skill.desc
  const quality = allyBeastQualityMul(template)
  if (quality === 1) return skill.desc
  return rewriteAllyQualityRatioDesc(skill.desc, skill.ratio, quality)
}
