import {
  DISCIPLE_UNLOCKS,
  GIFT,
  RECOMMENDED_BENCH,
  RECOMMENDED_FIELD,
  STAGES,
  STARTER_BEAST_ID,
  STARTER_DISCIPLES,
  arenaOf,
  defaultTactic,
  itemDefOf,
  stageOf,
  templateOf,
} from '../data.ts'
import { isDispatched } from './dispatch.ts'
import {
  addItems,
  enhanceItem,
  equipItem,
  instantiateItem,
  normalizeDisciple,
  normalizeInventory,
  rollDrops,
  unequipItem,
} from './inventory.ts'
import {
  artCost,
  beastCost,
  beastStats,
  discipleCost,
  discipleStats,
  masterCost,
  nextRealm,
  nextStage,
  powerOf,
  teachGain,
  teachStoneCost,
  withTutelage,
} from './stats.ts'
import { todayKey } from './time.ts'
import {
  addIncense,
  clampStar,
  firstClearIncense,
  grantStarterBeast,
  withIncenseReward,
} from './askling.ts'

import type {
  BondLink,
  Cost,
  DiscipleProgress,
  ItemInstance,
  MasterProgress,
  Reward,
  SaveData,
  StageDef,
  Stats,
  Tactic,
} from '../types.ts'
import { BEAST_STAGES, REALMS } from '../types.ts'
import { FIRST_STAGE_ID, lateLock, normalizeGuide } from './guide.ts'

export const SECOND_STAGE_ID = STAGES[1]?.id ?? 'xiqu'
export const STARTER_SWORD_ID = 'sword-fan'
export const STARTER_ARMOR_ID = 'cloth-fan'

export const SAVE_KEY = 'qingxiao-wenjian-v1'
export const IDLE_CAP_MS = 12 * 60 * 60 * 1000
const CULT_PER_HOUR = 36
const STONE_PER_HOUR = 24

export { todayKey } from "./time.ts"

export function blankProgress() {
  const disciples: SaveData['disciples'] = {}
  const beasts: SaveData['beasts'] = {}
  const tactics: SaveData['tactics'] = {}
  const arts: SaveData['arts'] = {}
  for (const id of STARTER_DISCIPLES) {
    disciples[id] = { realm: '炼气', layer: 1, weaponId: null, armorId: null, charmId: null, fabaoId: null }
    tactics[id] = defaultTactic(id)
    arts[id] = 1
  }
  return { disciples, beasts, tactics, arts }
}

export function isOwned(save: Pick<SaveData, 'disciples' | 'beasts'>, id: string) {
  return Boolean(save.disciples[id] || save.beasts[id])
}

export function knownTemplate(id: string) {
  try {
    templateOf(id)
    return true
  } catch {
    return false
  }
}

function ensureOwnedExtras(save: Pick<SaveData, 'disciples' | 'beasts'>, tactics: SaveData['tactics'], arts: SaveData['arts']) {
  for (const id of [...Object.keys(save.disciples), ...Object.keys(save.beasts)]) {
    if (!knownTemplate(id)) continue
    if (!tactics[id]) tactics[id] = defaultTactic(id)
    if (arts[id] == null) arts[id] = 1
  }
}

export function trialCap(stage: StageDef) {
  return {
    field: stage.enemies.filter((enemy) => enemy.onField).length,
    bench: stage.enemies.filter((enemy) => !enemy.onField).length,
  }
}

export function currentTrialStage(save: Pick<SaveData, 'cleared'>): StageDef {
  return (
    STAGES.find((stage) => stageUnlocked(save as SaveData, stage.id) && !save.cleared[stage.id]) ??
    [...STAGES].reverse().find((stage) => stageUnlocked(save as SaveData, stage.id)) ??
    STAGES[0]!
  )
}

function padLine(line: (string | null)[], size: number) {
  const next = line.slice(0, size)
  while (next.length < size) next.push(null)
  return next
}

export const FORMATION_FIELD_SIZE = 6
export const FORMATION_BENCH_SIZE = 3
/** 第二章「竹海风波」最后一关；通关后永久解锁全部三名替补，并开放论剑挑战。 */
export const CHAPTER2_CLEAR_ID = 'qingtan'

export function chapter2Cleared(save: Pick<SaveData, 'cleared'>): boolean {
  return Boolean(save.cleared[CHAPTER2_CLEAR_ID])
}

/** 布阵入阵/换位/可上阵/推荐用的人数上限：未通关第二章跟下一场试剑 trialCap，通关后永久 6+3。 */
export function formationCap(save: SaveData) {
  if (chapter2Cleared(save)) return { field: FORMATION_FIELD_SIZE, bench: FORMATION_BENCH_SIZE }
  return trialCap(currentTrialStage(save))
}

