import { observeJinniTarget } from './jinni-vfx-events.ts'
import { observeBatch5Target, publishBatch5Support } from './batch5-vfx-events.ts'
import { observeApprovedTarget, publishApprovedSupport } from './approved-vfx-events.ts'
import { beginPresentationTrace, beginPresentationAction, capturePresentationBefore, recordPresentationImpact, recordPresentationCue, presentationCheckpoint, finishPresentationAction, finishPresentationTrace } from './presentation-trace.ts'
import { publishSupportVisual } from './support-vfx-events.ts'
import { applyBattleBonds } from './bonds.ts'
import type { BondBody } from './bonds.ts'
import { approvedSfxListFor, batch5SfxFor, destinySfxFor, jinniSfxFor, skipGenericHealOrShieldSfx, weaponSfxForDamagingSkill } from './combat-sfx.ts'
import { deepClone } from '../../compat.ts'
import type {
  BattleState,
  Combatant,
  FloatText,
  LogTone,
  RuntimeSkill,
  Strategy,
  SubCondition,
} from '../types.ts'

export function nextRand(seed: number): { value: number; seed: number } {
  let next = (seed + 0x6d2b79f5) | 0
  let mixed = Math.imul(next ^ (next >>> 15), 1 | next)
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
  const value = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  return { value, seed: next >>> 0 }
}

function push(state: BattleState, text: string, tone: LogTone) {
  state.log.push({ id: state.logSeq++, round: Math.max(1, state.round), tone, text })
}

function pushWeaponSfx(state: BattleState, skill: RuntimeSkill, source: 'skill' | 'counter') {
  const sfx = weaponSfxForDamagingSkill(skill.id, skill.damage)
  if (!sfx) return
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill.id, source })
}

function pushJinniSfx(state: BattleState, skill: RuntimeSkill, source: 'skill' | 'counter') {
  const sfx = jinniSfxFor(skill.id)
  if (!sfx) return
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill.id, source })
}

function pushBatch5Sfx(state: BattleState, skill: RuntimeSkill, source: 'skill' | 'counter') {
  const sfx = batch5SfxFor(skill.id)
  if (!sfx) return
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill.id, source })
}

function pushApprovedSfx(state: BattleState, skill: RuntimeSkill, source: 'skill' | 'counter') {
  for (const sfx of approvedSfxListFor(skill.id)) {
    state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill.id, source })
  }
}

function pushDestinySfx(state: BattleState, id: string) {
  const sfx = destinySfxFor(id)
  if (!sfx) return
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: id, source: 'skill' })
}

function pushBasicSlash(state: BattleState, attackerUid: string, targetUid: string) {
  state.basicSlashEvents.push({ id: ++state.basicSlashSeq, attackerUid, targetUid })
}

function pushPetBite(state: BattleState, attackerUid: string, targetUid: string) {
  state.petBiteEvents.push({ id: ++state.petBiteSeq, attackerUid, targetUid })
}

function pushBasicAttackVfx(state: BattleState, actor: Combatant, targetUid: string) {
  if (actor.kind === 'beast') pushPetBite(state, actor.uid, targetUid)
  else pushBasicSlash(state, actor.uid, targetUid)
}

function living(state: BattleState, side?: 'ally' | 'foe', field = true) {
  return state.units.filter((unit) => unit.alive && (!field || unit.onField) && (!side || unit.side === side))
}

function sideAlive(state: BattleState, side: 'ally' | 'foe') {
  return state.units.some((unit) => unit.side === side && unit.alive)
}

function sideHasField(state: BattleState, side: 'ally' | 'foe') {
  return state.units.some((unit) => unit.side === side && unit.alive && unit.onField)
}

export function createBattle(units: Combatant[], seed: number, opts?: { trialEarlyFoeNerf?: boolean }): BattleState {
  return {
    round: 0,
    phase: 'opening',
    order: [],
    cursor: 0,
    units,
    log: [],
    seed: seed || 1,
    floats: [],
    actorUid: null,
    result: null,
    reason: '',
    manualLeft: 2,
    tacticLeft: 1,
    firstDeath: null,
    keySkills: [],
    logSeq: 1,
    beat: 0,
    bannerPending: false,
    destinyUsed: {},
    sfxEvents: [],
    sfxSeq: 0,
    basicSlashEvents: [],
    basicSlashSeq: 0,
    petBiteEvents: [],
    petBiteSeq: 0,
    trialEarlyFoeNerf: Boolean(opts?.trialEarlyFoeNerf),
  }
}

function applyPassives(unit: Combatant) {
  const k = unit.starMark ? 1.3 : 1
  for (const skill of unit.skills) {
    switch (skill.passive) {
      case 'crit12':
        unit.crit += Math.round(12 * k)
        break
      case 'crit15':
        unit.crit += Math.round(15 * k)
        break
      case 'atk10':
        unit.atk = Math.round(unit.atk * (1 + 0.1 * k))
        break
      case 'def18':
        unit.def = Math.round(unit.def * (1 + 0.18 * k))
        break
      case 'heal15':
        unit.healAmp += 0.15 * k
        break
      case 'regen':
        unit.regenAura = 0.018 * k
        break
      case 'regenSmall':
        unit.regenAura = 0.014 * k
        break
      case 'highHp':
        unit.highHpBonus = 0.22 * k
        break
      case 'shield20':
        unit.shieldAmp += 0.2 * k
        break
      case 'burnHit':
        unit.burnOnHit = Math.max(unit.burnOnHit, 0.14 * k)
        break
      case 'breakHit':
        unit.breakOnHit = Math.max(unit.breakOnHit, Math.round(16 * k))
        break
      case 'spdSlow':
        unit.spd += Math.round(12 * k)
        unit.slowDeep = true
        unit.slowDeepBonus = Math.round(10 * k)
        break
      case 'lowHpAtk':
        unit.lowHpAtk = true
        unit.lowHpAtkMul = 1.22 * k
        break
      case 'def10':
        unit.def = Math.round(unit.def * (1 + 0.1 * k))
        break
      case 'columnGuard':
        unit.columnGuard = true
        break
      case 'columnFort':
        unit.columnFort = true
        unit.columnFortPct = 0.12 * k + (unit.perfectionId === 'shi-zhi' ? 0.06 : 0)
        break
      case 'sectGuard':
        unit.sectGuard = true
        break
      default:
        break
    }
  }
}

