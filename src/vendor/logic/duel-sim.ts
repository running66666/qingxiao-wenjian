import { ARENAS } from '../data.ts'
import { templateOf } from '../data.ts'
import { powerOf, scaledStats } from './stats.ts'
import { chapter2Cleared, todayKey } from './save.ts'
import type { DuelEncounter, DuelSimState, DuelTier, EnemyDef, Reward, SaveData } from '../types.ts'
import {
  applyLedgerToSim,
  drawIdentity,
  emptyLedger,
  ledgerFromSim,
  type DrawnIdentity,
} from './duel-name-gen.ts'

export const DUEL_SEEK_MS = 2000
export const DUEL_SIM_ID = 'sim'
export const DUEL_TOKEN_CAP = 10
export const DISPLAY_SCORE_SPAN = 500

export const FIRST_DAY_ORDER: DuelTier[] = [
  'muchLower', 'muchLower', 'muchLower',
  'lower', 'lower',
  'even', 'even', 'even',
  'higher', 'higher',
]

export const TIER_SPEC: Record<DuelTier, { target: number; min: number; max: number }> = {
  muchLower: { target: 0.65, min: 0.58, max: 0.72 },
  lower: { target: 0.85, min: 0.8, max: 0.9 },
  even: { target: 1, min: 0.95, max: 1.05 },
  higher: { target: 1.15, min: 1.1, max: 1.22 },
}

const HALL_RULE = '寻访模拟宗门的单机挑战，对手均为预设阵容，每日十枚论剑令，不与他人对战。'
const TAG: DuelEncounter['tag'] = '模拟宗门'

export const HALL_RULE_TEXT = HALL_RULE
export const DISPLAY_SCORE_LABEL = '预设对手论剑积分'
export const SEEK_BUTTON_TEXT = '寻访宗门'
export const SEEK_WAIT_TEXT = '正在寻访模拟宗门'
export const CHALLENGE_BUTTON_TEXT = '请战'
export const REVEAL_BACK_TEXT = '返回'
export const REMATCH_BUTTON_TEXT = '再战'

const FORBIDDEN = [
  '匹配到玩家', '已找到玩家', '正在连接', '正在匹配', '开始匹配', '寻找对手',
  '正在搜索附近掌门', '为你匹配到三位掌门', '正在为你匹配', '玩家积分',
  '玩家xxxx', '区服', '在线', '微信头像', '假好友',
]

export function forbiddenCopyHits(text: string): string[] {
  return FORBIDDEN.filter((word) => text.includes(word))
}

export function stepRng(seed: number): { value: number; seed: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) | 0
  return { value: (next >>> 0) / 4294967296, seed: next || 1 }
}

export function hashSeed(text: string, salt = 1): number {
  let h = salt | 0
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h || 1
}

export function enemyTeamPower(defs: EnemyDef[]): number {
  return defs.reduce((sum, def) => {
    const stats = scaledStats(templateOf(def.templateId), def.rank, def.layer, def.scale)
    return sum + Math.round(powerOf(stats) * (def.onField ? 1 : 0.45))
  }, 0)
}

export function presetArenaPowers(): { id: string; school: string; power: number; reward: Reward }[] {
  return ARENAS.map((arena) => ({
    id: arena.id,
    school: arena.school,
    power: enemyTeamPower(arena.enemies),
    reward: arena.reward,
  }))
}

export function floorPower(): number {
  return Math.round(enemyTeamPower(ARENAS[0]!.enemies) * 0.85)
}

export function capPower(): number {
  return Math.round(enemyTeamPower(ARENAS[ARENAS.length - 1]!.enemies) * 1.15)
}

export function luoxiaPower(): number {
  return enemyTeamPower(ARENAS[0]!.enemies)
}

export function wulingPower(): number {
  return enemyTeamPower(ARENAS[ARENAS.length - 1]!.enemies)
}

export function rewardForActualPower(actualPower: number): Reward {
  const bands = presetArenaPowers()
  if (actualPower <= bands[0]!.power) return { ...bands[0]!.reward }
  for (let i = 0; i < bands.length - 1; i++) {
    const mid = (bands[i]!.power + bands[i + 1]!.power) / 2
    if (actualPower <= mid) return { ...bands[i]!.reward }
  }
  return { ...bands[bands.length - 1]!.reward }
}