/** 试剑出战人数上限：通关第二章后替补不再被该关敌人替补数截断，上场仍按该关 trialCap.field。 */
export function trialBattleCap(save: SaveData, stage: StageDef) {
  const cap = trialCap(stage)
  if (chapter2Cleared(save)) return { field: cap.field, bench: FORMATION_BENCH_SIZE }
  return cap
}

function overFormationCap(field: (string | null)[], bench: (string | null)[], cap: { field: number; bench: number }) {
  if (field.some((id, index) => Boolean(id) && index >= cap.field) || field.filter(Boolean).length > cap.field) return 'field' as const
  if (bench.some((id, index) => Boolean(id) && index >= cap.bench) || bench.filter(Boolean).length > cap.bench) return 'bench' as const
  return null
}

function fillRecommendLine(
  save: SaveData,
  line: (string | null)[],
  max: number,
  ids: readonly string[],
  used: Set<string>,
) {
  let n = line.filter(Boolean).length
  for (const id of ids) {
    if (n >= max) break
    if (!id || used.has(id) || !isOwned(save, id) || isDispatched(save, id)) continue
    const slot = line.findIndex((value) => !value)
    if (slot < 0 || slot >= max) break
    line[slot] = id
    used.add(id)
    n += 1
  }
}

/** 默认跟 formationCap：未通关第二章不超过下一场试剑上限，通关后按 6+3 尽量填。 */
export function recommendLines(save: SaveData, cap = formationCap(save)) {
  const field = padLine([], FORMATION_FIELD_SIZE)
  const bench = padLine([], FORMATION_BENCH_SIZE)
  const used = new Set<string>()
  fillRecommendLine(save, field, cap.field, RECOMMENDED_FIELD, used)
  fillRecommendLine(save, bench, cap.bench, RECOMMENDED_BENCH, used)
  const rest = [...Object.keys(save.disciples), ...Object.keys(save.beasts)]
  fillRecommendLine(save, field, cap.field, rest, used)
  fillRecommendLine(save, bench, cap.bench, rest, used)
  return { field, bench }
}

export function freshSave(now = Date.now()): SaveData {
  const blank = blankProgress()
  const save: SaveData = {
    v: 1,
    sectName: '青霄门',
    stones: 480,
    cultivation: 160,
    scrolls: 4,
    pills: 3,
    tokens: 10,
    points: 0,
    trialTokens: 10,
    tokenDate: todayKey(new Date(now)),
    starterSwordGranted: false,
    starterArmorGranted: false,
    lastCollectAt: now - 3 * 60 * 60 * 1000,
    giftClaimed: false,
    guideSeen: false,
    guideStep: 'welcome',
    disciples: blank.disciples,
    beasts: blank.beasts,
    bonds: [],
    field: padLine([], 6),
    bench: padLine([], 3),
    tactics: blank.tactics,
    cleared: {},
    arenaWins: {},
    settledNonce: 0,
    master: { realm: '炼气', layer: 1 },
    arts: blank.arts,
    tutelage: {},
    teachCount: 0,
    dispatchJobs: [],
    dispatchClaimed: {},
    inventory: [],
    incense: 0,
    incenseClaimDate: '',
    incenseBuyDate: '',
    incenseBought: 0,
    essences: { 灵: 0, 宝: 0, 珍: 0 },
    askCount: 0,
    askSeed: (now | 0) || 1,
  }
  const lines = recommendLines(save, trialCap(currentTrialStage(save)))
  return { ...save, field: lines.field, bench: lines.bench }
}

type DailyRefreshHook = (save: SaveData, now: number) => SaveData
let dailyRefreshHook: DailyRefreshHook = (save) => save
export function setDailyRefreshHook(hook: DailyRefreshHook) {
  dailyRefreshHook = hook
}

export function refreshDaily(save: SaveData, now: number): SaveData {
  const today = todayKey(new Date(now))
  const rolled = save.tokenDate === today ? save : { ...save, tokenDate: today, tokens: 10, trialTokens: 10, teachCount: 0 }
  return dailyRefreshHook(rolled, now)
}

function validMaster(value: MasterProgress | undefined): value is MasterProgress {
  return Boolean(value && REALMS.includes(value.realm) && value.layer >= 1 && value.layer <= 9)
}