function currentSpd(unit: Combatant) {
  const mul = unit.slow > 0 ? Math.max(0.45, 1 - unit.slowPct / 100) : 1
  return unit.spd * mul
}

function beginRound(state: BattleState, round: number) {
  state.round = round
  for (const unit of state.units) {
    unit.guardedThisRound = false
    unit.controlledMark = false
  }
  push(state, `第 ${round} 回合`, 'system')
  for (const side of ['ally', 'foe'] as const) {
    const aura = living(state, side).reduce((sum, unit) => sum + unit.regenAura, 0)
    let healed = 0
    if (aura > 0) {
      for (const unit of living(state, side)) {
        const before = unit.hp
        const scale = state.trialEarlyFoeNerf && side === 'foe' ? 0.7 : 1
        unit.hp = Math.min(unit.maxHp, unit.hp + Math.round(unit.maxHp * aura * scale))
        healed += unit.hp - before
      }
    }
    let burned = 0
    const deaths: string[] = []
    for (const unit of [...living(state, side)]) {
      if (unit.burnTurns <= 0 || unit.burn <= 0) continue
      const landed = land(state, unit, unit.burn)
      unit.burnTurns -= 1
      if (unit.burnTurns <= 0) unit.burn = 0
      burned += landed.dealt + landed.absorbed
      state.floats.push({ uid: unit.uid, text: `-${landed.dealt}`, tone: 'damage' })
      if (landed.killed) deaths.push(unit.name)
    }
    const bits: string[] = []
    if (healed > 0) bits.push(`生息恢复 ${healed} 点气血`)
    if (burned > 0) bits.push(`灼烧失去 ${burned} 点气血`)
    if (bits.length > 0) push(state, `${side === 'ally' ? '我方' : '敌方'}${bits.join('，')}。`, healed > 0 && burned === 0 ? 'heal' : 'damage')
    for (const name of deaths) push(state, `${name}气血耗尽，倒下。`, 'death')
  }
  trySpringReturn(state)
  state.order = living(state)
    .sort((a, b) => currentSpd(b) - currentSpd(a) || b.crit - a.crit || (a.uid < b.uid ? -1 : 1))
    .map((unit) => unit.uid)
  state.cursor = 0
  if (!sideHasField(state, 'ally') || !sideHasField(state, 'foe')) state.bannerPending = true
}


function sameColumn(a: Combatant, b: Combatant) {
  return a.onField && b.onField && a.position <= 5 && b.position <= 5 && a.position % 3 === b.position % 3
}

function columnMates(state: BattleState, actor: Combatant) {
  return living(state, actor.side).filter((unit) => sameColumn(unit, actor))
}

function destinyKey(side: 'ally' | 'foe', id: string) {
  return `${side}:${id}`
}

function findZhen(state: BattleState, side: 'ally' | 'foe', templateId: string) {
  return living(state, side).find((unit) => unit.templateId === templateId && unit.quality === '珍')
}

function markDestiny(state: BattleState, side: 'ally' | 'foe', id: string) {
  const key = destinyKey(side, id)
  if (state.destinyUsed[key]) return false
  state.destinyUsed[key] = true
  return true
}

function destinyReady(state: BattleState, side: 'ally' | 'foe', id: string) {
  if (state.trialEarlyFoeNerf && side === 'foe' && (id === 'chun-hui' || id === 'shanmen-buqing')) return false
  return !state.destinyUsed[destinyKey(side, id)]
}

function foeSupportScale(state: BattleState, actor: Combatant) {
  return state.trialEarlyFoeNerf && actor.side === 'foe' ? 0.7 : 1
}

function applyColumnFort(state: BattleState) {
  for (const unit of state.units) {
    if (!unit.alive || !unit.onField || !unit.columnFort) continue
    const mates = columnMates(state, unit)
    const pct = unit.columnFortPct || 0.12
    for (const mate of mates) mate.def = Math.round(mate.def * (1 + pct))
    const names = mates.map((item) => item.name).join('、')
    const shown = Number.isInteger(pct * 100) ? `${pct * 100}` : (pct * 100).toFixed(1)
    push(state, `镇门：${unit.name}稳住同列，${names}的防御提高 ${shown}%。`, 'bond')
  }
}

function applyOpeningShields(state: BattleState) {
  for (const unit of state.units) {
    if (!unit.alive || !unit.onField || unit.openingShieldRatio <= 0) continue
    const amount = Math.max(1, Math.round(unit.def * unit.openingShieldRatio * (1 + unit.shieldAmp)))
    unit.shield += amount
    state.floats.push({ uid: unit.uid, text: `盾${amount}`, tone: 'shield' })
    push(state, `${unit.name}叠壳，开场为自己加上 ${amount} 点护盾。`, 'bond')
  }
}

function applyPojunXiao(state: BattleState) {
  for (const side of ['ally', 'foe'] as const) {
    const unit = findZhen(state, side, 'pojun-jinni')
    if (!unit || !destinyReady(state, side, 'pojun-xiao')) continue
    markDestiny(state, side, 'pojun-xiao')
    pushDestinySfx(state, 'pojun-xiao')
    const foes = state.units.filter((item) => item.side !== side && item.alive)
    const pct = unit.perfected ? 28 : 20
    for (const foe of foes) shred(foe, pct, true)
    push(state, `${unit.name}本命神通「破军啸」，敌全体破甲 ${pct}%。`, 'bond')
    state.floats.push({ uid: unit.uid, text: '破军啸', tone: 'text' })
  }
}