export function isFirstDuelDay(unlockDate: string, today: string): boolean {
  return unlockDate === today
}

export function makeFirstDayOrder(): DuelTier[] {
  return [...FIRST_DAY_ORDER]
}

export function shuffleDailyOrder(seed: number): DuelTier[] {
  const arr = [...FIRST_DAY_ORDER]
  let s = seed || 1
  for (let i = arr.length - 1; i > 0; i--) {
    const step = stepRng(s)
    s = step.seed
    const j = Math.floor(step.value * (i + 1))
    const tmp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = tmp
  }
  return arr
}

export function rollDisplayScore(playerPoints: number, seed: number): number {
  const lo = playerPoints - DISPLAY_SCORE_SPAN
  const hi = playerPoints + DISPLAY_SCORE_SPAN
  const step = stepRng(seed || 1)
  const raw = lo + Math.floor(step.value * (hi - lo + 1))
  return Math.max(0, raw)
}

const HUMAN_ART: Record<string, [string, string]> = {
  'tie-wushuang': ['en-tank-01', 'en-tank-02'],
  'gu-changkong': ['en-tank-01', 'en-tank-02'],
  'huo-lieshan': ['en-blade-01', 'en-blade-02'],
  'qi-zhanguan': ['en-blade-01', 'en-blade-02'],
  'wei-hongzhuang': ['en-blade-01', 'en-blade-02'],
  'ling-qingqiu': ['en-sword-01', 'en-sword-02'],
  'xie-shuangbai': ['en-sword-01', 'en-sword-02'],
  'wen-jian': ['en-sword-01', 'en-sword-02'],
  'shen-wuya': ['en-wander-01', 'en-wander-02'],
  'su-wanqing': ['en-heal-01', 'en-heal-02'],
  'wen-jian-heal': ['en-heal-01', 'en-heal-02'],
  'bai-lu': ['en-herb-01', 'en-herb-02'],
  'ye-wuhen': ['en-shade-01', 'en-shade-02'],
  'lu-wusheng': ['en-shade-01', 'en-shade-02'],
  'yan-chuanyang': ['en-shade-01', 'en-shade-02'],
  'liu-anxiang': ['en-scent-01', 'en-scent-02'],
}

const BEAST_ART: Record<string, [string, string]> = {
  'pojun-jinni': ['en-jinni-01', 'en-jinni-02'],
  'zhanjin-xi': ['en-jinni-01', 'en-jinni-02'],
  'jinxian-xie': ['en-jinni-01', 'en-jinni-02'],
  'chiyan-luan': ['en-luan-01', 'en-luan-02'],
  'fentian-hu': ['en-fox-01', 'en-fox-02'],
  'rongyan-niu': ['en-luan-01', 'en-luan-02'],
  'danhuo-ya': ['en-luan-01', 'en-luan-02'],
  'zhenyue-xuangui': ['en-turtle-01', 'en-turtle-02'],
  'zhenshan-shishi': ['en-turtle-01', 'en-turtle-02'],
  'chensha-e': ['en-turtle-01', 'en-turtle-02'],
  'zheyan-xiang': ['en-turtle-01', 'en-turtle-02'],
  'xuan-shui-jiao': ['en-jiao-01', 'en-jiao-02'],
  'hantan-li': ['en-jiao-01', 'en-jiao-02'],
  'chaosheng-ao': ['en-jiao-01', 'en-jiao-02'],
  'shuangpo-hu': ['en-jiao-01', 'en-jiao-02'],
  'qingwu-linglu': ['en-deer-01', 'en-deer-02'],
  'cangteng-mang': ['en-deer-01', 'en-deer-02'],
  'cuiyu-yuan': ['en-deer-01', 'en-deer-02'],
  'guchun-xiong': ['en-deer-01', 'en-deer-02'],
  'shijin-diao': ['en-diao-01', 'en-diao-02'],
}

function portraitFor(templateId: string, slot: number): string {
  const pair = HUMAN_ART[templateId] ?? BEAST_ART[templateId]
  if (pair) return pair[slot % 2]!
  const tpl = templateOf(templateId)
  if (tpl.kind === 'beast') return (BEAST_ART['zhenyue-xuangui'] ?? ['en-turtle-01', 'en-turtle-02'])[slot % 2]!
  return (HUMAN_ART['shen-wuya'] ?? ['en-wander-01', 'en-wander-02'])[slot % 2]!
}

