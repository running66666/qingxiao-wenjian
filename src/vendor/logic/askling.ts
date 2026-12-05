import { BEASTS, OFFICIAL_BEASTS, STARTER_BEAST_ID, STAGES, templateOf } from '../data.ts'
import type { BeastProgress, ItemQuality, Reward, SaveData, UnitTemplate } from '../types.ts'
import { FIRST_STAGE_ID } from './guide.ts'
import { todayKey } from './time.ts'

export const INCENSE_DAILY = 3
export const INCENSE_CAP = 10
export const INCENSE_BUY_COST = 100
export const INCENSE_BUY_DAILY = 3
export const ASK_SINGLE_COST = 1
export const ASK_TEN_COST = 10
export const PITY_ZHEN = 30
export const STAR_BONUS = 0.06
export const STAR_MARK = 5
export const STAR_PERFECT = 5
export const STAR_MAX = 10
export const STAR_MARK_MUL = 1.3
export const UNLOCK_STAGE_ID = 'yunyan'
export const INCENSE_CLEAR_STAGES = new Set(
  [5, 10, 15, 20, 25, 30].map((n) => STAGES[n - 1]?.id).filter(Boolean),
)
export const STAR_COST: Record<number, number> = {
  2: 20,
  3: 40,
  4: 80,
  5: 160,
  6: 320,
  7: 480,
  8: 640,
  9: 800,
  10: 960,
}
export const ESSENCE_GAIN: Record<ItemQuality, number> = {
  凡: 0,
  灵: 10,
  宝: 20,
  珍: 40,
}
export const RAW_QUALITY_WEIGHT: Record<ItemQuality, number> = {
  凡: 0,
  灵: 70,
  宝: 25,
  珍: 5,
}

export function stepAskRand(seed: number): { value: number; seed: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) | 0
  return { value: (next >>> 0) / 4294967296, seed: next }
}

export type EssenceBag = { 灵: number; 宝: number; 珍: number }

export interface AskResult {
  id: string
  name: string
  quality: ItemQuality
  kind: 'new' | 'essence'
  essence: number
}

export function emptyEssences(): EssenceBag {
  return { 灵: 0, 宝: 0, 珍: 0 }
}

export function askUnlocked(save: SaveData): boolean {
  return Boolean(save.cleared[FIRST_STAGE_ID] || save.cleared[UNLOCK_STAGE_ID])
}

export function ownedStar(save: SaveData, id: string): number {
  if (id === STARTER_BEAST_ID) return 1
  return clampStar(save.beasts[id]?.star ?? 1)
}

export function clampStar(star: number): number {
  if (!Number.isFinite(star)) return 1
  return Math.max(1, Math.min(STAR_MAX, Math.round(star)))
}

export function goldStarCount(star: number): number {
  const n = clampStar(star)
  if (n <= STAR_PERFECT) return n
  return STAR_PERFECT - (n - STAR_PERFECT)
}

export function blueStarCount(star: number): number {
  return Math.max(0, clampStar(star) - STAR_PERFECT)
}

export function starMultiplier(star: number): number {
  return 1 + (clampStar(star) - 1) * STAR_BONUS
}

export function starLabel(star: number): string {
  return ['一星', '二星', '三星', '四星', '五星', '蓝一星', '蓝二星', '蓝三星', '蓝四星', '蓝五星'][clampStar(star) - 1] ?? '一星'
}

export function essenceOf(save: SaveData, quality: ItemQuality): number {
  if (quality === '凡') return 0
  return save.essences[quality] ?? 0
}

export function beastQuality(template: UnitTemplate): ItemQuality {
  return template.quality ?? '凡'
}

export function officialQuality(id: string): ItemQuality | null {
  const quality = beastQuality(templateOf(id))
  if (templateOf(id).kind !== 'beast' || quality === '凡') return null
  return quality
}

/** 问灵一旦开放即为全部官方针灵、宝、珍；凡品不进池。不再按清潭/雷坡逐步开放品质。 */
export function poolQualities(save: SaveData): ItemQuality[] {
  if (!askUnlocked(save)) return []
  return ['灵', '宝', '珍']
}

