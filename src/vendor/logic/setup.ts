import { arenaOf, stageOf, templateOf, STAGES } from '../data.ts'
import { currentArenaDef } from './duel-sim.ts'
import { foePortraitId } from '../data/enemy-portraits.ts'
import { createBattle } from './combat.ts'
import type { BondBody } from './bonds.ts'
import { activeBondLines } from './bonds.ts'
import { itemOf } from './inventory.ts'
import { partnerOf, statsOf } from './save.ts'
import { STAR_MARK, STAR_PERFECT } from './askling.ts'
import { allyBeastQualityMul, artMultiplier, powerOf, scaledStats } from './stats.ts'
import type { BattleState, Combatant, EnemyDef, SaveData, Stats, Tactic } from '../types.ts'

interface SpawnOpts {
  uid: string
  templateId: string
  name?: string
  side: 'ally' | 'foe'
  position: number
  onField: boolean
  stats: Stats
  tactic?: Tactic
  bondWith?: string
  artLevel?: number
  star?: number
  portraitId?: string
}

export function spawnUnit(opts: SpawnOpts): Combatant {
  const template = templateOf(opts.templateId)
  const tactic = opts.tactic ?? {
    priority: [...template.priority],
    strategy: template.strategy,
    sub: template.sub,
  }
  const star = opts.star ?? 1
  const unit: Combatant = {
    uid: opts.uid,
    templateId: template.id,
    name: opts.name ?? template.name,
    side: opts.side,
    portraitId: opts.portraitId,
    kind: template.kind,
    sect: template.sect,
    root: template.root,
    position: opts.position,
    onField: opts.onField,
    maxHp: opts.stats.hp,
    hp: opts.stats.hp,
    atk: opts.stats.atk,
    def: opts.stats.def,
    spd: opts.stats.spd,
    crit: opts.stats.crit,
    energy: 60,
    shield: 0,
    skills: template.skills.map((skill) => {
      const mul = artMultiplier(opts.artLevel ?? 1)
        * (opts.side === 'ally' ? allyBeastQualityMul(template) : 1)
      const boosted = skill.slot !== 'passive'
      return { ...skill, ratio: boosted ? skill.ratio * mul : skill.ratio, cd: 0 }
    }),
    priority: [...tactic.priority],
    strategy: tactic.strategy,
    sub: tactic.sub,
    bondWith: opts.bondWith,
    quality: template.quality,
    destiny: template.destiny,
    alive: true,
    stun: 0,
    slow: 0,
    slowPct: 0,
    armorBreak: 0,
    armorBreakTurns: 0,
    taunt: 0,
    atkBuff: 0,
    atkBuffTurns: 0,
    burn: 0,
    burnTurns: 0,
    ccAccum: 0,
    controlledMark: false,
    elementAmp: 0,
    healAmp: 0,
    shieldAmp: 0,
    regenAura: 0,
    highHpBonus: 0,
    burnOnHit: 0,
    breakOnHit: 0,
    lowHpAtk: false,
    slowDeep: false,
    guardedThisRound: false,
    columnGuard: false,
    columnFort: false,
    star,
    starMark: star >= STAR_MARK,
    perfected: star >= STAR_PERFECT,
    perfectionId: star >= STAR_PERFECT ? template.perfection?.id : undefined,
    lowHpAtkMul: 1.22,
    slowDeepBonus: 10,
    columnFortPct: 0.12,
    backBonus: 0,
    burnTurnAdd: 0,
    stunChanceAdd: 0,
    healMaxPct: 0,
    shieldDmgReduce: 0,
    splashAdd: 0,
    shatterBreakAdd: 0,
    slowAdd: 0,
    freezeBreak: 0,
    burnAmp: 1,
    guardShieldRatio: 0,
    openingShieldRatio: 0,
    silence: 0,
    sectGuard: false,
  }
  applyPerfection(unit)
  return unit
}

function applyPerfection(unit: Combatant) {
  if (!unit.perfected || !unit.perfectionId) return
  switch (unit.perfectionId) {
    case 'sui-jia':
      unit.shatterBreakAdd = 10
      break
    case 'yu-du':
      unit.burnTurnAdd = 1
      break
    case 'si-chan':
      unit.stunChanceAdd = 0.1
      break
    case 'zhui-xing':
      unit.backBonus = 0.12
      break
    case 'shuang-lian':
      unit.healMaxPct = 0.03
      break
    case 'dong-gu':
      unit.freezeBreak = 8
      break
    case 'rong-jia':
      unit.shieldDmgReduce = 0.08
      break
    case 'yu-jin':
    case 'yu-zhen':
      unit.splashAdd = 0.15
      break
    case 'shi-zhi':
      unit.columnFortPct += 0.06
      break
    case 'mei-ding':
      unit.slowAdd = 8
      break
    case 'guan-yun':
      unit.backBonus = 0.15
      break
    case 'gu-mai':
      unit.guardShieldRatio = 0.4
      break
    case 'die-ke':
      unit.openingShieldRatio = 0.8
      break
    case 'shen-fen':
      unit.burnAmp = 1.3
      break
    default:
      break
  }
}