function withPortraits(enemies: EnemyDef[]): EnemyDef[] {
  return enemies.map((unit, i) => ({ ...unit, portraitId: unit.portraitId ?? portraitFor(unit.templateId, i) }))
}

function foe(
  name: string,
  templateId: string,
  rank: number,
  layer: number,
  scale: number,
  position: number,
  onField = true,
  extra: Partial<EnemyDef> = {},
): EnemyDef {
  return { name, templateId, rank, layer, scale, position, onField, portraitId: portraitFor(templateId, position), ...extra }
}

interface SchoolKit {
  school: string
  master: string
  intro: string
  emblem: string
  enemies: EnemyDef[]
}

const EXTRA_SCHOOLS: { school: string; master: string; intro: string; emblem: string }[] = [
  { school: '青霜剑阁', master: '林疏影', intro: '阁中剑气清冷，前排守得稳，后排专取要害。', emblem: 'luoxia' },
  { school: '赤霞刀庄', master: '霍承山', intro: '刀势刚猛，金猊拆甲，庄丁把前排守得很死。', emblem: 'xuantie' },
  { school: '澄心医馆', master: '苏清愈', intro: '馆中药香不断，治疗与护卫互相照应。', emblem: 'biluo' },
  { school: '夜潮楼', master: '沈无灯', intro: '楼中人专扰后排，水蛟与暗香把节奏拖慢。', emblem: 'youming' },
  { school: '白鹭津', master: '陈晚川', intro: '津上灵鹿与剑修相依，阵容平稳不乱。', emblem: 'wuling' },
  { school: '寒潭剑社', master: '顾清川', intro: '潭边剑客与玄龟同列，先守后攻。', emblem: 'luoxia' },
  { school: '绛云刀盟', master: '齐破晓', intro: '刀盟以厚甲开路，火鸾在侧压迫中军。', emblem: 'xuantie' },
  { school: '疏桐医庐', master: '白既安', intro: '庐中医修不急，灵鹿与药童把伤势慢慢托住。', emblem: 'biluo' },
]

function cloneArena(index: number): SchoolKit {
  const arena = ARENAS[index]!
  return {
    school: arena.school,
    master: arena.master,
    intro: arena.intro,
    emblem: arena.id,
    enemies: withPortraits(arena.enemies.map((unit) => ({ ...unit }))),
  }
}

function padRoster(base: EnemyDef[], extras: EnemyDef[]): EnemyDef[] {
  const field = base.filter((u) => u.onField).slice(0, 6)
  const bench = base.filter((u) => !u.onField).slice(0, 3)
  let ei = 0
  while (field.length < 6 && ei < extras.length) {
    const unit = extras[ei++]!
    field.push({ ...unit, onField: true, position: field.length })
  }
  while (bench.length < 3 && ei < extras.length) {
    const unit = extras[ei++]!
    bench.push({ ...unit, onField: false, position: 6 + bench.length })
  }
  return withPortraits([
    ...field.map((u, i) => ({ ...u, position: i, onField: true })),
    ...bench.map((u, i) => ({ ...u, position: 6 + i, onField: false })),
  ])
}