function trySpringReturn(state: BattleState) {
  for (const side of ['ally', 'foe'] as const) {
    const deer = findZhen(state, side, 'qingwu-linglu')
    if (!deer || !destinyReady(state, side, 'chun-hui')) continue
    const trigger = living(state, side).some((unit) => unit.hp / unit.maxHp < 0.5)
    if (!trigger) continue
    markDestiny(state, side, 'chun-hui')
    pushDestinySfx(state, 'chun-hui')
    let healed = 0
    for (const unit of state.units.filter((item) => item.side === side && item.alive)) {
      const amount = Math.round(unit.maxHp * (deer.perfected ? 0.16 : 0.12))
      const before = unit.hp
      unit.hp = Math.min(unit.maxHp, unit.hp + amount)
      const gained = unit.hp - before
      if (gained > 0) {
        healed += gained
        state.floats.push({ uid: unit.uid, text: `+${gained}`, tone: 'heal' })
      }
    }
    const ratio = deer.perfected ? 16 : 12
    push(state, `${deer.name}本命神通「春回」，友方全体恢复最大气血的 ${ratio}%，共 ${healed} 点。`, 'heal')
  }
}

function tryMountainGate(state: BattleState, target: Combatant) {
  const turtle = findZhen(state, target.side, 'zhenyue-xuangui')
  if (!turtle || !destinyReady(state, target.side, 'shanmen-buqing')) return false
  markDestiny(state, target.side, 'shanmen-buqing')
  pushDestinySfx(state, 'shanmen-buqing')
  const shield = Math.max(1, Math.round(turtle.def * (turtle.perfected ? 1.6 : 1.2)))
  target.hp = 1
  target.alive = true
  target.shield += shield
  state.floats.push({ uid: target.uid, text: '山门不倾', tone: 'text' })
  state.floats.push({ uid: target.uid, text: `盾${shield}`, tone: 'shield' })
  push(state, `${turtle.name}本命神通「山门不倾」，保住${target.name}一缕气血，并加上 ${shield} 点护盾。`, 'heal')
  return true
}

function tryWildfire(state: BattleState, target: Combatant, amount: number) {
  const side: 'ally' | 'foe' = target.side === 'ally' ? 'foe' : 'ally'
  const luan = findZhen(state, side, 'chiyan-luan')
  if (!luan || !destinyReady(state, side, 'liao-yuan')) return
  markDestiny(state, side, 'liao-yuan')
  pushDestinySfx(state, 'liao-yuan')
  const seen = new Set([target.uid])
  const first: Combatant[] = []
  const burned: string[] = []
  const light = (unit: Combatant) => {
    unit.burn = amount
    unit.burnTurns = 2
    burned.push(unit.name)
    seen.add(unit.uid)
    state.floats.push({ uid: unit.uid, text: '燎原', tone: 'text' })
  }
  for (const position of rowNeighbors(target.position)) {
    const neighbor = living(state, target.side).find((unit) => unit.position === position && !seen.has(unit.uid))
    if (!neighbor) continue
    light(neighbor)
    first.push(neighbor)
  }
  if (luan.perfected) {
    for (const mid of first) {
      for (const position of rowNeighbors(mid.position)) {
        const neighbor = living(state, target.side).find((unit) => unit.position === position && !seen.has(unit.uid))
        if (!neighbor) continue
        light(neighbor)
      }
    }
  }
  const extra = burned.length > 0 ? `，扩散到${burned.join('、')}` : ''
  push(state, `${luan.name}本命神通「燎原」，将该次灼烧扩散一次${extra}。`, 'damage')
}

function applyChaoMen(state: BattleState, actor: Combatant) {
  if (actor.templateId !== 'xuan-shui-jiao' || actor.quality !== '珍') return
  if (!actor.onField || !actor.alive || !destinyReady(state, actor.side, 'chao-men')) return
  markDestiny(state, actor.side, 'chao-men')
  pushDestinySfx(state, 'chao-men')
  const foes = state.units.filter((unit) => unit.side !== actor.side && unit.alive)
  for (const foe of foes) {
    foe.slow = Math.max(foe.slow, 2)
    foe.slowPct += actor.perfected ? 22 : 15
  }
  const pct = actor.perfected ? 22 : 15
  push(state, `${actor.name}本命神通「潮门」，敌全体额外迟滞 ${pct}%。`, 'bond')
}

function land(state: BattleState, target: Combatant, amount: number) {
  const visualBefore = capturePresentationBefore(state)
  let left = Math.max(0, amount)
  if (target.shield > 0 && target.shieldDmgReduce > 0) {
    left = Math.max(0, Math.round(left * (1 - target.shieldDmgReduce)))
  }
  const absorbed = Math.min(target.shield, left)
  if (target.shield > 0 && absorbed >= target.shield) recordPresentationCue(state, 'shatter', target.uid, true)
  target.shield -= absorbed
  left -= absorbed
  const before = target.hp
  if (target.alive && before - left <= 0 && tryMountainGate(state, target)) {
    const dealt = before - target.hp
    trySpringReturn(state)
    recordPresentationImpact(state, visualBefore, 'damage', target.uid, { dealt, absorbed, killed: false })
    return { dealt, absorbed, killed: false }
  }
  target.hp = Math.max(0, target.hp - left)
  const dealt = before - target.hp
  let killed = false
  if (target.hp <= 0 && target.alive) {
    target.alive = false
    killed = true
    if (!state.firstDeath) state.firstDeath = target.name
  }
  if (dealt > 0) trySpringReturn(state)
  recordPresentationImpact(state, visualBefore, 'damage', target.uid, { dealt, absorbed, killed })
  return { dealt, absorbed, killed }
}

function declareWipe(state: BattleState) {
  const ally = sideAlive(state, 'ally')
  const foe = sideAlive(state, 'foe')
  if (ally && foe) return false
  state.phase = 'ended'
  if (foe && !ally) {
    state.result = 'lose'
    state.reason = '我方全员倒下'
    push(state, '我方全员倒下，战斗失败。', 'system')
  } else if (ally && !foe) {
    state.result = 'win'
    state.reason = '敌方全员倒下'
    push(state, '敌方全员倒下，战斗胜利。', 'system')
  } else {
    state.result = 'win'
    state.reason = '双方同尽'
    push(state, '双方同尽，判为我方险胜。', 'system')
  }
  return true
}

function firstBench(state: BattleState, side: 'ally' | 'foe') {
  return state.units
    .filter((unit) => unit.side === side && unit.alive && !unit.onField)
    .sort((a, b) => a.position - b.position)[0]
}