function enemiesOf(save: SaveData, mode: 'stage' | 'arena', id: string) {
  return mode === 'stage' ? stageOf(id).enemies : currentArenaDef(save, id).enemies
}

function isEarlyTrialStage(mode: 'stage' | 'arena', id: string) {
  if (mode !== 'stage') return false
  const index = STAGES.findIndex((stage) => stage.id === id)
  return index >= 0 && index < 15
}

export function setupBattle(save: SaveData, mode: 'stage' | 'arena', id: string, seed: number): BattleState {
  const allies: Combatant[] = []
  save.field.forEach((unitId, index) => {
    if (!unitId) return
    allies.push(
      spawnUnit({
        uid: `ally:${unitId}`,
        templateId: unitId,
        side: 'ally',
        position: index,
        onField: true,
        stats: statsOf(save, unitId),
        tactic: save.tactics[unitId],
        bondWith: partnerOf(save, unitId) ?? undefined,
        artLevel: save.arts[unitId] ?? 1,
        star: save.beasts[unitId]?.star ?? 1,
      }),
    )
  })
  save.bench.forEach((unitId, index) => {
    if (!unitId) return
    allies.push(
      spawnUnit({
        uid: `ally:${unitId}`,
        templateId: unitId,
        side: 'ally',
        position: 6 + index,
        onField: false,
        stats: statsOf(save, unitId),
        tactic: save.tactics[unitId],
        bondWith: partnerOf(save, unitId) ?? undefined,
        artLevel: save.arts[unitId] ?? 1,
        star: save.beasts[unitId]?.star ?? 1,
      }),
    )
  })
  allies.forEach((unit) => applyFabao(unit, save))
  const defs = enemiesOf(save, mode, id)
  const foes = defs.map((def, index) => spawnEnemy(def, index, id))
  defs.forEach((def, index) => {
    if (def.bond == null) return
    const other = foes[def.bond]
    const self = foes[index]
    if (!other || !self) return
    self.bondWith = other.templateId
  })
  return createBattle([...allies, ...foes], seed, { trialEarlyFoeNerf: isEarlyTrialStage(mode, id) })
}

function spawnEnemy(def: EnemyDef, index: number, stageId: string) {
  const template = templateOf(def.templateId)
  return spawnUnit({
    uid: `foe:${index}:${def.name}`,
    templateId: def.templateId,
    name: def.name,
    side: 'foe',
    portraitId: def.portraitId ?? foePortraitId(stageId, def.position, def.name),
    position: def.position,
    onField: def.onField,
    stats: scaledStats(template, def.rank, def.layer, def.scale),
    tactic: {
      priority: [...template.priority],
      strategy: def.strategy ?? template.strategy,
      sub: def.sub ?? template.sub,
    },
  })
}

function applyFabao(unit: Combatant, save: SaveData) {
  if (unit.kind !== 'disciple') return
  const progress = save.disciples[unit.templateId]
  const fabao = itemOf(save.inventory, progress?.fabaoId)
  if (!fabao?.effect) return
  const value = fabao.effectValue ?? 0
  if (fabao.effect === 'shield') unit.shield = Math.round(unit.maxHp * (value / 100))
  if (fabao.effect === 'break') unit.breakOnHit += value
  if (fabao.effect === 'heal') unit.healAmp += value / 100
}

export function enemyPower(defs: EnemyDef[]) {
  return defs.reduce((sum, def) => {
    const stats = scaledStats(templateOf(def.templateId), def.rank, def.layer, def.scale)
    return sum + Math.round(powerOf(stats) * (def.onField ? 1 : 0.45))
  }, 0)
}

export function formationBodies(save: SaveData): BondBody[] {
  const bodies: BondBody[] = []
  const push = (id: string | null, position: number, onField: boolean) => {
    if (!id) return
    const template = templateOf(id)
    const stats = statsOf(save, id)
    bodies.push({
      name: template.name,
      side: 'ally',
      kind: template.kind,
      sect: template.sect,
      root: template.root,
      position,
      onField,
      alive: true,
      atk: stats.atk,
      def: stats.def,
      elementAmp: 0,
      templateId: id,
      bondWith: partnerOf(save, id) ?? undefined,
      quality: template.quality,
      destiny: template.destiny,
    })
  }
  save.field.forEach((id, index) => push(id, index, true))
  save.bench.forEach((id, index) => push(id, 6 + index, false))
  return bodies
}

export function formationBondLines(save: SaveData) {
  return activeBondLines(formationBodies(save))
}
