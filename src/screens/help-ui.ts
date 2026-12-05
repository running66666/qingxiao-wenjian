import { asset } from '../assets'
import { click } from '../audio'
import { box, Engine, KAITI_FAMILY, type Rect } from '../engine'
import type { GameStore } from '../store'
import { STAR_COST } from '../vendor/logic/askling'

export type HelpKind = 'star' | 'arts' | 'bond' | 'master' | null

const INK = '#1A1410'
const TEAL = '#2F544D'
const GOLD_STROKE = '#3A220C'
const GOLD_GRAD: [string, string] = ['#ECD384', '#B07E38']
const DIM = `rgba(14, 10, 8, ${168 / 255})`

const TITLE_SIZE = 44
const TITLE_TRACK = 10
const BODY_SIZE = 28
const BODY_TRACK = 0.5
const BODY_LEAD = 42
const HELP_STROKE = 1.2

const SHELL_SRC = { w: 620, h: 462 }
const SHELL_TOP = 110
const SHELL_BOT = 86
const PLAQUE = { x: 185, y: 20, w: 246, h: 46 }
const PAPER = { x: 58, y: 92, bottomMargin: 57, insetX: 36, insetY: 22 }
const WELL_COMFORT = 28

/** 860 canvas → 720 design. */
export const S860 = 720 / 860
export function px860(n: number) {
  return n * S860
}

/** Visible-shell AABBs from the r1d addendum (not the 63×63 core). */
export const HELP_STAR_860 = box(312, 938, 65, 65)
export const HELP_ARTS_860 = box(261, 100, 65, 65)
export const HELP_BOND_860 = box(516, 438, 65, 65)
export const HELP_MASTER_720 = box(466, 140, 55, 55)

export function boxFrom860(src: Rect): Rect {
  return box(px860(src.x), px860(src.y), px860(src.w), px860(src.h))
}

/** Content y of an 860-page coordinate when that page is anchored at scroll snap. */
export function contentY860(y860: number, snap: number, vpY = 56) {
  return px860(y860) - vpY + snap
}

/** Scroll snap that aligns an 860 full page with the 720 design page, and keeps 功法 off the first 1080 well. */
export const ARTS_SNAP = 1080

export const PRESS_SCALE = 0.93
export const PRESS_SINK_720 = 2
export const PRESS_MS = 100
export const PRESS_GLOW = 'rgb(240, 212, 162)'
export const PRESS_GLOW_BLUR = 5
export const PRESS_BRIGHT = 1.18

let open: HelpKind = null

export function helpKind() {
  return open
}

export function openHelp(kind: Exclude<HelpKind, null>, game: GameStore) {
  open = kind
  game.onChange?.()
}

export function closeHelp(game: GameStore) {
  if (!open) return
  open = null
  click()
  game.onChange?.()
}

export function freezeScroll(engine: Engine) {
  const y = engine.scrollY
  engine.setScroll(y)
  engine.scrollY = y
}

const inkMidCache = new Map<string, number>()

export function inkMidOffset(engine: Engine, text: string, size: number, family: string, strokeWidth = 0) {
  const key = `${text}|${size}|${family}|${strokeWidth}`
  const cached = inkMidCache.get(key)
  if (cached != null) return cached
  engine.nativeAscent(size, text || '汉', false, family)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let ascent = 0
  let descent = 0
  for (const ch of Array.from(text)) {
    const m = ctx.measureText(ch)
    ascent = Math.max(ascent, m.actualBoundingBoxAscent || 0)
    descent = Math.max(descent, m.actualBoundingBoxDescent || 0)
  }
  ctx.textBaseline = prev
  if (ascent <= 0) ascent = size * 0.86
  if (strokeWidth > 0) {
    ascent += strokeWidth / 2
    descent += strokeWidth / 2
  }
  const offset = (ascent - descent) / 2
  inkMidCache.set(key, offset)
  return offset
}

export function visibleInkBaseline(engine: Engine, text: string, centerY: number, size: number, family: string, strokeWidth = 0) {
  return centerY + inkMidOffset(engine, text, size, family, strokeWidth)
}

function drawHelpMark(engine: Engine, dest: Rect) {
  const markSize = dest.h * 0.48
  const cx = dest.x + dest.w / 2
  const cy = dest.y + dest.h / 2
  engine.text('？', cx, visibleInkBaseline(engine, '？', cy, markSize, KAITI_FAMILY, HELP_STROKE), {
    size: markSize,
    align: 'center',
    color: GOLD_GRAD[0],
    gradient: GOLD_GRAD,
    stroke: GOLD_STROKE,
    strokeWidth: HELP_STROKE,
    baseline: 'alphabetic',
    fontFamily: KAITI_FAMILY,
  })
}