export function poolBeasts(save: SaveData): UnitTemplate[] {
  const allowed = new Set(poolQualities(save))
  return OFFICIAL_BEASTS.filter((beast) => allowed.has(beastQuality(beast)))
}

export function qualityWeights(qualities: ItemQuality[]): Record<ItemQuality, number> {
  const allowed = new Set(qualities)
  const raw = {
    凡: 0,
    灵: allowed.has('灵') ? RAW_QUALITY_WEIGHT.灵 : 0,
    宝: allowed.has('宝') ? RAW_QUALITY_WEIGHT.宝 : 0,
    珍: allowed.has('珍') ? RAW_QUALITY_WEIGHT.珍 : 0,
  }
  const sum = raw.灵 + raw.宝 + raw.珍
  if (sum <= 0) return { 凡: 0, 灵: 0, 宝: 0, 珍: 0 }
  return { 凡: 0, 灵: raw.灵 / sum, 宝: raw.宝 / sum, 珍: raw.珍 / sum }
}

export function highestPoolQuality(qualities: ItemQuality[]): ItemQuality | null {
  if (qualities.includes('珍')) return '珍'
  if (qualities.includes('宝')) return '宝'
  if (qualities.includes('灵')) return '灵'
  return null
}

export function poolHint(save: SaveData): string {
  if (!askUnlocked(save)) return '通过第一章「山门试剑」后，山门问灵才会开放。'
  const n = poolBeasts(save).length
  const count = n === 20 ? '二十' : String(n)
  return `当前问灵池已开放${count}只灵宠。问灵概率为灵品七成、宝品二成五、珍品半成。`
}

export function addIncense(save: SaveData, amount: number): { save: SaveData; gained: number } {
  if (amount <= 0) return { save, gained: 0 }
  const room = Math.max(0, INCENSE_CAP - save.incense)
  const gained = Math.min(room, amount)
  if (gained <= 0) return { save, gained: 0 }
  return { save: { ...save, incense: save.incense + gained }, gained }
}

export function firstClearIncense(stageId: string): number {
  return INCENSE_CLEAR_STAGES.has(stageId) ? 2 : 0
}

export function canClaimIncense(save: SaveData, today = todayKey()): { ok: boolean; reason?: string } {
  if (!askUnlocked(save)) return { ok: false, reason: '山门问灵尚未开放。' }
  if (save.incenseClaimDate === today) return { ok: false, reason: '今日问灵香已经领过。' }
  if (save.incense >= INCENSE_CAP) return { ok: false, reason: '问灵香已积满十炷，先用掉一些再领。' }
  return { ok: true }
}

export function claimDailyIncense(save: SaveData, today = todayKey()): { save: SaveData; note?: string; error?: string } {
  const gate = canClaimIncense(save, today)
  if (!gate.ok) return { save, error: gate.reason }
  const { save: next, gained } = addIncense(save, INCENSE_DAILY)
  return {
    save: { ...next, incenseClaimDate: today },
    note: gained < INCENSE_DAILY ? `领到问灵香 ${gained} 炷，已积至上限。` : `领到问灵香 ${gained} 炷。`,
  }
}

export function canBuyIncense(save: SaveData, today = todayKey()): { ok: boolean; reason?: string } {
  if (!askUnlocked(save)) return { ok: false, reason: '山门问灵尚未开放。' }
  const bought = save.incenseBuyDate === today ? save.incenseBought : 0
  if (bought >= INCENSE_BUY_DAILY) return { ok: false, reason: '今日已买满三炷问灵香。' }
  if (save.incense >= INCENSE_CAP) return { ok: false, reason: '问灵香已积满十炷，先用掉一些再买。' }
  if (save.stones < INCENSE_BUY_COST) return { ok: false, reason: '灵石不足，每炷需 100 灵石。' }
  return { ok: true }
}