function swapIn(state: BattleState, outgoing: Combatant, reason: string) {
  const visualBefore = capturePresentationBefore(state)
  const incoming = firstBench(state, outgoing.side)
  if (!incoming) return false
  const fieldPos = outgoing.position
  const benchPos = incoming.position
  outgoing.onField = false
  outgoing.position = benchPos
  incoming.onField = true
  incoming.position = fieldPos
  incoming.ccAccum = 0
  incoming.controlledMark = false
  const who = outgoing.side === 'ally' ? '我方' : '敌方'
  push(state, `${who}${outgoing.name}因${reason}离场，${incoming.name}替补上场。`, 'sub')
  state.floats.push({ uid: incoming.uid, text: '上场', tone: 'text' })
  recordPresentationImpact(state, visualBefore, 'swap', incoming.uid)
  return true
}

function finishRound(state: BattleState) {
  for (const unit of state.units) {
    if (!unit.onField) continue
    if (unit.armorBreakTurns > 0) {
      unit.armorBreakTurns -= 1
      if (unit.armorBreakTurns <= 0) unit.armorBreak = 0
    }
    if (unit.taunt > 0) unit.taunt -= 1
    if (unit.atkBuffTurns > 0) {
      unit.atkBuffTurns -= 1
      if (unit.atkBuffTurns <= 0) unit.atkBuff = 0
    }
    if (unit.slow > 0) unit.controlledMark = true
    if (unit.alive && unit.controlledMark) unit.ccAccum += 1
    else if (unit.alive) unit.ccAccum = 0
    if (unit.slow > 0) {
      unit.slow -= 1
      if (unit.slow <= 0) unit.slowPct = 0
    }
  }
  for (const side of ['ally', 'foe'] as const) {
    const field = state.units.filter((unit) => unit.side === side && unit.onField)
    for (const unit of field) {
      if (!unit.alive) swapIn(state, unit, '倒下')
    }
    const still = state.units.filter((unit) => unit.side === side && unit.onField && unit.alive)
    for (const unit of still) {
      if (unit.sub === '气血低于三成' && unit.hp / unit.maxHp < 0.3) swapIn(state, unit, '气血低于三成')
      else if (unit.sub === '受控满两回合' && unit.ccAccum >= 2) swapIn(state, unit, '连续受控')
    }
  }
  return declareWipe(state)
}

function resolveByHp(state: BattleState) {
  const sum = (side: 'ally' | 'foe') =>
    state.units.filter((unit) => unit.side === side && unit.alive).reduce((total, unit) => total + unit.hp, 0)
  const ally = sum('ally')
  const foe = sum('foe')
  push(state, `二十回合已尽。我方剩余气血 ${ally}，敌方剩余气血 ${foe}。`, 'system')
  if (ally === foe) {
    state.result = 'win'
    state.reason = '回合耗尽，气血持平'
    push(state, '双方气血持平，判为我方险胜。', 'system')
  } else if (ally > foe) {
    state.result = 'win'
    state.reason = '回合耗尽，剩余气血占优'
    push(state, '以剩余气血取胜。', 'system')
  } else {
    state.result = 'lose'
    state.reason = '回合耗尽，剩余气血落后'
    push(state, '剩余气血落后，惜败。', 'system')
  }
  state.phase = 'ended'
}

function closeIfFieldEmpty(state: BattleState) {
  if (sideHasField(state, 'ally') && sideHasField(state, 'foe')) return false
  if (finishRound(state)) return true
  if (state.round >= 20) {
    resolveByHp(state)
    return true
  }
  beginRound(state, state.round + 1)
  return true
}

function gateOk(state: BattleState, actor: Combatant, skill: RuntimeSkill) {
  if (skill.gate === 'always') return true
  const allies = living(state, actor.side)
  if (skill.gate === 'injured') return allies.some((unit) => unit.hp / unit.maxHp < 0.92)
  return allies.some((unit) => unit.stun > 0 || unit.slow > 0 || unit.silence > 0 || unit.hp / unit.maxHp < 0.8)
}


function resolveCounters(state: BattleState, attacker: Combatant) {
  const guardians = state.units.filter((unit) => unit.alive && unit.onField && unit.counterTargetUid === attacker.uid)
  for (const guardian of guardians) {
    guardian.counterTargetUid = undefined
    if (!attacker.alive || !guardian.alive) continue
    const basic = guardian.skills.find((skill) => skill.slot === 'basic')
    if (!basic) continue
    beginPresentationAction(state, guardian, basic, 'counter')
    pushWeaponSfx(state, basic, 'counter')
    pushApprovedSfx(state, basic, 'counter')
    pushBasicAttackVfx(state, guardian, attacker.uid)
    const rolled = rollHit(state, guardian, attacker, basic.ratio, basic.critAdd)
    const landed = land(state, attacker, rolled.damage)
    if (rolled.crit) recordPresentationCue(state, 'critical', attacker.uid)
    const shown = landed.dealt + landed.absorbed
    state.floats.push({ uid: attacker.uid, text: `-${shown}`, tone: 'damage' })
    if (rolled.crit) state.floats.push({ uid: attacker.uid, text: '会心', tone: 'text' })
    push(state, `${guardian.name}反刺${attacker.name}，造成 ${shown} 点伤害。`, 'damage')
    if (landed.killed) push(state, `${attacker.name}气血耗尽，倒下。`, 'death')
    finishPresentationAction(state)
  }
}

function chooseSkill(state: BattleState, actor: Combatant) {
  const basic = actor.skills.find((skill) => skill.slot === 'basic')
  if (actor.silence > 0) {
    if (!basic) throw new Error(`缺少普攻：${actor.name}`)
    return basic
  }
  for (const id of actor.priority) {
    const skill = actor.skills.find((item) => item.id === id)
    if (!skill || skill.slot === 'passive') continue
    if (skill.cd > 0 || actor.energy < skill.cost) continue
    if (!gateOk(state, actor, skill)) continue
    return skill
  }
  if (!basic) throw new Error(`缺少普攻：${actor.name}`)
  return basic
}