function drawHelpStud(engine: Engine, dest: Rect) {
  if (asset('help-btn-empty')) engine.drawAsset('help-btn-empty', dest)
  else engine.roundFill(dest, '#4a3218', dest.w / 2)
  drawHelpMark(engine, dest)
}

/** Crop the stud (shell + live 「？」) then apply r1d set B (scale 0.93, sink 2 design px). */
export function drawHelpButton(
  engine: Engine,
  dest: Rect,
  hitId: string,
  kind: Exclude<HelpKind, null>,
  game: GameStore,
  hitBox: Rect,
) {
  const t = engine.pressAmount(hitId)
  const ctx = engine.ctx
  ctx.save()
  // Clip to the idle stud box first, then transform only that crop.
  ctx.beginPath()
  ctx.rect(dest.x - PRESS_GLOW_BLUR, dest.y - PRESS_GLOW_BLUR, dest.w + PRESS_GLOW_BLUR * 2, dest.h + PRESS_SINK_720 + PRESS_GLOW_BLUR * 2)
  ctx.clip()
  const cx = dest.x + dest.w / 2
  const cy = dest.y + dest.h / 2
  const scale = 1 + (PRESS_SCALE - 1) * t
  const sink = PRESS_SINK_720 * t
  ctx.translate(cx, cy + sink)
  ctx.scale(scale, scale)
  ctx.translate(-cx, -cy)
  if (t > 0) {
    const bright = 1 + (PRESS_BRIGHT - 1) * t
    if (typeof (ctx as CanvasRenderingContext2D & { filter?: string }).filter === 'string') {
      ;(ctx as CanvasRenderingContext2D & { filter?: string }).filter = `brightness(${bright})`
    }
    ctx.shadowColor = PRESS_GLOW
    ctx.shadowBlur = PRESS_GLOW_BLUR
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
  }
  drawHelpStud(engine, dest)
  ctx.restore()
  engine.hit(hitId, hitBox, () => openHelp(kind, game), false, undefined, true)
}

/** Place a 54px help stud to the right of a title, vertically centered on the title ink. */
export function helpBoxBesideTitle(engine: Engine, title: string, titleLeft: number, titleBaseline: number, titleSize: number, helpPx = 54, gap = 10): Rect {
  const width = engine.measureLineWidth(title, titleSize, 0, false, KAITI_FAMILY)
  const inkOff = inkMidOffset(engine, title, titleSize, KAITI_FAMILY)
  const titleCy = titleBaseline - inkOff
  return box(titleLeft + width + gap, titleCy - helpPx / 2, helpPx, helpPx)
}

type PopupBlock = { lines: string[]; color?: string; gapBefore?: number }

export const STAR_HELP_COMMON: PopupBlock[] = [
  { lines: ['模板数值在一星时不变。', '每比一星多一星，', '气血、攻击、防御提高 6%，', '五星合计 1.24 倍。', '五星后可继续升为蓝星，', '仍是五个星位逐颗变蓝，', '五蓝星合计 1.54 倍。', '速度和会心不加。', '星纹于五星解锁。'] },
  {
    lines: [
      '升星消耗与该灵宠同品质的魄。',
      '灵品耗灵魄，宝品耗宝魄，',
      '珍品耗珍魄。',
      `升到二星需 ${STAR_COST[2]}，三星 ${STAR_COST[3]}，`,
      `四星 ${STAR_COST[4]}，五星 ${STAR_COST[5]}。`,
      `蓝一星需 ${STAR_COST[6]}，蓝二星 ${STAR_COST[7]}，`,
      `蓝三星 ${STAR_COST[8]}，蓝四星 ${STAR_COST[9]}，`,
      `蓝五星 ${STAR_COST[10]}。`,
      '问灵再得同名，',
      '会化为对应品质的魄。',
    ],
    gapBefore: 16,
  },
]

export const STAR_HELP_QINGZHANG: PopupBlock[] = [
  { lines: ['青嶂犬不参与升星，', '此条不会解锁。'], color: TEAL, gapBefore: 10 },
]

/** star-help-center-r1 type-spec ink_y on the 720 canvas; baseline is placed to match those ink boxes. */
const STAR_HELP_INK: { text: string; top: number; bot: number; color: string }[] = [
  { text: '模板数值在一星时不变。', top: 497, bot: 523, color: INK },
  { text: '每比一星多一星，', top: 539, bot: 565, color: INK },
  { text: '气血、攻击、防御提高 6%，', top: 581, bot: 607, color: INK },
  { text: '五星合计 1.24 倍。', top: 624, bot: 648, color: INK },
  { text: '速度和会心不加。', top: 665, bot: 690, color: INK },
  { text: '星纹于三星解锁。', top: 707, bot: 732, color: INK },
  { text: '青嶂犬不参与升星，', top: 749, bot: 775, color: TEAL },
  { text: '此条不会解锁。', top: 791, bot: 817, color: TEAL },
]