export function buyIncense(save: SaveData, today = todayKey()): { save: SaveData; note?: string; error?: string } {
  const gate = canBuyIncense(save, today)
  if (!gate.ok) return { save, error: gate.reason }
  const bought = save.incenseBuyDate === today ? save.incenseBought : 0
  const { save: next, gained } = addIncense(
    { ...save, stones: save.stones - INCENSE_BUY_COST },
    1,
  )
  return {
    save: {
      ...next,
      incenseBuyDate: today,
      incenseBought: bought + 1,
    },
    note: gained > 0 ? '买到问灵香 1 炷。' : '问灵香已满，灵石已扣，却未能再积。',
  }
}

export function grantStarterBeast(save: SaveData): { save: SaveData; granted: boolean } {
  if (!askUnlocked(save)) return { save, granted: false }
  if (save.beasts[STARTER_BEAST_ID]) return { save, granted: false }
  return { save: grantOwnedBeast(save, STARTER_BEAST_ID, 1), granted: true }
}

export function grantOwnedBeast(save: SaveData, id: string, star = 1): SaveData {
  const template = templateOf(id)
  if (template.kind !== 'beast') return save
  const progress: BeastProgress = {
    stage: '幼兽',
    level: 1,
    star: id === STARTER_BEAST_ID ? 1 : clampStar(star),
  }
  return {
    ...save,
    beasts: { ...save.beasts, [id]: progress },
    tactics: { ...save.tactics, [id]: { priority: [...template.priority], strategy: template.strategy, sub: template.sub } },
    arts: { ...save.arts, [id]: save.arts[id] ?? 1 },
  }
}

function pickOfQuality(quality: ItemQuality, rng: () => number): UnitTemplate {
  const pool = OFFICIAL_BEASTS.filter((beast) => beastQuality(beast) === quality)
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length))
  return pool[index]
}

function rollQuality(weights: Record<ItemQuality, number>, rng: () => number): ItemQuality {
  const roll = rng()
  let acc = 0
  for (const quality of ['灵', '宝', '珍'] as ItemQuality[]) {
    acc += weights[quality]
    if (roll < acc) return quality
  }
  if (weights.宝 > 0) return '宝'
  return '灵'
}

export function applyAskResult(save: SaveData, template: UnitTemplate): { save: SaveData; result: AskResult } {
  const quality = beastQuality(template)
  const essence = ESSENCE_GAIN[quality]
  if (save.beasts[template.id]) {
    const essences = { ...save.essences }
    if (quality === '灵' || quality === '宝' || quality === '珍') essences[quality] += essence
    return {
      save: { ...save, essences },
      result: { id: template.id, name: template.name, quality, kind: 'essence', essence },
    }
  }
  return {
    save: grantOwnedBeast(save, template.id, 1),
    result: { id: template.id, name: template.name, quality, kind: 'new', essence: 0 },
  }
}

interface DrawState {
  save: SaveData
  askCount: number
  seed: number
}

function consumePityDraw(
  state: DrawState,
  qualities: ItemQuality[],
  forced: ItemQuality | null,
  rng: () => number,
): ItemQuality {
  state.askCount += 1
  const weights = qualityWeights(qualities)
  let quality = forced
  if (!quality) {
    if (qualities.includes('珍') && state.askCount >= PITY_ZHEN) quality = '珍'
    else quality = rollQuality(weights, rng)
  }
  if (quality === '珍') state.askCount = 0
  return quality
}

function drawMany(
  save: SaveData,
  times: number,
  rng?: () => number,
): { save: SaveData; results: AskResult[] } {
  const qualities = poolQualities(save)
  if (qualities.length === 0 || times <= 0) return { save, results: [] }
  const state: DrawState = { save, askCount: save.askCount, seed: save.askSeed }
  const roll = rng ?? (() => {
    const next = stepAskRand(state.seed)
    state.seed = next.seed
    return next.value
  })
  const drawn: ItemQuality[] = []
  for (let i = 0; i < times; i += 1) {
    const quality = consumePityDraw(state, qualities, null, roll)
    drawn.push(quality)
  }
  let next = state.save
  const results: AskResult[] = []
  for (const quality of drawn) {
    const template = pickOfQuality(quality, roll)
    const applied = applyAskResult(next, template)
    next = applied.save
    results.push(applied.result)
  }
  return {
    save: { ...next, askCount: state.askCount, askSeed: rng ? next.askSeed : state.seed },
    results,
  }
}