function scoreOf(actor: Combatant, unit: Combatant) {
  if (actor.strategy === '残血优先') return unit.hp / unit.maxHp
  if (actor.strategy === '高伤优先') return -actorAtk(unit)
  if (actor.strategy === '后排优先') return unit.position >= 3 ? unit.hp / unit.maxHp - 2 : unit.hp / unit.maxHp
  return -actorAtk(unit)
}

function actorAtk(unit: Combatant) {
  return unit.atk * (1 + unit.atkBuff)
}

function pickOne(actor: Combatant, pool: Combatant[]) {
  return [...pool].sort((a, b) => scoreOf(actor, a) - scoreOf(actor, b) || (a.uid < b.uid ? -1 : 1))[0]
}

function redirectGuard(state: BattleState, target: Combatant, actor?: Combatant) {
  const beast = state.units.find(
    (unit) =>
      unit.alive &&
      unit.onField &&
      unit.side === target.side &&
      unit.kind === 'beast' &&
      target.kind === 'disciple' &&
      unit.bondWith === target.templateId &&
      target.bondWith === unit.templateId &&
      !unit.guardedThisRound,
  )
  if (beast) {
    beast.guardedThisRound = true
    push(state, `${beast.name}护住${target.name}。`, 'bond')
    state.floats.push({ uid: beast.uid, text: '护主', tone: 'text' })
    return beast
  }
  let guardian = state.units.find(
    (unit) =>
      unit.alive &&
      unit.onField &&
      unit.side === target.side &&
      unit.columnGuard &&
      unit.uid !== target.uid &&
      sameColumn(unit, target) &&
      !unit.guardedThisRound,
  )
  if (!guardian) {
    guardian = state.units.find(
      (unit) =>
        unit.alive &&
        unit.onField &&
        unit.side === target.side &&
        unit.sectGuard &&
        unit.kind === 'disciple' &&
        target.kind === 'disciple' &&
        unit.sect &&
        unit.sect === target.sect &&
        unit.uid !== target.uid &&
        !unit.guardedThisRound,
    )
    if (!guardian) return target
    guardian.guardedThisRound = true
    if (actor) guardian.counterTargetUid = actor.uid
    push(state, `${guardian.name}挡住了袭向${target.name}的一击。`, 'bond')
    state.floats.push({ uid: guardian.uid, text: '守锋', tone: 'text' })
    return guardian
  }
  guardian.guardedThisRound = true
  if (guardian.starMark) {
    const selfShield = Math.max(1, Math.round(guardian.def * 0.3))
    guardian.shield += selfShield
    state.floats.push({ uid: guardian.uid, text: `盾${selfShield}`, tone: 'shield' })
  }
  if (guardian.guardShieldRatio > 0) {
    const allyShield = Math.max(1, Math.round(guardian.def * guardian.guardShieldRatio))
    target.shield += allyShield
    state.floats.push({ uid: target.uid, text: `盾${allyShield}`, tone: 'shield' })
  }
  push(state, `${guardian.name}替同列抗下了袭向${target.name}的一击。`, 'bond')
  state.floats.push({ uid: guardian.uid, text: '负木', tone: 'text' })
  return guardian
}

function foesOf(state: BattleState, actor: Combatant) {
  return living(state, actor.side === 'ally' ? 'foe' : 'ally')
}

function pickFoes(state: BattleState, actor: Combatant, skill: RuntimeSkill) {
  const all = foesOf(state, actor)
  if (all.length === 0) return []
  if (skill.target === 'enemies') return all
  if (skill.target === 'backs') {
    const back = all.filter((unit) => unit.position >= 3)
    return back.length > 0 ? back : all
  }
  if (skill.target === 'fronts') {
    const front = all.filter((unit) => unit.position < 3)
    return front.length > 0 ? front : all
  }
  let pool = all
  const taunts = all.filter((unit) => unit.taunt > 0)
  if (taunts.length > 0) pool = taunts
  else if (skill.target === 'back') {
    const back = all.filter((unit) => unit.position >= 3)
    if (back.length > 0) pool = back
  } else if (skill.target === 'front') {
    const front = all.filter((unit) => unit.position < 3)
    if (front.length > 0) pool = front
  }
  const chosen = pickOne(actor, pool)
  if (!chosen) return []
  return [skill.damage ? redirectGuard(state, chosen, actor) : chosen]
}

function lowestAlly(allies: Combatant[]) {
  return [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || (a.uid < b.uid ? -1 : 1))[0]
}

function rollHit(state: BattleState, actor: Combatant, target: Combatant, ratio: number, critAdd: number) {
  let attack = actorAtk(actor)
  if (actor.lowHpAtk && actor.hp / actor.maxHp <= 0.5) attack *= actor.lowHpAtkMul || 1.22
  let raw = attack * ratio
  if (actor.kind === 'beast' && actor.elementAmp) raw *= 1 + actor.elementAmp
  if (actor.highHpBonus && target.hp / target.maxHp >= 0.7) raw *= 1 + actor.highHpBonus
  if (actor.backBonus && target.position >= 3) raw *= 1 + actor.backBonus
  const defense = Math.max(0, target.def * (1 - target.armorBreak / 100))
  let damage = (raw * 82) / (82 + defense)
  const roll = nextRand(state.seed)
  state.seed = roll.seed
  let crit = false
  if (roll.value * 100 < Math.min(72, actor.crit + critAdd)) {
    crit = true
    damage *= 1.5
  }
  return { damage: Math.max(1, Math.round(damage)), crit }
}

function healAmount(actor: Combatant, ratio: number, state: BattleState) {
  let value = actor.atk * ratio * (1 + actor.healAmp)
  if (actor.kind === 'beast' && actor.elementAmp) value *= 1 + actor.elementAmp
  value *= foeSupportScale(state, actor)
  return Math.max(1, Math.round(value))
}

function shieldAmount(actor: Combatant, skill: RuntimeSkill, state: BattleState) {
  const base = skill.scale === 'def' ? actor.def : actor.atk
  let value = base * skill.shieldRatio * (1 + actor.shieldAmp)
  if (actor.kind === 'beast' && actor.elementAmp) value *= 1 + actor.elementAmp
  value *= foeSupportScale(state, actor)
  return Math.max(1, Math.round(value))
}