export const ARTS_HELP: PopupBlock[] = [
  { lines: ['功法等级 1 为原倍率，', '此后每级伤害或治疗倍率提高', '8%，五级合计 1.32 倍。'] },
  { lines: ['残卷不足可在派遣里安排', '「观摩论剑」'], color: TEAL, gapBefore: 10 },
]

export const BOND_HELP: PopupBlock[] = [
  { lines: ['一只灵宠只能契一名弟子，', '一名弟子也只能契一只灵宠。', '同场时灵宠会护主，', '并在弟子绝技后追击。'] },
]

export const MASTER_HELP: PopupBlock[] = [
  { lines: ['掌门不出战，但其修为决定', '传功效率、结契上限，以及', '弟子灵宠可否越境。'] },
  { lines: ['传功效率：按', '30 × 境界系数 × 层数 计算。', '境界系数：炼气 1、', '筑基 2、金丹 3.5。'], gapBefore: 20 },
  { lines: ['结契上限：炼气可缔结 1 对，', '筑基 2 对，金丹 3 对。'], gapBefore: 20 },
  { lines: ['可收徒资质：', '弟子与灵宠不可突破到高于', '掌门的境界', '（同境可升至九层）。', '灵宠幼兽对应炼气，', '灵兽对应筑基，瑞兽对应金丹。'], gapBefore: 20 },
  { lines: ['师传：', '下一次升级（非突破）的灵石', '与修为消耗减半。', '不可叠加，重复传功', '只刷新这层减免。'], gapBefore: 20 },
  { lines: ['掌门页面下滑即可进行传功'], color: TEAL, gapBefore: 28 },
]

function drawNineSliceHeight(engine: Engine, key: string, dest: Rect, topCap: number, botCap: number, srcW: number, srcH: number) {
  const midSrc = Math.max(1, srcH - topCap - botCap)
  const midDst = Math.max(1, dest.h - topCap - botCap)
  engine.drawAssetSlice(key, box(dest.x, dest.y, dest.w, topCap), box(0, 0, srcW, topCap))
  engine.drawAssetSlice(key, box(dest.x, dest.y + topCap, dest.w, midDst), box(0, topCap, srcW, midSrc))
  engine.drawAssetSlice(key, box(dest.x, dest.y + dest.h - botCap, dest.w, botCap), box(0, srcH - botCap, srcW, botCap))
}

export function drawShortPaper(engine: Engine, x: number, y: number, w: number, h: number, lines: string[]) {
  const key = asset('master-paper') ? 'master-paper' : ''
  if (key) drawNineSliceHeight(engine, key, box(x, y, w, h), 34, 34, 444, 242)
  else engine.roundFill(box(x, y, w, h), 'rgba(236,220,188,0.95)', 12)
  const well = { x: x + 36, y: y + 28, w: w - 72, h: h - 56 }
  const leading = 40
  const size = 28
  engine.nativeAscent(size, lines[0] || '汉', false, KAITI_FAMILY)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let firstAscent = 0
  let lastDescent = 0
  for (const ch of Array.from(lines[0] || '汉')) firstAscent = Math.max(firstAscent, ctx.measureText(ch).actualBoundingBoxAscent || 0)
  for (const ch of Array.from(lines[lines.length - 1] || '汉')) lastDescent = Math.max(lastDescent, ctx.measureText(ch).actualBoundingBoxDescent || 0)
  ctx.textBaseline = prev
  const blockH = firstAscent + lastDescent + (lines.length - 1) * leading
  let baseline = well.y + (well.h - blockH) / 2 + firstAscent
  for (const line of lines) {
    engine.text(line, well.x + well.w / 2, baseline, {
      size,
      tracking: 0.5,
      align: 'center',
      color: INK,
      baseline: 'alphabetic',
      fontFamily: KAITI_FAMILY,
    })
    baseline += leading
  }
}

/** 与 engine.text / nativeAscent 同一口径：量不到或不可用时回退，不把 0 当成真实字高。 */
const ASCENT_FALLBACK = 0.86
const DESCENT_FALLBACK = 0.14

function usableExtent(value: number | undefined, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback
}

function helpInkExtents(ctx: CanvasRenderingContext2D, text: string, size: number) {
  let ascent = 0
  let descent = 0
  for (const ch of Array.from(text || '汉')) {
    const m = ctx.measureText(ch)
    ascent = Math.max(ascent, usableExtent(m.actualBoundingBoxAscent, 0))
    descent = Math.max(descent, usableExtent(m.actualBoundingBoxDescent, 0))
  }
  ascent = usableExtent(ascent, size * ASCENT_FALLBACK)
  descent = usableExtent(descent, size * DESCENT_FALLBACK)
  return { ascent, descent }
}

