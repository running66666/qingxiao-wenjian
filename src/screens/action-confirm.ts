import { asset } from '../assets'
import { click } from '../audio'
import { box, Engine, KAITI_FAMILY, type Rect } from '../engine'
import type { GameStore } from '../store'
import { canUpgradeStar, STAR_COST, starLabel } from '../vendor/logic/askling'
import { lateLock } from '../vendor/logic/guide'
import { isOwned } from '../vendor/logic/save'
import { artCost, beastCost, masterCost, nextRealm, nextStage } from '../vendor/logic/stats'
import { layerText } from '../vendor/logic/text'
import { STARTER_BEAST_ID, templateOf } from '../vendor/data'
import type { BeastProgress, Cost, ItemQuality, MasterProgress, SaveData } from '../vendor/types'

/** Frozen 弟子突破确认空板 / 空钮，运行时叠暗罩，不使用预览 05/06 叠层。 */
export const CONFIRM_DIM = `rgba(14, 10, 8, ${168 / 255})`
export const CONFIRM_SHELL_BOX: Rect = box(50, 331, 620, 618)
export const CONFIRM_CANCEL_BOX: Rect = box(128, 829, 216, 80)
export const CONFIRM_OK_BOX: Rect = box(376, 829, 216, 80)
const TITLE_WELL = { x0: 235, y0: 352, x1: 481, y1: 403 }
const PAPER_WELL = { x0: 108, y0: 431, x1: 612, y1: 801 }
const REALM_SIZE = 32
const REALM_TRACK = 2
const ARROW = '→'
const ARROW_GAP = 18
const GOLD_TOP = '#ECD384'
const GOLD_BOT = '#B07E38'
const GOLD_STROKE = '#3A220C'
const INK = '#1A1410'
const MUTED = '#8A6A22'

export type BeastConfirmKind = 'star' | 'upgrade' | 'advance' | 'arts'

/** Shared confirm typography + buttons; used by 灵宠 and 掌门升级/突破. */
export type ActionConfirmCopy = {
  title: string
  from: string
  to: string
  costLabel: string
  costValue: string
  okLabel: string
  /** True when the next step exists but resources are short. Confirm must not consume. */
  short: boolean
  reason?: string
}

export type BeastConfirmCopy = ActionConfirmCopy & { kind: BeastConfirmKind }

export const BEAST_CONFIRM_DIMMER_HIT = 'beast-confirm-dimmer'
export const BEAST_CONFIRM_SHELL_HIT = 'beast-confirm-shell'
export const BEAST_CONFIRM_CANCEL_HIT = 'beast-confirm-cancel'
export const BEAST_CONFIRM_OK_HIT = 'beast-confirm-ok'

export function costLine(cost: Pick<Cost, 'stones' | 'cultivation' | 'scrolls' | 'pills'>): string {
  const parts: string[] = []
  if (cost.stones) parts.push(`灵石×${cost.stones}`)
  if (cost.cultivation) parts.push(`修为×${cost.cultivation}`)
  if (cost.scrolls) parts.push(`功法残卷×${cost.scrolls}`)
  if (cost.pills) parts.push(`灵兽丹×${cost.pills}`)
  return parts.join(' · ')
}

export function essenceCostLine(quality: ItemQuality, amount: number) {
  return `${quality}魄×${amount}`
}

export function beastStageLine(progress: Pick<BeastProgress, 'stage' | 'level'>) {
  return `${progress.stage}·${layerText(progress.level)}`
}

export function nextBeastStageLine(progress: BeastProgress) {
  if (progress.level < 9) return `${progress.stage}·${layerText(progress.level + 1)}`
  return `${nextStage(progress.stage)}·${layerText(1)}`
}

/** Whether this灵宠 can have a star button (not 青嶂犬 / 凡品). */
export function beastCanShowStar(id: string) {
  if (id === STARTER_BEAST_ID) return false
  const unit = templateOf(id)
  return unit.kind === 'beast' && unit.quality !== '凡'
}

/** Hard block: no next star. Resource shortage is not a hard block. */
export function starHardBlocked(save: SaveData, id: string): string | null {
  const gate = canUpgradeStar(save, id)
  if (gate.ok || gate.cost) return null
  return gate.reason ?? '已至五蓝星。'
}