function rowNeighbors(position: number) {
  if (position < 0 || position > 5) return []
  const start = position < 3 ? 0 : 3
  const column = position - start
  const spots: number[] = []
  if (column > 0) spots.push(start + column - 1)
  if (column < 2) spots.push(start + column + 1)
  return spots
}

function ignite(state: BattleState, target: Combatant, amount: number, turns = 2) {
  const next = Math.round(amount)
  if (next <= 0 || !target.alive) return false
  if (target.burnTurns > 0 && target.burn >= next) {
    target.burnTurns = Math.max(target.burnTurns, turns)
    return false
  }
  target.burn = next
  target.burnTurns = turns
  tryWildfire(state, target, next)
  return true
}

function shred(target: Combatant, amount: number, stack = false) {
  if (amount <= 0 || !target.alive) return false
  const next = stack ? target.armorBreak + amount : Math.max(target.armorBreak, amount)
  target.armorBreak = Math.min(55, next)
  target.armorBreakTurns = Math.max(target.armorBreakTurns, 2)
  return true
}

function resolveSkill(state: BattleState, actor: Combatant, skill: RuntimeSkill, fromBond: boolean) {
  if (!actor.alive || !actor.onField) return
  beginPresentationAction(state, actor, skill, fromBond ? 'followup' : 'skill')
  if (!fromBond) {
    actor.energy = Math.max(0, actor.energy - skill.cost)
    skill.cd = skill.cooldown
    if (skill.slot === 'ultimate') {
      const mark = `${actor.name}·${skill.name}`
      if (!state.keySkills.includes(mark)) state.keySkills.push(mark)
    }
  }

  const killed: string[] = []
  let shown = 0
  let absorbed = 0
  let crit = false
  const hitNames: string[] = []
  let shredded = false
  const stunned: string[] = []
  const silenced: string[] = []
  const slowed: string[] = []
  let burned = false

  if (skill.damage) {
    pushWeaponSfx(state, skill, 'skill')
    pushJinniSfx(state, skill, 'skill')
    pushBatch5Sfx(state, skill, 'skill')
    pushApprovedSfx(state, skill, 'skill')
    const targets = pickFoes(state, actor, skill)
    if (skill.slot === 'basic') {
      for (const target of targets) {
        if (target.alive) pushBasicAttackVfx(state, actor, target.uid)
      }
    }
    for (const target of targets) {
      if (!target.alive) continue
      observeJinniTarget(state, actor, skill, target)
      observeBatch5Target(state, actor, skill, target)
      observeApprovedTarget(state, actor, skill, target)
      if (skill.shatterShield && target.shield > 0) {
        recordPresentationCue(state, 'shatter', target.uid, true)
        target.shield = 0
        state.floats.push({ uid: target.uid, text: '破盾', tone: 'text' })
        presentationCheckpoint(state, target.uid)
        if (actor.shatterBreakAdd) shred(target, actor.shatterBreakAdd, true)
      }
      let localShown = 0
      let localCrit = false
      for (let hit = 0; hit < skill.hits && target.alive; hit += 1) {
        const rolled = rollHit(state, actor, target, skill.ratio, skill.critAdd)
        const landed = land(state, target, rolled.damage)
        if (rolled.crit) recordPresentationCue(state, 'critical', target.uid)
        if (hit > 0) recordPresentationCue(state, 'combo', target.uid)
        localShown += landed.dealt + landed.absorbed
        absorbed += landed.absorbed
        if (rolled.crit) {
          crit = true
          localCrit = true
        }
        if (landed.killed) killed.push(target.name)
      }
      shown += localShown
      if (localShown > 0) hitNames.push(target.name)
      state.floats.push({ uid: target.uid, text: `-${localShown}`, tone: 'damage' })
      if (localCrit) state.floats.push({ uid: target.uid, text: '会心', tone: 'text' })
      presentationCheckpoint(state, target.uid)
      const shredAmount = skill.armorBreak + actor.breakOnHit
      if (shred(target, shredAmount, true)) {
        shredded = true
        recordPresentationCue(state, 'armorBreak', target.uid)
      }
      const burnRatio = Math.max(skill.burnRatio, actor.burnOnHit) * (actor.burnAmp || 1)
      if (burnRatio > 0 && ignite(state, target, actor.atk * burnRatio * (actor.kind === 'beast' ? 1 + actor.elementAmp : 1), 2 + (actor.burnTurnAdd || 0))) {
        burned = true
        recordPresentationCue(state, 'burn', target.uid)
      }
      let chance = skill.stunChance + (actor.stunChanceAdd || 0)
      if (chance > 0 && actor.kind === 'beast' && actor.elementAmp) chance = Math.min(0.9, chance + actor.elementAmp * 0.25)
      if (chance > 0 && target.alive) {
        const roll = nextRand(state.seed)
        state.seed = roll.seed
        if (roll.value < chance) {
          target.stun = Math.max(target.stun, skill.stunTurns || 1)
          stunned.push(target.name)
          recordPresentationCue(state, 'stun', target.uid)
          if (actor.freezeBreak) shred(target, actor.freezeBreak, true)
        }
      }
      if (skill.silenceTurns > 0 && target.alive) {
        target.silence = Math.max(target.silence, skill.silenceTurns)
        silenced.push(target.name)
        recordPresentationCue(state, 'silence', target.uid)
      }
      let slowPct = skill.slowPct
      if (slowPct > 0 && actor.slowDeep) slowPct += actor.slowDeepBonus || 10
      if (slowPct > 0) slowPct += actor.slowAdd || 0
      if (slowPct > 0 && actor.kind === 'beast' && actor.elementAmp) slowPct += Math.round(actor.elementAmp * 12)
      if (slowPct > 0 && target.alive) {
        target.slow = Math.max(target.slow, skill.slowTurns || 1)
        target.slowPct = Math.max(target.slowPct, slowPct)
        slowed.push(target.name)
        recordPresentationCue(state, 'slow', target.uid)
      }
      const splashRatio = skill.splash + (actor.splashAdd || 0)
      if (splashRatio > 0 && localShown > 0) {
        for (const position of rowNeighbors(target.position)) {
          const neighbor = foesOf(state, actor).find((unit) => unit.position === position && unit.uid !== target.uid)
          if (!neighbor) continue
          const splash = Math.max(1, Math.round(localShown * splashRatio))
          const landed = land(state, neighbor, splash)
          shown += landed.dealt + landed.absorbed
          state.floats.push({ uid: neighbor.uid, text: `-${landed.dealt + landed.absorbed}`, tone: 'damage' })
          if (landed.killed) killed.push(neighbor.name)
        }
      }
    }
  }

  let healTotal = 0
  const healed: string[] = []
  let cleansed = false
  let healedTargets: Combatant[] = []
  if (skill.heal) {
    if (skipGenericHealOrShieldSfx(skill.id)) pushApprovedSfx(state, skill, 'skill')
    else state.sfxEvents.push({ id: ++state.sfxSeq, sfx: 'sfx_heal', skillId: skill.id, source: 'skill' })
    const allies = living(state, actor.side)
    const controlled = allies.filter((unit) => unit.stun > 0 || unit.slow > 0 || unit.silence > 0)
    const single = lowestAlly(skill.cleanse && controlled.length ? controlled : allies)
    const targets = skill.target === 'allies' ? allies : skill.target === 'self' ? [actor] : [single].filter(Boolean)
    healedTargets = targets
    publishSupportVisual(state, skill.id, actor.uid, targets.filter(Boolean).map(target => target.uid))
    publishBatch5Support(state, actor, skill, targets.filter((item): item is Combatant => Boolean(item)))
    publishApprovedSupport(state, actor, skill, targets.filter((item): item is Combatant => Boolean(item)))
    for (const target of targets) {
      if (!target) continue
      const visualBefore = capturePresentationBefore(state)
      if (skill.cleanse && (target.stun > 0 || target.slow > 0 || target.silence > 0)) {
        target.stun = 0
        target.silence = 0
        target.slow = 0
        target.slowPct = 0
        cleansed = true
        recordPresentationCue(state, 'cleanse', target.uid, true)
      }
      const amount = healAmount(actor, skill.ratio, state) + Math.round(target.maxHp * (actor.healMaxPct || 0) * foeSupportScale(state, actor))
      const before = target.hp
      target.hp = Math.min(target.maxHp, target.hp + amount)
      const gained = target.hp - before
      if (gained > 0) {
        healTotal += gained
        healed.push(target.name)
        recordPresentationCue(state, 'heal', target.uid, true)
        state.floats.push({ uid: target.uid, text: `+${gained}`, tone: 'heal' })
      }
      if (skill.atkBuff > 0) {
        target.atkBuff = Math.max(target.atkBuff, skill.atkBuff)
        target.atkBuffTurns = Math.max(target.atkBuffTurns, skill.buffTurns)
        recordPresentationCue(state, 'attackUp', target.uid, true)
      }
      recordPresentationImpact(state, visualBefore, 'heal', target.uid)
    }
  }

  let shieldTotal = 0
  if (skill.shield) {
    if (skipGenericHealOrShieldSfx(skill.id)) {
      if (!skill.heal && !skill.damage) pushApprovedSfx(state, skill, 'skill')
    } else state.sfxEvents.push({ id: ++state.sfxSeq, sfx: 'sfx_shield', skillId: skill.id, source: 'skill' })
    const allies = living(state, actor.side)
    let targets: Combatant[] = [actor]
    if (!skill.shieldSelf && skill.target === 'allies') targets = allies
    else if (!skill.shieldSelf && skill.target === 'column') targets = columnMates(state, actor)
    else if (!skill.shieldSelf && skill.target === 'ally') targets = skill.heal ? healedTargets : [lowestAlly(allies)].filter((item): item is Combatant => Boolean(item))
    publishSupportVisual(state, skill.id, actor.uid, targets.map(target => target.uid))
    publishBatch5Support(state, actor, skill, targets)
    publishApprovedSupport(state, actor, skill, targets)
    const amount = shieldAmount(actor, skill, state)
    for (const target of targets) {
      const visualBefore = capturePresentationBefore(state)
      target.shield += amount
      shieldTotal += amount
      state.floats.push({ uid: target.uid, text: `盾${amount}`, tone: 'shield' })
      recordPresentationImpact(state, visualBefore, 'shield', target.uid)
      if (amount > 0) recordPresentationCue(state, 'shield', target.uid)
    }
  }
  if (skill.taunt > 0) actor.taunt = Math.max(actor.taunt, skill.taunt)
  if (skill.taunt > 0) recordPresentationCue(state, 'taunt', actor.uid)

  const parts: string[] = []
  if (skill.damage) {
    if (hitNames.length === 0 && skill.splash <= 0) parts.push('但没有打中任何人')
    else {
      const who = hitNames.length >= 3 ? '敌方众人' : hitNames.join('、')
      let piece = `对${who}造成 ${shown} 点伤害`
      if (crit) piece += '（会心）'
      if (absorbed > 0) piece += `，护盾抵消 ${absorbed} 点`
      if (skill.splash > 0) piece += '，并波及身旁'
      parts.push(piece)
    }
  }
  if (healed.length > 0) {
    const who = healed.length >= 3 ? '友方' : healed.join('、')
    parts.push(`为${who}恢复 ${healTotal} 点气血`)
  }
  if (shieldTotal > 0) parts.push(`加上 ${shieldTotal} 点护盾`)
  if (shredded) parts.push('并削弱防御')
  if (stunned.length > 0) parts.push(`定住了${stunned.join('、')}`)
  if (silenced.length > 0) parts.push(`封住了${silenced.join('、')}的灵力`)
  if (slowed.length > 0) parts.push(`迟滞了${slowed.join('、')}`)
  if (burned) parts.push('附上灼烧')
  if (cleansed) parts.push('化解了控制')
  if (skill.taunt > 0) parts.push('拉住了仇恨')
  if (skill.atkBuff > 0) parts.push('鼓舞了攻击')

  const title = fromBond ? `灵契追击：${actor.name}施展「${skill.name}」` : `${actor.name}施展「${skill.name}」`
  const tone: LogTone = skill.damage ? 'damage' : 'heal'
  push(state, parts.length > 0 ? `${title}，${parts.join('，')}。` : `${title}。`, tone)
  for (const name of killed) push(state, `${name}气血耗尽，倒下。`, 'death')

  if (!fromBond && skill.slot === 'ultimate') applyChaoMen(state, actor)

  finishPresentationAction(state)
  if (!fromBond && skill.damage) resolveCounters(state, actor)

  const foesRemain = state.units.some((unit) => unit.alive && unit.onField && unit.side !== actor.side)
  if (!fromBond && skill.slot === 'ultimate' && actor.kind === 'disciple' && foesRemain) {
    const beast = state.units.find(
      (unit) =>
        unit.alive &&
        unit.onField &&
        unit.side === actor.side &&
        unit.kind === 'beast' &&
        unit.templateId === actor.bondWith &&
        unit.bondWith === actor.templateId,
    )
    const basic = beast?.skills.find((item) => item.slot === 'basic')
    if (beast && basic) resolveSkill(state, beast, basic, true)
  }
}