export function performAsk(
  save: SaveData,
  times: 1 | 10,
  rng?: () => number,
): { save: SaveData; results: AskResult[]; note?: string; error?: string } {
  if (!askUnlocked(save)) return { save, results: [], error: '山门问灵尚未开放。' }
  if (poolQualities(save).length === 0) return { save, results: [], error: '问灵池尚未开放。' }
  const cost = times === 10 ? ASK_TEN_COST : ASK_SINGLE_COST
  if (times === 10 && save.incense < ASK_TEN_COST) {
    return { save, results: [], error: `十问需问灵香 ${ASK_TEN_COST} 炷，眼下只有 ${save.incense} 炷。` }
  }
  if (save.incense < cost) return { save, results: [], error: '问灵香不足。' }
  const drawn = drawMany({ ...save, incense: save.incense - cost }, times, rng)
  const fresh = drawn.results.filter((row) => row.kind === 'new').length
  const essenceRows = drawn.results.filter((row) => row.kind === 'essence')
  const note = times === 1
    ? describeOne(drawn.results[0])
    : `十问完成：新得 ${fresh} 只，化为灵魄 ${essenceRows.length} 次。`
  return { save: drawn.save, results: drawn.results, note }
}

function describeOne(result: AskResult | undefined): string {
  if (!result) return '问灵未有结果。'
  if (result.kind === 'new') return `问灵得「${result.name}」（${result.quality}品，一星）。`
  return `再得「${result.name}」，化为${result.quality}魄 ${result.essence}。`
}

export function canUpgradeStar(save: SaveData, id: string): { ok: boolean; reason?: string; cost?: number; quality?: ItemQuality } {
  const template = templateOf(id)
  if (template.kind !== 'beast') return { ok: false, reason: '只有灵宠可以升星。' }
  if (id === STARTER_BEAST_ID || template.quality === '凡') {
    return { ok: false, reason: '青嶂犬不参与升星。' }
  }
  const progress = save.beasts[id]
  if (!progress) return { ok: false, reason: '尚未得到此灵宠。' }
  const star = clampStar(progress.star)
  if (star >= STAR_MAX) return { ok: false, reason: '已至五蓝星。' }
  const cost = STAR_COST[star + 1]
  const quality = beastQuality(template)
  if (quality === '凡') return { ok: false, reason: '青嶂犬不参与升星。' }
  if (essenceOf(save, quality) < cost) {
    return { ok: false, reason: `${quality}魄不足（需 ${cost} ${quality}魄）。`, cost, quality }
  }
  return { ok: true, cost, quality }
}

export function upgradeStar(save: SaveData, id: string): { save: SaveData; note?: string; error?: string } {
  const gate = canUpgradeStar(save, id)
  if (!gate.ok || !gate.cost || !gate.quality) return { save, error: gate.reason }
  const progress = save.beasts[id]
  const nextStar = clampStar(progress.star) + 1
  if (gate.quality === '凡') return { save, error: '青嶂犬不参与升星。' }
  const essences = { ...save.essences, [gate.quality]: save.essences[gate.quality] - gate.cost }
  const next: SaveData = {
    ...save,
    essences,
    beasts: { ...save.beasts, [id]: { ...progress, star: nextStar } },
  }
  const extra = nextStar === STAR_PERFECT ? '已解锁星纹与圆满。' : nextStar > STAR_PERFECT ? `已点亮${starLabel(nextStar)}。` : ''
  return { save: next, note: `${templateOf(id).name}升至${starLabel(nextStar)}。${extra}` }
}

export function markCoeff(star: number, value: number): number {
  return star >= STAR_MARK ? value * STAR_MARK_MUL : value
}

export function starMarkUnlocked(star: number): boolean {
  return clampStar(star) >= STAR_MARK
}

export function perfected(star: number): boolean {
  return clampStar(star) >= STAR_PERFECT
}