export function normalize(raw: SaveData, now = Date.now()): SaveData {
  const blank = blankProgress()
  const base = freshSave(now)
  const arts: SaveData['arts'] = { ...blank.arts }
  const beasts: SaveData['beasts'] = {}
  if (raw.beasts) {
    for (const [id, progress] of Object.entries(raw.beasts)) {
      if (!knownTemplate(id) || templateOf(id).kind !== 'beast' || !progress) continue
      const stage = progress.stage
      const level = progress.level
      if (stage !== '幼兽' && stage !== '灵兽' && stage !== '瑞兽') continue
      if (typeof level !== 'number' || level < 1) continue
      const star = id === STARTER_BEAST_ID ? 1 : clampStar(typeof progress.star === 'number' ? progress.star : 1)
      beasts[id] = { stage, level: Math.min(9, Math.floor(level)), star }
    }
  }
  const guide = normalizeGuide(raw)
  const inventory = normalizeInventory((raw as SaveData).inventory)
  const disciples: SaveData['disciples'] = {}
  const rawDisciples = raw.disciples ?? {}
  for (const id of STARTER_DISCIPLES) {
    disciples[id] = normalizeDisciple(rawDisciples[id] as never, id, inventory)
  }
  for (const [id, progress] of Object.entries(rawDisciples)) {
    if (disciples[id]) continue
    if (!knownTemplate(id) || templateOf(id).kind !== 'disciple' || !progress) continue
    disciples[id] = normalizeDisciple(progress as never, id, inventory)
  }
  const assigned = new Set<string>()
  const slots = { weaponId: '兵器', armorId: '甲胄', charmId: '灵佩', fabaoId: '法宝' } as const
  for (const progress of Object.values(disciples)) {
    for (const key of Object.keys(slots) as (keyof typeof slots)[]) {
      const id = progress[key]
      const item = id ? inventory.find((entry) => entry.id === id) : null
      if (!id || !item || item.kind !== slots[key] || assigned.has(id)) progress[key] = null
      else assigned.add(id)
    }
  }
  const tactics: SaveData['tactics'] = { ...blank.tactics, ...(raw.tactics ?? {}) }
  ensureOwnedExtras({ disciples, beasts }, tactics, arts)
  if (raw.arts) {
    for (const [id, level] of Object.entries(raw.arts)) {
      if (!isOwned({ disciples, beasts }, id)) continue
      if (typeof level === 'number' && level >= 1) arts[id] = Math.min(5, Math.floor(level))
    }
  }
  const owned = { disciples, beasts }
  const cleanLine = (line: (string | null)[] | undefined, size: number, fallback: (string | null)[]) => {
    const source = Array.isArray(line) ? line : fallback
    return padLine(source.map((id) => (id && isOwned(owned, id) && knownTemplate(id) ? id : null)), size)
  }
  const save: SaveData = {
    ...base,
    ...raw,
    v: 1,
    disciples,
    beasts,
    tactics,
    arts,
    field: cleanLine(raw.field, 6, base.field),
    bench: cleanLine(raw.bench, 3, base.bench),
    bonds: Array.isArray(raw.bonds)
      ? raw.bonds.filter(
          (bond) =>
            bond &&
            isOwned(owned, bond.beastId) &&
            isOwned(owned, bond.discipleId) &&
            knownTemplate(bond.beastId) &&
            knownTemplate(bond.discipleId),
        )
      : [],
    cleared: migrateCleared(raw.cleared),
    arenaWins: raw.arenaWins ?? {},
    master: validMaster(raw.master) ? raw.master : base.master,
    tutelage: raw.tutelage ?? {},
    teachCount: raw.teachCount ?? 0,
    dispatchJobs: Array.isArray(raw.dispatchJobs) ? raw.dispatchJobs : [],
    dispatchClaimed: raw.dispatchClaimed ?? {},
    inventory,
    guideSeen: guide.guideSeen,
    guideStep: guide.guideStep,
  }
  const placed = new Set<string>()
  for (const line of [save.field, save.bench]) {
    line.forEach((id, index) => {
      if (id && placed.has(id)) line[index] = null
      else if (id) placed.add(id)
    })
  }
  while (save.field.length < 6) save.field.push(null)
  while (save.bench.length < 3) save.bench.push(null)
  save.incense = clampInt(raw.incense, 0, 10, 0)
  save.incenseClaimDate = typeof raw.incenseClaimDate === 'string' ? raw.incenseClaimDate : ''
  save.incenseBuyDate = typeof raw.incenseBuyDate === 'string' ? raw.incenseBuyDate : ''
  save.incenseBought = clampInt(raw.incenseBought, 0, 3, 0)
  const essences = raw.essences ?? { 灵: 0, 宝: 0, 珍: 0 }
  save.essences = {
    灵: clampInt(essences.灵, 0, 99999, 0),
    宝: clampInt(essences.宝, 0, 99999, 0),
    珍: clampInt(essences.珍, 0, 99999, 0),
  }
  save.askCount = clampInt(raw.askCount, 0, 99999, 0)
  save.askSeed = typeof raw.askSeed === 'number' && raw.askSeed ? raw.askSeed | 0 : (now | 0) || 1
  const rawSim = (raw as SaveData).duelSim
  if (rawSim && typeof rawSim === 'object') save.duelSim = migrateDuelSim(rawSim)

  save.trialTokens = Number.isFinite((raw as SaveData).trialTokens)
    ? clampInt((raw as SaveData).trialTokens, 0, 10, 10)
    : 10
  save.starterSwordGranted = Boolean((raw as SaveData).starterSwordGranted)
  save.starterArmorGranted = Boolean((raw as SaveData).starterArmorGranted)
  return refreshDaily(ensureStarterGear(grantStarterBeast(grantStoryDisciples(save).save).save).save, now)
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(min, Math.min(max, Math.floor(value)))
}