function act(state: BattleState, actor: Combatant) {
  state.actorUid = actor.uid
  for (const skill of actor.skills) {
    if (skill.cd > 0) skill.cd -= 1
  }
  if (actor.stun > 0) {
    actor.stun -= 1
    actor.controlledMark = true
    actor.energy = Math.min(100, actor.energy + 20)
    push(state, `${actor.name}被定身，无法出手。`, 'system')
    state.floats.push({ uid: actor.uid, text: '定身', tone: 'text' })
    return
  }
  const silenced = actor.silence > 0
  actor.energy = Math.min(100, actor.energy + 40)
  const skill = chooseSkill(state, actor)
  if (silenced) {
    actor.silence -= 1
    state.floats.push({ uid: actor.uid, text: '封息', tone: 'text' })
    push(state, `${actor.name}气海被封，只能使出普攻。`, 'system')
  }
  resolveSkill(state, actor, skill, false)
}

function pullActor(state: BattleState) {
  while (state.cursor < state.order.length) {
    const uid = state.order[state.cursor]
    state.cursor += 1
    const unit = state.units.find((item) => item.uid === uid)
    if (unit && unit.alive && unit.onField) return unit
  }
  return undefined
}

function hasActorLeft(state: BattleState) {
  return state.order.slice(state.cursor).some((uid) => state.units.some((unit) => unit.uid === uid && unit.alive && unit.onField))
}