export function destinyDetail(template: UnitTemplate, star: number): { name: string; desc: string; locked?: string } | null {
  if (!template.destiny) return null
  const base = template.destiny
  const upgrades: Record<string, string> = {
    'pojun-xiao': '圆满后，破甲由 20% 升至 28%。',
    'chun-hui': '圆满后，治疗由最大气血 12% 升至 16%。',
    'chao-men': '圆满后，迟滞由 15% 升至 22%。',
    'liao-yuan': '圆满后，被扩散的目标再向其相邻传一次灼烧，仍每场一次、不循环爆炸。',
    'shanmen-buqing': '圆满后，护盾由防御 ×1.2 升至 ×1.6。',
  }
  const extra = upgrades[base.id]
  if (perfected(star)) {
    return { name: base.name, desc: `${base.desc}${extra ? ` ${extra}` : ''}` }
  }
  return {
    name: base.name,
    desc: base.desc,
    locked: extra ? `圆满（五星，未解锁）：${extra}` : '圆满（五星，未解锁）',
  }
}

export function starMarkDetail(template: UnitTemplate, star: number): { desc: string; locked?: string } | null {
  const passive = template.skills.find((skill) => skill.slot === 'passive')
  if (!passive) return null
  const notes: Record<string, string> = {
    'jinni-passive': '破甲由 16 升至约 21。',
    'deer-passive': '回复由最大气血 1.4% 升至约 1.8%。',
    'jiao-passive': '出手速度由 +12 升至约 +16，迟滞加深由 10 升至 13。',
    'luan-passive': '灼烧附着由 0.14 升至约 0.18。',
    'gui-passive': '护盾加深由 20% 升至 26%。',
    'diao-passive': '会心由 +15 升至约 20。',
    'xiong-passive': '拦截后为自己加上防御 ×0.3 的护盾。',
    'ao-passive': '护盾加深由 20% 升至 26%。',
    'fen-passive': '灼烧附着由 0.14 升至约 0.18。',
    'xiang-passive': '防御由 +18% 升至约 +23%。',
    'xi-passive': '破甲由 16 升至约 21。',
    'xie-passive': '灼烧附着由 0.14 升至约 0.18。',
    'mang-passive': '出手速度由 +12 升至约 +16，迟滞加深由 10 升至 13。',
    'yuan-passive': '会心由 +15 升至约 20。',
    'li-passive': '治疗加成由 15% 升至约 20%。',
    'shuang-passive': '出手速度由 +12 升至约 +16，迟滞加深由 10 升至 13。',
    'niu-passive': '护盾加深由 20% 升至 26%。',
    'ya-passive': '灼烧附着由 0.14 升至约 0.18。',
    'shishi-passive': '同列防御由 +12% 升至约 +16%。',
    'e-passive': '出手速度由 +12 升至约 +16，迟滞加深由 10 升至 13。',
    'quan-passive': '防御由 +10% 升至 +13%。青嶂犬不参与升星，此条不会解锁。',
  }
  const extra = notes[passive.id] ?? '被动的关键系数按 1.3 倍计算。'
  if (starMarkUnlocked(star)) return { desc: `星纹已解锁：${extra}` }
  return { desc: `星纹（五星，未解锁）：${extra}` }
}

export function perfectionDetail(template: UnitTemplate, star: number): { name: string; desc: string; locked?: string } | null {
  if (!template.perfection) return null
  if (perfected(star)) return { name: template.perfection.name, desc: template.perfection.desc }
  return {
    name: template.perfection.name,
    desc: template.perfection.desc,
    locked: `圆满（五星，未解锁）：${template.perfection.desc}`,
  }
}

export const EMPTY_REWARD: Reward = { stones: 0, cultivation: 0, scrolls: 0, pills: 0, points: 0 }

export function withIncenseReward(reward: Reward, incense: number): Reward {
  if (incense <= 0) return reward
  return { ...reward, incense: (reward.incense ?? 0) + incense }
}

export function beastsForAsk(): UnitTemplate[] {
  return BEASTS.filter((beast) => beast.id !== STARTER_BEAST_ID)
}