let readProblem: string | null = null
export function saveReadProblem() { return readProblem }
// 仅在用户主动确认重置时解除写保护；普通读取异常绝不能覆盖原档。
export function clearSaveReadProblem() { readProblem = null }


function asSaveStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  const seen = new Set<string>()
  for (const item of value) {
    if (typeof item !== 'string' || !item || seen.has(item)) continue
    seen.add(item)
    out.push(item)
  }
  return out
}

function migrateDuelSim(raw: SaveData['duelSim']): SaveData['duelSim'] {
  if (!raw || typeof raw !== 'object') return raw
  const pairs = Array.isArray(raw.usedNamePairs) ? raw.usedNamePairs.flatMap((row) => {
    if (!row || typeof row.school !== 'string' || typeof row.master !== 'string') return []
    if (!row.school || !row.master) return []
    return [{ school: row.school, master: row.master }]
  }) : []
  return {
    ...raw,
    usedSchoolNames: asSaveStrings(raw.usedSchoolNames),
    usedMasterNames: asSaveStrings(raw.usedMasterNames),
    usedNamePairs: pairs,
    dayNameDate: typeof raw.dayNameDate === 'string' ? raw.dayNameDate : raw.orderDate,
    dayPrefixes: asSaveStrings(raw.dayPrefixes),
    daySchools: asSaveStrings(raw.daySchools),
    dayMasters: asSaveStrings(raw.dayMasters),
  }
}

export function loadSave(now = Date.now()): SaveData {
  readProblem = null
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return freshSave(now)
    const parsed = JSON.parse(raw) as SaveData
    if (!parsed || parsed.v !== 1) {
      readProblem = '存档版本暂不支持，原存档未被覆盖。当前仅为临时界面，操作不会保存，请先保留原档排查。'
      return freshSave(now)
    }
    return normalize(parsed, now)
  } catch {
    readProblem = '存档读取失败，原存档未被覆盖。当前仅为临时界面，操作不会保存，请先保留原档排查。'
    return freshSave(now)
  }
}

export function persistSave(save: SaveData) {
  if (readProblem) return
  localStorage.setItem(SAVE_KEY, JSON.stringify(save))
}

export function idlePending(save: SaveData, now = Date.now()) {
  const elapsed = Math.min(IDLE_CAP_MS, Math.max(0, now - save.lastCollectAt))
  const hours = elapsed / (60 * 60 * 1000)
  return {
    elapsed,
    capped: now - save.lastCollectAt >= IDLE_CAP_MS,
    cultivation: Math.floor(hours * CULT_PER_HOUR),
    stones: Math.floor(hours * STONE_PER_HOUR),
  }
}

export function collectIdle(save: SaveData, now = Date.now()) {
  const gained = idlePending(save, now)
  if (gained.cultivation <= 0 && gained.stones <= 0) return { save, gained }
  return {
    gained,
    save: {
      ...save,
      cultivation: save.cultivation + gained.cultivation,
      stones: save.stones + gained.stones,
      lastCollectAt: now,
    },
  }
}

export function claimGift(save: SaveData) {
  if (save.giftClaimed) return save
  return {
    ...save,
    giftClaimed: true,
    stones: save.stones + GIFT.stones,
    cultivation: save.cultivation + GIFT.cultivation,
    scrolls: save.scrolls + GIFT.scrolls,
    pills: save.pills + GIFT.pills,
  }
}

export function syncGuide(save: SaveData, now = Date.now()): SaveData {
  if (save.guideStep === 'claim') {
    const idle = idlePending(save, now)
    if (save.giftClaimed && idle.cultivation <= 0 && idle.stones <= 0) {
      return { ...save, guideStep: 'disciple' }
    }
  }
  if (save.guideStep === 'trial' && save.cleared[FIRST_STAGE_ID]) {
    return { ...save, guideStep: 'beast' }
  }
  return save
}

export function affordReason(save: SaveData, cost: Cost | null): string | null {
  if (!cost) return '已至顶点'
  if (save.stones < cost.stones) return '灵石不足'
  if (save.cultivation < cost.cultivation) return '修为不足'
  if (save.scrolls < cost.scrolls) return '功法残卷不足'
  if (save.pills < cost.pills) return '灵兽丹不足'
  return null
}

function pay(save: SaveData, cost: Cost): SaveData {
  return {
    ...save,
    stones: save.stones - cost.stones,
    cultivation: save.cultivation - cost.cultivation,
    scrolls: save.scrolls - cost.scrolls,
    pills: save.pills - cost.pills,
  }
}

export function statsOf(save: SaveData, id: string): Stats {
  const template = templateOf(id)
  if (template.kind === 'disciple') return discipleStats(template, save.disciples[id] as DiscipleProgress, save.inventory)
  return beastStats(template, save.beasts[id] ?? { stage: '幼兽', level: 1, star: 1 })
}