function helpBlockInk(ctx: CanvasRenderingContext2D, blk: PopupBlock) {
  const first = helpInkExtents(ctx, blk.lines[0] || '汉', BODY_SIZE)
  const last = helpInkExtents(ctx, blk.lines[blk.lines.length - 1] || '汉', BODY_SIZE)
  return { top: first.ascent, bot: last.descent, h: first.ascent + last.descent + (blk.lines.length - 1) * BODY_LEAD }
}

function helpContentHeight(engine: Engine, blocks: PopupBlock[]) {
  engine.nativeAscent(BODY_SIZE, '汉', false, KAITI_FAMILY)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let total = 0
  blocks.forEach((blk, i) => {
    total += blk.gapBefore ?? (i === 0 ? 0 : 10)
    total += helpBlockInk(ctx, blk).h
  })
  ctx.textBaseline = prev
  return total
}

export function drawHelpPopup(engine: Engine, game: GameStore, title: string, blocks: PopupBlock[]) {
  const paperChrome = PAPER.y + PAPER.bottomMargin + 2 * PAPER.insetY
  const screenMax = 1280 - 2 * 36
  let shellH = SHELL_SRC.h
  // 掌门说明、星级说明按正文加高，纸井内上下各留 WELL_COMFORT，避免贴纸边。
  if (title === '掌门说明' || title === '星级说明') {
    const needed = Math.ceil(helpContentHeight(engine, blocks) + paperChrome + 2 * WELL_COMFORT)
    shellH = Math.max(SHELL_SRC.h, Math.min(screenMax, needed))
  }
  const originX = 50
  const originY = Math.max(36, Math.min(Math.round((1280 - shellH) / 2), 1280 - shellH - 36))
  const shell = box(originX, originY, SHELL_SRC.w, shellH)
  const key = asset('help-popup-shell') ? 'help-popup-shell' : (asset('detail-popup-bio') ? 'detail-popup-bio' : '')

  engine.fill(box(0, 0, 720, 1280), DIM)
  engine.hit('help-dismiss', box(0, 0, 720, 1280), () => closeHelp(game))
  if (key && shellH === SHELL_SRC.h) engine.drawAsset(key, shell)
  else if (key) drawNineSliceHeight(engine, key, shell, SHELL_TOP, SHELL_BOT, SHELL_SRC.w, SHELL_SRC.h)
  else engine.roundFill(shell, 'rgba(42,30,18,0.96)', 16)
  engine.hit('help-shell', shell, () => {})

  const plaque = box(originX + PLAQUE.x, originY + PLAQUE.y, PLAQUE.w, PLAQUE.h)
  const titleCy = plaque.y + plaque.h / 2
  engine.text(title, 360, visibleInkBaseline(engine, title, titleCy, TITLE_SIZE, KAITI_FAMILY, 1.2), {
    size: TITLE_SIZE,
    tracking: TITLE_TRACK,
    align: 'center',
    color: GOLD_GRAD[0],
    gradient: GOLD_GRAD,
    stroke: GOLD_STROKE,
    strokeWidth: 1.2,
    baseline: 'alphabetic',
    fontFamily: KAITI_FAMILY,
  })

  const paperTop = originY + PAPER.y
  const paperBot = originY + (shellH - PAPER.bottomMargin)
  const well = box(originX + PAPER.x + PAPER.insetX, paperTop + PAPER.insetY, SHELL_SRC.w - 2 * (PAPER.x + PAPER.insetX), (paperBot - paperTop) - 2 * PAPER.insetY)

  engine.nativeAscent(BODY_SIZE, '汉', false, KAITI_FAMILY)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  const blockMetrics = blocks.map((blk) => helpBlockInk(ctx, blk))
  ctx.textBaseline = prev

  let total = 0
  blocks.forEach((blk, i) => {
    total += blk.gapBefore ?? (i === 0 ? 0 : 10)
    total += blockMetrics[i]!.h
  })
  let yCursor = Math.max(well.y, well.y + well.h / 2 - total / 2)
  blocks.forEach((blk, i) => {
    yCursor += blk.gapBefore ?? 0
    let baseline = yCursor + blockMetrics[i]!.top
    for (const line of blk.lines) {
      engine.text(line, 360, baseline, {
        size: BODY_SIZE,
        tracking: BODY_TRACK,
        align: 'center',
        color: blk.color ?? INK,
        baseline: 'alphabetic',
        fontFamily: KAITI_FAMILY,
      })
      baseline += BODY_LEAD
    }
    yCursor += blockMetrics[i]!.h
  })
}