function buildKits(): SchoolKit[] {
  const extras = [
    foe('护阵刀卫', 'tie-wushuang', 0, 6, 0.92, 6, false),
    foe('随行医修', 'su-wanqing', 0, 6, 0.9, 7, false),
    foe('暗哨', 'ye-wuhen', 0, 6, 0.9, 8, false),
    foe('守阵灵鹿', 'qingwu-linglu', 0, 6, 0.94, 6, false),
    foe('镇阵玄龟', 'zhenyue-xuangui', 0, 6, 0.94, 7, false),
  ]
  const fromArenas = ARENAS.map((_, i) => {
    const kit = cloneArena(i)
    return { ...kit, enemies: padRoster(kit.enemies, extras) }
  })
  const mixed: SchoolKit[] = [
    {
      ...EXTRA_SCHOOLS[0]!,
      enemies: padRoster([
        foe('阁卫', 'tie-wushuang', 0, 5, 0.92, 0),
        foe('青霜剑侍', 'ling-qingqiu', 0, 5, 0.96, 1),
        foe('林疏影', 'xie-shuangbai', 0, 6, 1, 2, true, { strategy: '残血优先' }),
        foe('阁中游锋', 'shen-wuya', 0, 5, 0.94, 3),
        foe('药侍', 'su-wanqing', 0, 5, 0.9, 4),
        foe('守阁灵鹿', 'qingwu-linglu', 0, 5, 0.94, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[1]!,
      enemies: padRoster([
        foe('霍承山', 'huo-lieshan', 0, 7, 0.98, 0),
        foe('庄中铁卫', 'tie-wushuang', 0, 7, 0.96, 1),
        foe('破甲猊', 'pojun-jinni', 0, 7, 0.98, 2),
        foe('刀徒', 'qi-zhanguan', 0, 6, 0.94, 3),
        foe('庄医', 'bai-lu', 0, 6, 0.9, 4),
        foe('镇山龟', 'zhenyue-xuangui', 0, 7, 0.96, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[2]!,
      enemies: padRoster([
        foe('馆卫', 'tie-wushuang', 0, 8, 0.96, 0),
        foe('苏清愈', 'su-wanqing', 0, 9, 1.02, 1),
        foe('药童', 'bai-lu', 0, 8, 0.96, 2),
        foe('固本医修', 'wen-jian', 0, 8, 0.98, 3),
        foe('馆中灵鹿', 'qingwu-linglu', 0, 8, 1, 4),
        foe('舍中火鸾', 'chiyan-luan', 0, 8, 1, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[3]!,
      enemies: padRoster([
        foe('铁闸', 'tie-wushuang', 1, 1, 0.92, 0),
        foe('沈无灯', 'ye-wuhen', 1, 3, 0.98, 1, true, { strategy: '后排优先' }),
        foe('暗香使', 'liu-anxiang', 1, 2, 0.94, 2),
        foe('阁中水蛟', 'xuan-shui-jiao', 1, 2, 0.96, 3),
        foe('金羽卫', 'shijin-diao', 1, 2, 0.94, 4),
        foe('游锋', 'shen-wuya', 1, 1, 0.92, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[4]!,
      enemies: padRoster([
        foe('津上灵鹿', 'qingwu-linglu', 1, 6, 0.98, 0),
        foe('陈晚川', 'ling-qingqiu', 1, 7, 1.04, 1, true, { bond: 4 }),
        foe('津上玄龟', 'zhenyue-xuangui', 1, 6, 1, 2),
        foe('随行剑修', 'shen-wuya', 1, 6, 1, 3),
        foe('山中金猊', 'pojun-jinni', 1, 7, 1.02, 4, true, { bond: 1 }),
        foe('津上火鸾', 'chiyan-luan', 1, 6, 1, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[5]!,
      enemies: padRoster([
        foe('顾清川', 'gu-changkong', 0, 6, 0.98, 0),
        foe('社中剑侍', 'ling-qingqiu', 0, 6, 0.96, 1),
        foe('寒潭龟', 'zhenyue-xuangui', 0, 6, 0.96, 2),
        foe('游剑', 'shen-wuya', 0, 5, 0.92, 3),
        foe('社医', 'su-wanqing', 0, 5, 0.9, 4),
        foe('霜狐', 'shuangpo-hu', 0, 5, 0.92, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[6]!,
      enemies: padRoster([
        foe('齐破晓', 'qi-zhanguan', 0, 8, 1, 0),
        foe('盟中铁卫', 'tie-wushuang', 0, 8, 0.98, 1),
        foe('熔岩牛', 'rongyan-niu', 0, 7, 0.96, 2),
        foe('赤霞火鸾', 'chiyan-luan', 0, 8, 1, 3),
        foe('盟医', 'wei-hongzhuang', 0, 7, 0.92, 4),
        foe('刀卫', 'huo-lieshan', 0, 7, 0.96, 5),
      ], extras),
    },
    {
      ...EXTRA_SCHOOLS[7]!,
      enemies: padRoster([
        foe('白既安', 'wen-jian', 0, 8, 1, 0),
        foe('庐卫', 'tie-wushuang', 0, 8, 0.96, 1),
        foe('药童', 'bai-lu', 0, 8, 0.96, 2),
        foe('青梧幼鹿', 'qingwu-linglu', 0, 8, 1, 3),
        foe('巡护', 'huo-lieshan', 0, 7, 0.94, 4),
        foe('水童', 'xuan-shui-jiao', 0, 7, 0.94, 5),
      ], extras),
    },
  ]
  return [...fromArenas, ...mixed]
}

function scaleEnemies(enemies: EnemyDef[], factor: number): EnemyDef[] {
  return enemies.map((unit) => ({ ...unit, scale: Math.max(0.08, unit.scale * factor) }))
}

function scaleToPower(enemies: EnemyDef[], target: number, min: number, max: number): EnemyDef[] {
  let lo = 0.08
  let hi = 3.2
  let best = enemies
  let bestDiff = Infinity
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2
    const cand = scaleEnemies(enemies, mid)
    const power = enemyTeamPower(cand)
    const diff = Math.abs(power - target)
    if (diff < bestDiff) {
      best = cand
      bestDiff = diff
    }
    if (power < target) lo = mid
    else hi = mid
  }
  const power = enemyTeamPower(best)
  if (power >= min && power <= max) return best
  if (power < min) return scaleEnemies(enemies, hi)
  if (power > max) return scaleEnemies(enemies, lo)
  return best
}

function pickKit(kits: SchoolKit[], seed: number, avoidSchool?: string): SchoolKit {
  const pool = avoidSchool ? kits.filter((kit) => kit.school !== avoidSchool) : kits
  const list = pool.length ? pool : kits
  const step = stepRng(seed)
  return list[Math.floor(step.value * list.length) % list.length]!
}

export function resolveTierWindow(tier: DuelTier, playerPower: number): { min: number; max: number; target: number; mode: 'generate' | 'floorWeak' | 'floorMid' | 'wulingStrong' } {
  const spec = TIER_SPEC[tier]
  const P = Math.max(1, playerPower)
  const floor = floorPower()
  const cap = capPower()
  const luoxia = luoxiaPower()
  const wuling = wulingPower()
  let target = Math.round(P * spec.target)
  let min = Math.round(P * spec.min)
  let max = Math.round(P * spec.max)

  if (tier === 'higher' && target > cap) {
    return {
      mode: 'wulingStrong',
      target: cap,
      min: Math.round(wuling * 1.08),
      max: cap,
    }
  }

  if (P < luoxia && (tier === 'even' || tier === 'higher')) {
    if (tier === 'even') {
      return { mode: 'generate', target: Math.round(P * spec.target), min: Math.round(P * spec.min), max: Math.round(P * spec.max) }
    }
    const highMax = Math.min(Math.round(P * spec.max), luoxia)
    const highMin = Math.min(Math.round(P * spec.min), highMax)
    const highTarget = Math.min(Math.round(P * spec.target), luoxia)
    return { mode: 'generate', target: highTarget, min: highMin, max: Math.max(highMin, highMax) }
  }

  if (target < floor && (tier === 'muchLower' || tier === 'lower')) {
    return tier === 'muchLower'
      ? { mode: 'floorWeak', target: Math.round(luoxia * 0.9), min: Math.round(luoxia * 0.85), max: Math.round(luoxia * 0.95) }
      : { mode: 'floorMid', target: luoxia, min: Math.round(luoxia * 0.95), max: Math.round(luoxia * 1.05) }
  }

  if (max > cap) {
    max = cap
    if (min > cap) {
      const ratios = { muchLower: 0.86, lower: 0.92, even: 0.98, higher: 1.15 }
      const r = ratios[tier]
      target = Math.round(wuling * r)
      min = Math.round(target * 0.96)
      max = Math.min(cap, Math.round(target * 1.04))
      return { mode: tier === 'higher' ? 'wulingStrong' : 'generate', target, min, max }
    }
    target = Math.min(target, cap)
  }
  return { mode: 'generate', target, min, max }
}


function applyIdentity(kit: SchoolKit, identity: DrawnIdentity): SchoolKit {
  return {
    ...kit,
    school: identity.school,
    master: identity.master,
    intro: identity.intro,
    emblem: identity.emblem,
    enemies: kit.enemies.map((unit) => unit.name === kit.master ? { ...unit, name: identity.master } : unit),
  }
}

export function generateEncounter(opts: {
  playerPower: number
  playerPoints: number
  tier: DuelTier
  seed: number
  usedSchools?: string[]
  ledger?: ReturnType<typeof ledgerFromSim>
  today?: string
  commitNames?: boolean
}): DuelEncounter & { ledger?: ReturnType<typeof ledgerFromSim> } {
  const kits = buildKits()
  const window = resolveTierWindow(opts.tier, opts.playerPower)
  let seed = opts.seed || 1
  const avoid = opts.usedSchools?.[0]
  let kit: SchoolKit
  if (window.mode === 'floorWeak' || window.mode === 'floorMid') kit = cloneArena(0)
  else if (window.mode === 'wulingStrong') kit = cloneArena(ARENAS.length - 1)
  else {
    const step = stepRng(seed)
    seed = step.seed
    kit = pickKit(kits, seed, avoid)
  }
  const today = opts.today ?? ''
  const baseLedger = opts.ledger ?? emptyLedger(today)
  const drawn = drawIdentity(baseLedger, seed + 311, today)
  kit = applyIdentity(kit, drawn.identity)
  const aimStep = stepRng(seed + 17)
  const aim = window.min + aimStep.value * Math.max(0, window.max - window.min)
  const enemies = withPortraits(scaleToPower(kit.enemies, Math.round(aim), window.min, window.max))
  const actualPower = enemyTeamPower(enemies)
  const scoreSeed = stepRng(seed + 101).seed
  const encounter: DuelEncounter = {
    id: `sim-${seed >>> 0}`,
    school: kit.school,
    master: kit.master,
    intro: kit.intro,
    emblem: kit.emblem,
    tag: TAG,
    displayScore: rollDisplayScore(opts.playerPoints, scoreSeed),
    reward: rewardForActualPower(actualPower),
    enemies,
    actualPower,
    tier: opts.tier,
  }
  if (opts.commitNames) return Object.assign(encounter, { ledger: drawn.ledger })
  return encounter
}

function emptySim(now: number, today: string): DuelSimState {
  return applyLedgerToSim({
    unlockDate: today,
    orderDate: today,
    order: makeFirstDayOrder(),
    index: 0,
    reveal: null,
    challenged: false,
    seed: (now | 0) || 1,
  }, emptyLedger(today))
}

export function applyDuelDailyRefresh(save: SaveData, now: number): SaveData {
  if (!chapter2Cleared(save)) return save
  const today = todayKey(new Date(now))
  if (!save.duelSim || !save.duelSim.unlockDate) {
    return { ...save, duelSim: emptySim(now, today) }
  }
  const sim = save.duelSim
  if (sim.orderDate === today && sim.order.length === 10) return save
  const first = isFirstDuelDay(sim.unlockDate, today)
  const seed = hashSeed(`${today}:${sim.unlockDate}:${sim.seed}`, sim.seed)
  const order = first ? makeFirstDayOrder() : shuffleDailyOrder(seed)
  return {
    ...save,
    duelSim: applyLedgerToSim({
      ...sim,
      orderDate: today,
      order,
      index: 0,
      reveal: null,
      challenged: false,
    }, { ...ledgerFromSim(sim, today), dayDate: today, dayPrefixes: [], daySchools: [], dayMasters: [] }),
  }
}

export function currentDuelSim(save: SaveData, now = Date.now()): DuelSimState | undefined {
  return applyDuelDailyRefresh(save, now).duelSim
}

export function currentQuotaTier(sim: DuelSimState | undefined): DuelTier | null {
  if (!sim) return null
  if (sim.index < 0 || sim.index >= sim.order.length) return null
  return sim.order[sim.index] ?? null
}

export function hasPendingReveal(sim: DuelSimState | undefined): boolean {
  return Boolean(sim?.reveal && !sim.challenged)
}

export function canSeekNew(sim: DuelSimState | undefined): boolean {
  if (!sim) return false
  if (hasPendingReveal(sim)) return true
  if (sim.challenged && sim.reveal) return false
  return sim.index < sim.order.length
}

export function ensureReveal(save: SaveData, playerPower: number, now = Date.now()): { save: SaveData; reveal: DuelEncounter | null; error?: string } {
  const next = applyDuelDailyRefresh(save, now)
  const sim = next.duelSim
  if (!sim) return { save: next, reveal: null, error: '通关第二章即可挑战' }
  if (sim.reveal && (!sim.challenged || /* mid-fight / rematch keep */ true) && !sim.challenged) {
    return { save: next, reveal: sim.reveal }
  }
  if (sim.reveal && sim.challenged) {
    return { save: next, reveal: sim.reveal }
  }
  const tier = currentQuotaTier(sim)
  if (!tier) return { save: next, reveal: null, error: '今日寻访次数已满，明日再来。' }
  const seed = hashSeed(`${sim.orderDate}:${sim.index}:${sim.seed}:${tier}`, sim.seed + sim.index + 3)
  const ledger = ledgerFromSim(sim, sim.orderDate)
  const generated = generateEncounter({
    playerPower,
    playerPoints: next.points,
    tier,
    seed,
    ledger,
    today: sim.orderDate,
    commitNames: true,
  })
  const nextLedger = generated.ledger ?? ledger
  const reveal: DuelEncounter = {
    id: generated.id,
    school: generated.school,
    master: generated.master,
    intro: generated.intro,
    emblem: generated.emblem,
    tag: generated.tag,
    displayScore: generated.displayScore,
    reward: generated.reward,
    enemies: generated.enemies,
    actualPower: generated.actualPower,
    tier: generated.tier,
  }
  const updated: DuelSimState = applyLedgerToSim({ ...sim, reveal, challenged: false }, nextLedger)
  return { save: { ...next, duelSim: updated }, reveal }
}

export function beginSeekReveal(save: SaveData, playerPower: number, now = Date.now()) {
  return ensureReveal(save, playerPower, now)
}

export function confirmChallenge(save: SaveData, now = Date.now()): { save: SaveData | null; error?: string } {
  const next = applyDuelDailyRefresh(save, now)
  const sim = next.duelSim
  if (!sim?.reveal) return { save: null, error: '请先寻访模拟宗门' }
  if (sim.challenged) return { save: next }
  if (next.tokens <= 0) return { save: null, error: '今日论剑令已用尽，明日再来。' }
  const updated: DuelSimState = {
    ...sim,
    challenged: true,
    index: Math.min(sim.order.length, sim.index + 1),
  }
  return { save: { ...next, tokens: next.tokens - 1, duelSim: updated } }
}

export function confirmRematch(save: SaveData, now = Date.now()): { save: SaveData | null; error?: string } {
  const next = applyDuelDailyRefresh(save, now)
  const sim = next.duelSim
  if (!sim?.reveal || !sim.challenged) return { save: null, error: '没有可再战的对手' }
  if (next.tokens <= 0) return { save: null, error: '今日论剑令已用尽，明日再来。' }
  return { save: { ...next, tokens: next.tokens - 1, duelSim: { ...sim, reveal: { ...sim.reveal } } } }
}

export function dismissEncounter(save: SaveData, now = Date.now()): SaveData {
  const next = applyDuelDailyRefresh(save, now)
  const sim = next.duelSim
  if (!sim) return next
  if (!sim.challenged && sim.reveal) return next
  return { ...next, duelSim: { ...sim, reveal: null, challenged: false } }
}

export function cancelRevealKeepsSet(save: SaveData): SaveData {
  const sim = save.duelSim
  if (!sim?.reveal || sim.challenged) return save
  return save
}

export function currentArenaDef(save: SaveData, id: string) {
  const reveal = save.duelSim?.reveal
  if (reveal && (id === DUEL_SIM_ID || id === reveal.id)) {
    return {
      id: DUEL_SIM_ID,
      school: reveal.school,
      master: reveal.master,
      intro: reveal.intro,
      reward: reveal.reward,
      enemies: reveal.enemies,
    }
  }
  const found = ARENAS.find((item) => item.id === id)
  if (!found) throw new Error(`找不到对手：${id}`)
  return found
}

export function userFacingDuelTexts(): string[] {
  return [
    HALL_RULE_TEXT,
    DISPLAY_SCORE_LABEL,
    SEEK_BUTTON_TEXT,
    SEEK_WAIT_TEXT,
    CHALLENGE_BUTTON_TEXT,
    REVEAL_BACK_TEXT,
    REMATCH_BUTTON_TEXT,
    TAG,
    '本场胜利可获',
    '论剑胜利',
    '论剑败北',
    '已用去一枚论剑令。',
    '此战没有奖赏。',
    '今日寻访次数已满，明日再来。',
    '今日论剑令已用尽，明日再来。',
    '通关第二章即可挑战',
    '上场需布满六人',
    '替补需布满三人',
    '请先完成开局引导',
    '请先布阵',
  ]
}