export function unitPower(save: SaveData, id: string) {
  return powerOf(statsOf(save, id))
}

export function teamPower(save: SaveData) {
  const field = save.field.reduce((sum, id) => sum + (id ? unitPower(save, id) : 0), 0)
  const bench = save.bench.reduce((sum, id) => sum + (id ? Math.round(unitPower(save, id) * 0.45) : 0), 0)
  return field + bench
}

const LAYER_CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']

export function advanceBlocked(save: SaveData, id: string): string | null {
  const disciple = save.disciples[id]
  if (disciple) {
    if (disciple.layer < 9) return null
    if (disciple.realm === '金丹') return null
    if (REALMS.indexOf(nextRealm(disciple.realm)) > REALMS.indexOf(save.master.realm)) {
      return '掌门修为未及，弟子不可越境'
    }
    return null
  }
  const beast = save.beasts[id]
  if (!beast) return '找不到此人'
  if (beast.level < 9) return null
  if (beast.stage === '瑞兽') return null
  if (BEAST_STAGES.indexOf(nextStage(beast.stage)) > REALMS.indexOf(save.master.realm)) {
    return '掌门修为未及，灵宠不可越境'
  }
  return null
}

export function discipleUpgradeCost(save: SaveData, id: string): Cost | null {
  const progress = save.disciples[id]
  if (!progress) return null
  const cost = discipleCost(progress)
  if (!cost) return null
  if (progress.layer < 9 && save.tutelage[id]) return withTutelage(cost)
  return cost
}

export function upgradeDisciple(save: SaveData, id: string) {
  const progress = save.disciples[id]
  if (!progress) return { save, error: '找不到这位弟子' }
  const blocked = advanceBlocked(save, id)
  if (blocked) return { save, error: blocked }
  const rawCost = discipleCost(progress)
  const upgrading = Boolean(progress.layer < 9)
  const cost = discipleUpgradeCost(save, id)
  const error = affordReason(save, cost)
  if (error || !cost || !rawCost) return { save, error: error ?? '已至顶点' }
  const next = { ...progress }
  let note = ''
  if (upgrading) {
    next.layer += 1
    note = `${templateOf(id).name}升至${next.realm}·${LAYER_CN[next.layer]}层`
  } else {
    next.realm = nextRealm(progress.realm)
    next.layer = 1
    note = `${templateOf(id).name}突破至${next.realm}·一层`
  }
  const tutelage = { ...save.tutelage }
  if (upgrading && tutelage[id]) delete tutelage[id]
  return { save: { ...pay(save, cost), disciples: { ...save.disciples, [id]: next }, tutelage }, note }
}

export function upgradeBeast(save: SaveData, id: string) {
  const progress = save.beasts[id]
  if (!progress) return { save, error: '找不到这只灵宠' }
  const blocked = advanceBlocked(save, id)
  if (blocked) return { save, error: blocked }
  const cost = beastCost(progress)
  const error = affordReason(save, cost)
  if (error || !cost) return { save, error: error ?? '已至顶点' }
  const next = { ...progress }
  let note = ''
  if (progress.level < 9) {
    next.level += 1
    note = `${templateOf(id).name}升至${next.stage}·${['', '一', '二', '三', '四', '五', '六', '七', '八', '九'][next.level]}层`
  } else {
    next.stage = nextStage(progress.stage)
    next.level = 1
    note = `${templateOf(id).name}进阶为${next.stage}·一层`
  }
  return { save: { ...pay(save, cost), beasts: { ...save.beasts, [id]: next } }, note }
}

export { enhanceItem, equipItem, unequipItem }

export function updateBond(save: SaveData, beastId: string, discipleId: string | null) {
  if (!discipleId) {
    return { save: { ...save, bonds: save.bonds.filter((bond) => bond.beastId !== beastId && bond.discipleId !== beastId) } }
  }
  if (!save.beasts[beastId] || !save.disciples[discipleId]) return { save, error: '只能为已拥有的灵宠与已入门弟子缔结灵契' }
  let bonds: BondLink[] = save.bonds.filter(
    (bond) => bond.beastId !== beastId && bond.discipleId !== beastId && bond.discipleId !== discipleId && bond.beastId !== discipleId,
  )
  bonds = [...bonds, { beastId, discipleId }]
  const cap = REALMS.indexOf(save.master.realm) + 1
  if (bonds.length > cap) {
    return { save, error: `掌门修为仍为${save.master.realm}，最多可缔结 ${cap} 对灵契。可先解除已有灵契。` }
  }
  return { save: { ...save, bonds } }
}