export function advance(state: BattleState): BattleState {
  if (state.phase === 'ended') return state
  const next = deepClone(state)
  beginPresentationTrace(next, state)
  try {
  next.beat += 1
  next.floats = []
  next.sfxEvents = []
  next.basicSlashEvents = []
  next.petBiteEvents = []

  if (next.phase === 'opening') {
    for (const unit of next.units) applyPassives(unit)
    applyBattleBonds(next.units as BondBody[], (text) => push(next, text, 'bond'))
    applyColumnFort(next)
    applyOpeningShields(next)
    applyPojunXiao(next)
    beginRound(next, 1)
    next.phase = 'action'
    return next
  }

  if (next.bannerPending) {
    next.bannerPending = false
    if (finishRound(next)) return next
    if (next.round >= 20) {
      resolveByHp(next)
      return next
    }
    beginRound(next, next.round + 1)
    return next
  }

  if (closeIfFieldEmpty(next)) return next

  const actor = pullActor(next)
  if (!actor) {
    next.bannerPending = true
    return next
  }
  act(next, actor)
  if (declareWipe(next)) return next
  if (!sideHasField(next, 'ally') || !sideHasField(next, 'foe') || !hasActorLeft(next)) next.bannerPending = true
  return next
  } finally { finishPresentationTrace(next) }
}

export function runToEnd(state: BattleState, limit = 900): BattleState {
  let current = state
  let guard = 0
  while (current.phase !== 'ended' && guard < limit) {
    current = advance(current)
    guard += 1
  }
  // 跳过须得到胜负：若回合或步进已尽仍未结束，按剩余气血裁定，避免卡住不结算。
  if (!current.result) resolveByHp(current)
  return current
}

export function manualSwap(state: BattleState, outUid: string, inUid: string): BattleState {
  if (state.phase === 'ended' || state.manualLeft <= 0) return state
  const next = deepClone(state)
  const outgoing = next.units.find((unit) => unit.uid === outUid)
  const incoming = next.units.find((unit) => unit.uid === inUid)
  if (!outgoing || !incoming) return state
  if (outgoing.side !== 'ally' || incoming.side !== 'ally') return state
  if (!outgoing.onField || incoming.onField || !incoming.alive) return state
  const fieldPos = outgoing.position
  const benchPos = incoming.position
  outgoing.onField = false
  outgoing.position = benchPos
  incoming.onField = true
  incoming.position = fieldPos
  incoming.ccAccum = 0
  next.manualLeft -= 1
  next.beat += 1
  next.floats = [{ uid: incoming.uid, text: '上场', tone: 'text' }]
  push(next, `掌门换人：${outgoing.name}退下，${incoming.name}上场。`, 'sub')
  return next
}

export function changeTactics(
  state: BattleState,
  updates: { uid: string; priority: string[]; strategy: Strategy; sub: SubCondition }[],
): BattleState {
  if (state.phase === 'ended' || state.tacticLeft <= 0) return state
  const next = deepClone(state)
  let changed = false
  for (const update of updates) {
    const unit = next.units.find((item) => item.uid === update.uid && item.side === 'ally')
    if (!unit) continue
    const ids = unit.skills.filter((skill) => skill.slot !== 'passive').map((skill) => skill.id)
    const sameSize = update.priority.length === ids.length && update.priority.every((id) => ids.includes(id))
    if (!sameSize) continue
    unit.priority = [...update.priority]
    unit.strategy = update.strategy
    unit.sub = update.sub
    changed = true
  }
  if (!changed) return state
  next.tacticLeft -= 1
  next.beat += 1
  push(next, '掌门调整了一次战术。', 'system')
  return next
}

export function floatFor(floats: FloatText[], uid: string) {
  return floats.filter((item) => item.uid === uid).slice(-3)
}