export function starConfirmCopy(save: SaveData, id: string, displayStar?: number): BeastConfirmCopy | { blocked: string } {
  if (!beastCanShowStar(id) || !isOwned(save, id)) {
    return { blocked: '青嶂犬不参与升星。' }
  }
  const progress = save.beasts[id]!
  const star = displayStar ?? progress.star ?? 1
  const quality = templateOf(id).quality ?? '凡'
  const cost = STAR_COST[star + 1]
  if (!cost || quality === '凡') return { blocked: '已至五蓝星。' }
  const have = quality === '凡' ? 0 : (save.essences[quality] ?? 0)
  const short = have < cost
  return {
    kind: 'star',
    title: '升星确认',
    from: starLabel(star),
    to: starLabel(star + 1),
    costLabel: '升星需要',
    costValue: essenceCostLine(quality, cost),
    okLabel: '升星',
    short,
    reason: short ? `${quality}魄不足（需 ${cost} ${quality}魄）。` : undefined,
  }
}

export function upgradeConfirmCopy(save: SaveData, id: string): BeastConfirmCopy | { blocked: string } {
  const progress = save.beasts[id]
  if (!progress) return { blocked: '找不到这只灵宠。' }
  const cost = beastCost(progress)
  if (!cost) return { blocked: '已至顶点' }
  const shortReason = affordParts(save, cost)
  const kind: BeastConfirmKind = cost.action === '进阶' ? 'advance' : 'upgrade'
  return {
    kind,
    title: `${cost.action}确认`,
    from: beastStageLine(progress),
    to: nextBeastStageLine(progress),
    costLabel: `${cost.action}需要`,
    costValue: costLine(cost),
    okLabel: cost.action,
    short: Boolean(shortReason),
    reason: shortReason ?? undefined,
  }
}

export function artsConfirmCopy(save: SaveData, id: string): BeastConfirmCopy | { blocked: string } {
  const level = save.arts[id] ?? 1
  const cost = artCost(level)
  if (!cost) return { blocked: '已至顶点' }
  const shortReason = affordParts(save, cost)
  return {
    kind: 'arts',
    title: '修习确认',
    from: `功法等级 ${level}`,
    to: `功法等级 ${level + 1}`,
    costLabel: '修习需要',
    costValue: costLine(cost),
    okLabel: '修习功法',
    short: Boolean(shortReason),
    reason: shortReason ?? undefined,
  }
}

function affordParts(save: SaveData, cost: Cost): string | null {
  if (save.stones < cost.stones) return '灵石不足'
  if (save.cultivation < cost.cultivation) return '修为不足'
  if (save.scrolls < cost.scrolls) return '功法残卷不足'
  if (save.pills < cost.pills) return '灵兽丹不足'
  return null
}

/** 确认弹层境界行：空格加点，与弟子突破确认同一写法。页上修为纸仍用 masterRank（不加空格）。 */
export function masterRankConfirmLine(progress: MasterProgress) {
  return `${progress.realm} · ${layerText(progress.layer)}`
}

export function nextMasterRankConfirmLine(progress: MasterProgress) {
  if (progress.layer < 9) return `${progress.realm} · ${layerText(progress.layer + 1)}`
  return `${nextRealm(progress.realm)} · ${layerText(1)}`
}

export function masterConfirmCopy(save: SaveData): ActionConfirmCopy | { blocked: string } {
  const locked = lateLock(save)
  if (locked) return { blocked: locked }
  const cost = masterCost(save.master)
  if (!cost) return { blocked: '已至顶点' }
  const shortReason = affordParts(save, cost)
  return {
    title: `${cost.action}确认`,
    from: masterRankConfirmLine(save.master),
    to: nextMasterRankConfirmLine(save.master),
    costLabel: `${cost.action}需要`,
    costValue: costLine(cost),
    okLabel: cost.action,
    short: Boolean(shortReason),
    reason: shortReason ?? undefined,
  }
}

function inkBBox(engine: Engine, text: string, size: number, tracking: number, strokeWidth = 0) {
  const ctx = engine.ctx
  engine.measureLineWidth(text || '汉', size, tracking, false, KAITI_FAMILY)
  ctx.textBaseline = 'alphabetic'
  let left = Infinity
  let right = -Infinity
  let top = Infinity
  let bot = -Infinity
  let x = 0
  const chars = Array.from(text || '汉')
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!
    const m = ctx.measureText(ch)
    const l = x - (m.actualBoundingBoxLeft || 0)
    const r = x + (m.actualBoundingBoxRight || m.width)
    const t = -(m.actualBoundingBoxAscent || 0)
    const b = m.actualBoundingBoxDescent || 0
    left = Math.min(left, l)
    right = Math.max(right, r)
    top = Math.min(top, t)
    bot = Math.max(bot, b)
    x += m.width + (i < chars.length - 1 ? tracking : 0)
  }
  if (strokeWidth > 0) {
    const pad = strokeWidth / 2
    left -= pad
    top -= pad
    right += pad
    bot += pad
  }
  return { left, top, right, bot }
}