export function placeUnit(save: SaveData, area: 'field' | 'bench', index: number, id: string | null) {
  if (id && !isOwned(save, id)) {
    return { save, error: '尚未得到此人' }
  }
  if (id && isDispatched(save, id)) {
    return { save, error: `${templateOf(id).name}正在派遣中，不能入阵` }
  }
  const field = padLine([...save.field], 6)
  const bench = padLine([...save.bench], 3)
  if (id) {
    for (let i = 0; i < field.length; i += 1) if (field[i] === id) field[i] = null
    for (let i = 0; i < bench.length; i += 1) if (bench[i] === id) bench[i] = null
  }
  const cap = formationCap(save)
  if (area === 'field') {
    if (index < 0 || index >= FORMATION_FIELD_SIZE) return { save, error: '没有这个站位' }
    field[index] = id
  } else {
    if (index < 0 || index >= FORMATION_BENCH_SIZE) return { save, error: '没有这个站位' }
    bench[index] = id
  }
  const stage = currentTrialStage(save)
  const over = overFormationCap(field, bench, cap)
  if (over === 'field') return { save, error: `本关「${stage.name}」最多上场 ${cap.field} 人` }
  if (over === 'bench') {
    return { save, error: cap.bench === 0 ? `本关「${stage.name}」不设替补` : `本关「${stage.name}」最多 ${cap.bench} 名替补` }
  }
  return { save: { ...save, field, bench } }
}

export function swapFormationSlots(save: SaveData, from: { area: 'field' | 'bench'; index: number }, to: { area: 'field' | 'bench'; index: number }) {
  if (from.area === to.area && from.index === to.index) return { save }
  const field = padLine([...save.field], 6)
  const bench = padLine([...save.bench], 3)
  const line = (p: { area: 'field' | 'bench' }) => (p.area === 'field' ? field : bench)
  const a = line(from)[from.index] ?? null
  const b = line(to)[to.index] ?? null
  line(from)[from.index] = b
  line(to)[to.index] = a
  const cap = formationCap(save)
  const stage = currentTrialStage(save)
  const over = overFormationCap(field, bench, cap)
  if (over === 'field') return { save, error: `本关「${stage.name}」最多上场 ${cap.field} 人` }
  if (over === 'bench') {
    return { save, error: cap.bench === 0 ? `本关「${stage.name}」不设替补` : `本关「${stage.name}」最多 ${cap.bench} 名替补` }
  }
  return { save: { ...save, field, bench } }
}

export function recommendFormation(save: SaveData) {
  const lines = recommendLines(save)
  return { ...save, field: lines.field, bench: lines.bench }
}

export function setTactic(save: SaveData, id: string, tactic: Tactic) {
  return { ...save, tactics: { ...save.tactics, [id]: tactic } }
}

export function formationProblem(save: SaveData, mode?: 'stage' | 'arena', id?: string) {
  const fieldIds = save.field.filter((unitId): unitId is string => Boolean(unitId))
  const benchIds = save.bench.filter((unitId): unitId is string => Boolean(unitId))
  const ids = [...fieldIds, ...benchIds]
  if (new Set(ids).size !== ids.length) return '同一人不能占两个位置'
  if (mode === 'arena') {
    if (save.field.some((unitId) => !unitId) || save.field.length < 6) return '上场需布满六人'
    if (save.bench.some((unitId) => !unitId) || save.bench.length < 3) return '替补需布满三人'
    return null
  }
  if (mode === 'stage') {
    const stage = id ? stageOf(id) : currentTrialStage(save)
    const cap = trialBattleCap(save, stage)
    if (fieldIds.length < 1) return '至少派出一人上场，才能出战'
    if (fieldIds.length > cap.field) return `本关「${stage.name}」最多上场 ${cap.field} 人，请先撤下多余的人`
    if (benchIds.length > cap.bench) {
      return cap.bench === 0
        ? `本关「${stage.name}」不设替补，请先撤下替补`
        : `本关「${stage.name}」最多 ${cap.bench} 名替补，请先撤下多余的人`
    }
    for (const unitId of ids) {
      if (!isOwned(save, unitId)) return '阵中有人尚未入门或尚未得到，请重新布阵'
      if (isDispatched(save, unitId)) return `${templateOf(unitId).name}正在派遣中，请先召回或更换阵容`
    }
    return null
  }
  return null
}

export function spendToken(save: SaveData, now = Date.now()) {
  const current = refreshDaily(save, now)
  if (current.tokens <= 0) return null
  return { ...current, tokens: current.tokens - 1 }
}

export function spendTrialToken(save: SaveData, now = Date.now()) {
  const current = refreshDaily(save, now)
  if (current.trialTokens <= 0) return null
  return { ...current, trialTokens: current.trialTokens - 1 }
}

function inventoryHasDef(save: SaveData, defId: string) {
  return save.inventory.some((item) => item.defId === defId)
}

/** 第 1/2 关首次通关必给装备；旧存档按已通关补发一次，靠 granted 旗标防重发。 */
export function ensureStarterGear(save: SaveData): { save: SaveData; granted: ItemInstance[] } {
  let next = save
  const granted: ItemInstance[] = []
  if (next.cleared[FIRST_STAGE_ID] && !next.starterSwordGranted) {
    if (!inventoryHasDef(next, STARTER_SWORD_ID)) {
      const item = instantiateItem(itemDefOf(STARTER_SWORD_ID))
      next = { ...next, inventory: addItems(next.inventory, [item]) }
      granted.push(item)
    }
    next = { ...next, starterSwordGranted: true }
  }
  if (next.cleared[SECOND_STAGE_ID] && !next.starterArmorGranted) {
    if (!inventoryHasDef(next, STARTER_ARMOR_ID)) {
      const item = instantiateItem(itemDefOf(STARTER_ARMOR_ID))
      next = { ...next, inventory: addItems(next.inventory, [item]) }
      granted.push(item)
    }
    next = { ...next, starterArmorGranted: true }
  }
  return { save: next, granted }
}


export function grantDisciple(save: SaveData, id: string): SaveData {
  if (save.disciples[id]) return save
  const template = templateOf(id)
  if (template.kind !== 'disciple') return save
  return {
    ...save,
    disciples: {
      ...save.disciples,
      [id]: { realm: '炼气', layer: 1, weaponId: null, armorId: null, charmId: null, fabaoId: null },
    },
    tactics: { ...save.tactics, [id]: save.tactics[id] ?? defaultTactic(id) },
    arts: { ...save.arts, [id]: save.arts[id] ?? 1 },
  }
}

export function grantStoryDisciples(save: SaveData): { save: SaveData; granted: string[] } {
  const granted: string[] = []
  let next = save
  for (const id of STARTER_DISCIPLES) {
    if (next.disciples[id]) continue
    next = grantDisciple(next, id)
    granted.push(id)
  }
  for (const [stageId, ids] of Object.entries(DISCIPLE_UNLOCKS)) {
    if (!next.cleared[stageId]) continue
    for (const id of ids) {
      if (next.disciples[id]) continue
      next = grantDisciple(next, id)
      granted.push(id)
    }
  }
  return { save: next, granted }
}

export interface SettleResult {
  save: SaveData
  reward: Reward | null
  first: boolean
  drops: ItemInstance[]
  granted?: string[]
}

export function settleBattle(save: SaveData, mode: 'stage' | 'arena', id: string, win: boolean, nonce: number): SettleResult {
  const sameFight = nonce !== 0 && save.settledNonce === nonce
  // 同一场不要重复发奖；但 nonce 撞车时绝不能挡住「打赢却还没记已通」的关卡。
  if (sameFight && !(win && mode === 'stage' && !save.cleared[id])) {
    return { save, reward: null, first: false, drops: [] }
  }
  if (!win) return { save: { ...save, settledNonce: nonce }, reward: null, first: false, drops: [] }
  if (mode === 'stage') {
    const stage = stageOf(id)
    const first = !save.cleared[id]
    let reward = first ? { ...stage.reward } : { ...stage.repeat }
    if (first) reward = withIncenseReward(reward, firstClearIncense(id))
    const drops = rollDrops(first ? stage.drops : stage.repeatDrops, nonce || 1)
    let next = {
      ...addReward(save, reward),
      inventory: addItems(save.inventory, drops),
      cleared: { ...save.cleared, [id]: true },
      settledNonce: nonce,
    }
    const story = first ? grantStoryDisciples(next) : { save: next, granted: [] as string[] }
    next = story.save
    if (first) next = grantStarterBeast(next).save
    const starter = ensureStarterGear(next)
    next = starter.save
    const allDrops = starter.granted.length ? [...drops, ...starter.granted] : drops
    return {
      first,
      reward,
      drops: allDrops,
      granted: story.granted,
      save: first && id === FIRST_STAGE_ID ? syncGuide(next) : next,
    }
  }
  const sim = save.duelSim?.reveal
  const useSim = Boolean(sim && (id === 'sim' || id === sim.id))
  const reward = useSim ? sim!.reward : arenaOf(id).reward
  return {
    first: false,
    reward,
    drops: [],
    save: {
      ...addReward(save, reward),
      points: save.points + reward.points,
      arenaWins: useSim ? save.arenaWins : { ...save.arenaWins, [id]: (save.arenaWins[id] ?? 0) + 1 },
      settledNonce: nonce,
    },
  }
}

function addReward(save: SaveData, reward: Reward): SaveData {
  const next = {
    ...save,
    stones: save.stones + reward.stones,
    cultivation: save.cultivation + reward.cultivation,
    scrolls: save.scrolls + reward.scrolls,
    pills: save.pills + reward.pills,
  }
  if (!reward.incense) return next
  return addIncense(next, reward.incense).save
}