function centerLine(
  engine: Engine,
  text: string,
  size: number,
  tracking: number,
  well: { x0: number; y0: number; x1: number; y1: number },
  opts: { baseline?: number; stroke?: number } = {},
) {
  const cx = (well.x0 + well.x1) / 2
  const cy = (well.y0 + well.y1) / 2
  const w = engine.measureLineWidth(text, size, tracking, false, KAITI_FAMILY)
  const ink = inkBBox(engine, text, size, tracking, opts.stroke ?? 0)
  const left = cx - w / 2
  const baseline = opts.baseline ?? cy - (ink.top + ink.bot) / 2
  return { left, baseline, advance: w }
}

function goldText(engine: Engine, text: string, x: number, baseline: number, size: number, tracking: number, stroke: number) {
  engine.text(text, x, baseline, {
    size,
    tracking,
    align: 'left',
    baseline: 'alphabetic',
    color: GOLD_TOP,
    gradient: [GOLD_TOP, GOLD_BOT],
    stroke: GOLD_STROKE,
    strokeWidth: stroke,
    fontFamily: KAITI_FAMILY,
  })
}

function paperText(engine: Engine, text: string, x: number, baseline: number, size: number, tracking: number, color: string) {
  engine.text(text, x, baseline, {
    size,
    tracking,
    align: 'left',
    baseline: 'alphabetic',
    color,
    fontFamily: KAITI_FAMILY,
  })
}

export function placeConfirmType(engine: Engine, copy: ActionConfirmCopy) {
  const title = centerLine(engine, copy.title, 44, 10, TITLE_WELL, { stroke: 1.2 })
  const fromW = engine.measureLineWidth(copy.from, REALM_SIZE, REALM_TRACK, false, KAITI_FAMILY)
  const arrW = engine.measureLineWidth(ARROW, REALM_SIZE, 0, false, KAITI_FAMILY)
  const toW = engine.measureLineWidth(copy.to, REALM_SIZE, REALM_TRACK, false, KAITI_FAMILY)
  let usedTrack = REALM_TRACK
  let total = fromW + ARROW_GAP + arrW + ARROW_GAP + toW
  const paperW = PAPER_WELL.x1 - PAPER_WELL.x0
  let fromAdvance = fromW
  let toAdvance = toW
  if (total > paperW - 16) {
    usedTrack = 0.5
    fromAdvance = engine.measureLineWidth(copy.from, REALM_SIZE, usedTrack, false, KAITI_FAMILY)
    toAdvance = engine.measureLineWidth(copy.to, REALM_SIZE, usedTrack, false, KAITI_FAMILY)
    total = fromAdvance + ARROW_GAP + arrW + ARROW_GAP + toAdvance
  }
  const realmInk = inkBBox(engine, copy.from, REALM_SIZE, usedTrack)
  const labInk = inkBBox(engine, copy.costLabel, 26, 2)
  const valInk = inkBBox(engine, copy.costValue, 30, 1)
  const labFromRealm = (realmInk.bot + 28) - labInk.top
  const valFromRealm = labFromRealm + labInk.bot + 20 - valInk.top
  const gtop = realmInk.top
  const gbot = valFromRealm + valInk.bot
  const paperCy = (PAPER_WELL.y0 + PAPER_WELL.y1) / 2
  const realmBase = paperCy - (gtop + gbot) / 2
  const cx = (PAPER_WELL.x0 + PAPER_WELL.x1) / 2
  const left0 = cx - total / 2
  const costLabel = centerLine(engine, copy.costLabel, 26, 2, PAPER_WELL, { baseline: realmBase + labFromRealm })
  const costValue = centerLine(engine, copy.costValue, 30, 1, PAPER_WELL, { baseline: realmBase + valFromRealm })
  const cancel = centerLine(engine, '取消', 34, 16, { x0: 128, y0: 829, x1: 344, y1: 909 }, { stroke: 1 })
  const ok = centerLine(engine, copy.okLabel, 34, 16, { x0: 376, y0: 829, x1: 592, y1: 909 }, { stroke: 1 })
  return {
    title,
    from: { left: left0, baseline: realmBase, advance: fromAdvance, tracking: usedTrack },
    arrow: { left: left0 + fromAdvance + ARROW_GAP, baseline: realmBase, advance: arrW },
    to: { left: left0 + fromAdvance + ARROW_GAP + arrW + ARROW_GAP, baseline: realmBase, advance: toAdvance, tracking: usedTrack },
    costLabel,
    costValue,
    cancel,
    ok,
  }
}