export function describePrize(save: SaveData, mode: 'stage' | 'arena', id: string, win: boolean, nonce = 0) {
  if (!win) return { reward: null as Reward | null, first: false, drops: [] as ItemInstance[] }
  if (mode === 'stage') {
    const stage = stageOf(id)
    const first = !save.cleared[id]
    const drops = rollDrops(first ? stage.drops : stage.repeatDrops, nonce || 1)
    let reward = first ? { ...stage.reward } : { ...stage.repeat }
    if (first) reward = withIncenseReward(reward, firstClearIncense(id))
    const starter = ensureStarterGear({ ...save, cleared: { ...save.cleared, [id]: true } })
    return { reward, first, drops: starter.granted.length ? [...drops, ...starter.granted] : drops }
  }
  const sim = save.duelSim?.reveal
  if (sim && (id === 'sim' || id === sim.id)) return { reward: sim.reward, first: false, drops: [] as ItemInstance[] }
  return { reward: arenaOf(id).reward, first: false, drops: [] as ItemInstance[] }
}

const OLD_ANCHORS = ['zhuhai', 'yaogu', 'yexi', 'jindan']

export function migrateCleared(cleared: Record<string, boolean> | undefined): Record<string, boolean> {
  const raw = { ...(cleared ?? {}) }
  const fillers = STAGES.map((stage) => stage.id).filter((id) => id !== 'shanmen' && !OLD_ANCHORS.includes(id))
  if (fillers.some((id) => raw[id])) return raw
  if (!OLD_ANCHORS.some((id) => raw[id])) return raw
  let grantUntil = 1
  if (raw.zhuhai) grantUntil = 5
  if (raw.yaogu || raw.yexi || raw.jindan) grantUntil = 11
  const next: Record<string, boolean> = {}
  for (let i = 0; i < grantUntil; i += 1) {
    const id = STAGES[i]?.id
    if (id) next[id] = true
  }
  return next
}


export function stageUnlocked(save: Pick<SaveData, 'cleared'>, id: string) {
  const index = STAGES.findIndex((stage) => stage.id === id)
  if (index <= 0) return index === 0
  return Boolean(save.cleared[STAGES[index - 1]?.id ?? ''])
}

export function nextStageId(id: string) {
  const index = STAGES.findIndex((stage) => stage.id === id)
  if (index < 0) return null
  return STAGES[index + 1]?.id ?? null
}

export function clearedStageCount(save: Pick<SaveData, 'cleared'>) {
  return STAGES.filter((stage) => save.cleared[stage.id]).length
}

export function allStagesCleared(save: Pick<SaveData, 'cleared'>) {
  return STAGES.length > 0 && STAGES.every((stage) => Boolean(save.cleared[stage.id]))
}

export function partnerOf(save: SaveData, id: string) {
  const bond = save.bonds.find((item) => item.beastId === id || item.discipleId === id)
  if (!bond) return null
  return bond.beastId === id ? bond.discipleId : bond.beastId
}

export const TEACH_LIMIT = 3

export function upgradeMaster(save: SaveData) {
  const locked = lateLock(save)
  if (locked) return { save, error: locked }
  const progress = save.master
  const cost = masterCost(progress)
  const error = affordReason(save, cost)
  if (error || !cost) return { save, error: error ?? '已至顶点' }
  const next = { ...progress }
  let note = ''
  if (progress.layer < 9) {
    next.layer += 1
    note = `掌门升至${next.realm}·${LAYER_CN[next.layer]}层`
  } else {
    next.realm = nextRealm(progress.realm)
    next.layer = 1
    note = `掌门突破至${next.realm}·一层`
  }
  return { save: { ...pay(save, cost), master: next }, note }
}

export function teachDisciple(save: SaveData, id: string, now: number) {
  const locked = lateLock(save)
  if (locked) return { save, error: locked }
  const current = refreshDaily(save, now)
  if (current.teachCount >= TEACH_LIMIT) return { save: current, error: '今日传功次数已用尽' }
  if (!current.disciples[id]) return { save: current, error: '找不到这位弟子' }
  if (isDispatched(current, id)) return { save: current, error: `${templateOf(id).name}正在派遣中，不能传功` }
  const costStones = teachStoneCost(current.master)
  if (current.stones < costStones) return { save: current, error: '灵石不足' }
  const gained = teachGain(current.master)
  return {
    save: {
      ...current,
      stones: current.stones - costStones,
      cultivation: current.cultivation + gained,
      teachCount: current.teachCount + 1,
      tutelage: { ...current.tutelage, [id]: true },
    },
    note: `传功予${templateOf(id).name}，宗门得修为 ${gained}。下次升级消耗减半。`,
    gained,
  }
}

export function upgradeArt(save: SaveData, id: string) {
  const locked = lateLock(save)
  if (locked) return { save, error: locked }
  if (!save.disciples[id] && !save.beasts[id]) return { save, error: '找不到此人' }
  const level = save.arts[id] ?? 1
  const cost = artCost(level)
  const error = affordReason(save, cost)
  if (error || !cost) return { save, error: error ?? '功法已至圆满' }
  const next = level + 1
  return {
    save: { ...pay(save, cost), arts: { ...save.arts, [id]: next } },
    note: `${templateOf(id).name}的功法升至 ${next} 级`,
  }
}