export function drawBeastActionConfirm(
  engine: Engine,
  copy: ActionConfirmCopy,
  onCancel: () => void,
  onConfirm: () => void,
) {
  engine.fill(box(0, 0, 720, 1280), CONFIRM_DIM)
  engine.hit(BEAST_CONFIRM_DIMMER_HIT, box(0, 0, 720, 1280), () => { click(); onCancel() })

  const ctx = engine.ctx
  ctx.save()
  ctx.shadowColor = 'rgba(8, 6, 4, 0.59)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 12
  if (asset('brk-popup-shell')) engine.drawAsset('brk-popup-shell', CONFIRM_SHELL_BOX)
  else engine.roundFill(CONFIRM_SHELL_BOX, 'rgba(240, 228, 204, 0.96)', 18)
  ctx.restore()

  engine.hit(BEAST_CONFIRM_SHELL_HIT, CONFIRM_SHELL_BOX, () => {})

  if (asset('brk-btn-cancel-empty')) engine.drawAsset('brk-btn-cancel-empty', CONFIRM_CANCEL_BOX)
  else engine.roundFill(CONFIRM_CANCEL_BOX, '#5a3a16', 8)
  if (asset('brk-btn-confirm-empty')) {
    if (copy.short) {
      ctx.save()
      ctx.globalAlpha = 0.55
      engine.drawAsset('brk-btn-confirm-empty', CONFIRM_OK_BOX)
      ctx.restore()
    } else {
      engine.drawAsset('brk-btn-confirm-empty', CONFIRM_OK_BOX)
    }
  } else {
    engine.roundFill(CONFIRM_OK_BOX, copy.short ? '#3a2a18' : '#5a3a16', 8)
  }

  const place = placeConfirmType(engine, copy)
  goldText(engine, copy.title, place.title.left, place.title.baseline, 44, 10, 1.2)
  paperText(engine, copy.from, place.from.left, place.from.baseline, REALM_SIZE, place.from.tracking, INK)
  paperText(engine, ARROW, place.arrow.left, place.arrow.baseline, REALM_SIZE, 0, MUTED)
  paperText(engine, copy.to, place.to.left, place.to.baseline, REALM_SIZE, place.to.tracking, INK)
  paperText(engine, copy.costLabel, place.costLabel.left, place.costLabel.baseline, 26, 2, MUTED)
  paperText(engine, copy.costValue, place.costValue.left, place.costValue.baseline, 30, 1, INK)
  goldText(engine, '取消', place.cancel.left, place.cancel.baseline, 34, 16, 1)
  goldText(engine, copy.okLabel, place.ok.left, place.ok.baseline, 34, 16, 1)

  engine.hit(BEAST_CONFIRM_CANCEL_HIT, CONFIRM_CANCEL_BOX, () => { click(); onCancel() }, false, undefined, true)
  engine.hit(BEAST_CONFIRM_OK_HIT, CONFIRM_OK_BOX, () => {
    if (copy.short) {
      onConfirm()
      return
    }
    click()
    onConfirm()
  }, false, undefined, !copy.short)
}

/** Isolation-only: force a confirm kind open after the page is drawn. Null clears. */
let previewKind: BeastConfirmKind | null = null
export function setBeastActionConfirmPreview(kind: BeastConfirmKind | null) {
  previewKind = kind
}
export function beastActionConfirmPreview() {
  return previewKind
}

export function confirmCopyForKind(game: GameStore, id: string, kind: BeastConfirmKind, displayStar?: number) {
  if (kind === 'star') return starConfirmCopy(game.save, id, displayStar)
  if (kind === 'arts') return artsConfirmCopy(game.save, id)
  return upgradeConfirmCopy(game.save, id)
}
