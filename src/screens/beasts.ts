import { asset, imageOf, thumbKey } from '../assets'
import { click } from '../audio'
import { COLORS, tabBarTop } from '../chrome'
import { box, DESIGN_H, Engine, KAITI_FAMILY, type Rect, shiftRect } from '../engine'
import type { GameStore } from '../store'
import { ensureRevealPack } from '../subpack'
import { BEASTS, DISCIPLES, STARTER_BEAST_ID, STARTER_DISCIPLES, templateOf } from '../vendor/data'
import { askUnlocked, blueStarCount, clampStar, poolHint, starLabel, starMarkDetail } from '../vendor/logic/askling'
import { isDispatched } from '../vendor/logic/dispatch'
import { lateLock } from '../vendor/logic/guide'
import { advanceBlocked, affordReason, isOwned, statsOf, unitPower } from '../vendor/logic/save'
import { artCost, beastCost, bondCap } from '../vendor/logic/stats'
import { beastRank, layerText } from '../vendor/logic/text'
import {
  ARTS_HELP,
  BOND_HELP,
  PRESS_BRIGHT,
  PRESS_GLOW,
  PRESS_GLOW_BLUR,
  PRESS_SCALE,
  STAR_HELP_COMMON,
  STAR_HELP_QINGZHANG,
  drawHelpButton,
  drawHelpPopup,
  freezeScroll,
  helpKind,
  px860,
  visibleInkBaseline,
} from './help-ui'
import { drawSkillPopup } from './skill-popup'
import {
  artsConfirmCopy,
  beastActionConfirmPreview,
  beastCanShowStar,
  confirmCopyForKind,
  drawBeastActionConfirm,
  starHardBlocked,
  type BeastConfirmKind,
} from './action-confirm'

let skillPopup = false
let skillPopupId = ''
let actionConfirm: BeastConfirmKind | null = null

/** Isolation-only preview knobs. Null in normal play. */
export type BeastDetailPreview = { star?: number; xingwenLocked?: boolean }
let preview: BeastDetailPreview | null = null
export function setBeastDetailPreview(next: BeastDetailPreview | null) {
  preview = next
}

export const STAR_UP_HIT_ID = 'beast-star-up'
/** Placement box on the 860 canvas; hit uses this, not the visible 138×54 shell. */
export const STAR_UP_BOX_860 = [561, 901, 701, 958] as const
/** 套 A sink is 3 design px @720. Help buttons keep 套 B sink 2 in help-ui.ts. */
const STAR_PRESS_SINK = 3

const CLIP = { x: 88, y: 472, w: 544, h: 612 }

function hitInClip(engine: Engine, id: string, raw: Rect, clip: Rect, handler: () => void, disabled = false, guide?: string) {
  const x = Math.max(raw.x, clip.x)
  const y = Math.max(raw.y, clip.y)
  const w = Math.min(raw.x + raw.w, clip.x + clip.w) - x
  const h = Math.min(raw.y + raw.h, clip.y + clip.h) - y
  if (w <= 0 || h <= 0) return
  engine.hit(id, box(x, y, w, h), handler, disabled, guide)
}
const ROW = { w: 536, h: 147, gap: 8 }
const ASK = { x: 220, y: 206, w: 280, h: 80 }
const FALLBACK: Record<string, string> = { 凡: 'settle-rank-fan', 珍: 'settle-rank-zhen', 宝: 'settle-rank-bao', 灵: 'settle-rank-ling' }
const CROP = [[216, 24, 80, 80], [170, 24, 172, 80], [124, 24, 264, 80], [78, 24, 356, 80], [32, 24, 448, 80]] as const
const INK = '#1A1410', MUTED = '#5A442A', GOLD = '#C6AD81'
const CREAM = '#C9B896'
const GOLD_TOP = '#ECD384'
const GOLD_BOT = '#B07E38'
const GOLD_STROKE = '#3A220C'
const VP = { x: 0, y: 56, w: 720, h: 1080 }
const CARD = { x: 90, y: 34, w: 329, h: 439 }
const QBOX = { x: 554, y: 6, w: 124, h: 52 }
const PLAQUE = [{ x: 548, y: 93, w: 112, h: 56 }, { x: 548, y: 207, w: 112, h: 58 }, { x: 548, y: 321, w: 112, h: 54 }] as const
const STATS = { x: 148, y: 600, w: 416, h: 56 }
const FOOT = { x: 48, y: 1136, w: 624, h: 112 }
const SLOT: Record<string, string> = { basic: '普攻', active: '主动', ultimate: '绝技', passive: '被动' }

function centerAsset(engine: Engine, key: string, area: Rect) {
  const m = asset(key)
  if (m) engine.drawAsset(key, box(area.x + (area.w - m.w) / 2, area.y + (area.h - m.h) / 2, m.w, m.h))
}

function rankOf(q?: string) {
  const approved = FALLBACK[q ?? '凡'] ?? 'settle-rank-fan'
  if (asset(approved) && imageOf(approved)) return approved
  const key = `beast-rank-${q ?? '凡'}`
  return asset(key) ? key : approved
}

function drawThumb(engine: Engine, id: string, dest: Rect) {
  const img = imageOf(thumbKey(id))
  if (!img) { engine.fill(dest, '#2a1d12'); return }
  const s = Math.max(dest.w / img.width, dest.h / img.height), w = img.width * s, h = img.height * s
  const ctx = engine.ctx
  ctx.save(); ctx.beginPath(); ctx.rect(dest.x, dest.y, dest.w, dest.h); ctx.clip()
  ctx.drawImage(img as unknown as CanvasImageSource, dest.x - (w - dest.w) / 2, dest.y - (h - dest.h) * 0.35, w, h)
  ctx.restore()
}

const GOLD_STAR_SRC = box(216, 24, 80, 80)
const BLUE_STAR_SRC = box(0, 0, 80, 80)

function drawStarToken(engine: Engine, dest: { x: number; y: number; w: number; h: number }, blue: boolean) {
  if (blue && asset('beast-stars-blue-1') && imageOf('beast-stars-blue-1')) {
    engine.drawAssetSlice('beast-stars-blue-1', dest, BLUE_STAR_SRC)
    return
  }
  if (!asset('beast-stars-1') || !imageOf('beast-stars-1')) return
  engine.drawAssetSlice('beast-stars-1', dest, GOLD_STAR_SRC)
}

function drawStarRow(engine: Engine, stars: number, startX: number, top: number, size: number, gap: number) {
  const n = clampStar(stars)
  const blue = blueStarCount(n)
  let right = startX
  for (let i = 0; i < 5; i++) {
    const filled = n <= 5 ? i < n : true
    if (!filled) continue
    const dx = startX + i * (size + gap)
    drawStarToken(engine, box(dx, top, size, size), i < blue)
    right = dx + size
  }
  return right
}

function starBar(engine: Engine, stars: number, right: number, y: number, h = 22) {
  const n = clampStar(stars)
  if (n > 5) {
    const gap = 3
    const width = 5 * h + 4 * gap
    drawStarRow(engine, n, right - width, y, h, gap)
    return
  }
  const key = `beast-stars-${n}`
  if (!asset(key) || !imageOf(key)) return
  const [sx, sy, sw, sh] = CROP[n - 1]!
  const dw = Math.max(1, Math.round(sw * h / sh))
  engine.drawAssetSlice(key, box(right - dw, y, dw, h), box(sx, sy, sw, sh))
}

function contain(engine: Engine, key: string, dest: Rect) {
  const img = imageOf(key)
  if (!img) return false
  const s = Math.min(dest.w / img.width, dest.h / img.height), w = img.width * s, h = img.height * s
  engine.ctx.drawImage(img as unknown as CanvasImageSource, dest.x + (dest.w - w) / 2, dest.y + (dest.h - h) / 2, w, h)
  return true
}

function plaque(engine: Engine, r: Rect, a: string, b: string) {
  const cx = r.x + r.w / 2, mid = r.y + r.h / 2
  const o = { size: 26, align: 'center' as const, baseline: 'middle' as const, color: GOLD, maxWidth: r.w }
  engine.text(a, cx, mid - 13, o)
  engine.text(b, cx, mid + 13, o)
}

function woodBtn(engine: Engine, key: string, dest: Rect, fallback = '#5a3a16') {
  if (asset(key)) engine.drawAsset(key, dest)
  else engine.roundFill(dest, fallback, 8)
}

function contentBox860(x: number, y: number, x2: number, y2: number): Rect {
  return box(px860(x), px860(y) - VP.y, px860(x2 - x), px860(y2 - y))
}

function screenOf(content: Rect, sy: number): Rect {
  return box(content.x, content.y - sy + VP.y, content.w, content.h)
}

function nineSlice(engine: Engine, key: string, dest: Rect, srcCapX: number, srcCapY: number) {
  const meta = asset(key)
  if (!meta || !imageOf(key)) {
    engine.roundFill(dest, 'rgba(210, 180, 130, 0.94)', 8)
    return
  }
  const nw = meta.nativeW || meta.w
  const nh = meta.nativeH || meta.h
  const dCapX = Math.max(1, Math.min(px860(srcCapX), dest.w / 2))
  const dCapY = Math.max(1, Math.min(px860(srcCapY), dest.h / 2))
  const midSw = Math.max(1, nw - 2 * srcCapX)
  const midSh = Math.max(1, nh - 2 * srcCapY)
  const midDw = Math.max(1, dest.w - 2 * dCapX)
  const midDh = Math.max(1, dest.h - 2 * dCapY)
  const { x, y, w, h } = dest
  const sx = [0, srcCapX, nw - srcCapX]
  const sy = [0, srcCapY, nh - srcCapY]
  const sw = [srcCapX, midSw, srcCapX]
  const sh = [srcCapY, midSh, srcCapY]
  const dx = [x, x + dCapX, x + w - dCapX]
  const dy = [y, y + dCapY, y + h - dCapY]
  const dw = [dCapX, midDw, dCapX]
  const dh = [dCapY, midDh, dCapY]
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      engine.drawAssetSlice(key, box(dx[col]!, dy[row]!, dw[col]!, dh[row]!), box(sx[col]!, sy[row]!, sw[col]!, sh[row]!))
    }
  }
}

function goldLine(
  engine: Engine,
  text: string,
  x: number,
  y: number,
  size: number,
  opts: { align?: CanvasTextAlign; tracking?: number; strokeWidth?: number; maxWidth?: number } = {},
) {
  engine.text(text, x, y, {
    size,
    align: opts.align,
    tracking: opts.tracking ?? 0,
    color: GOLD_TOP,
    gradient: [GOLD_TOP, GOLD_BOT],
    stroke: GOLD_STROKE,
    strokeWidth: opts.strokeWidth ?? 0.9,
    baseline: 'alphabetic',
    fontFamily: KAITI_FAMILY,
    maxWidth: opts.maxWidth,
  })
}

function inkExtents(engine: Engine, text: string, size: number, strokeWidth = 0) {
  engine.nativeAscent(size, text || '汉', false, KAITI_FAMILY)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let ascent = 0
  let descent = 0
  for (const ch of Array.from(text || '汉')) {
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
  return { ascent, descent, mid: (ascent - descent) / 2 }
}

function placeHelpClamped(titleRight: number, titleCy: number, plaque: Rect, vis = px860(41), margin = px860(6)): Rect {
  let x = titleRight + px860(8)
  let y = titleCy - vis / 2
  if (y < plaque.y + margin) y = plaque.y + margin
  if (y + vis > plaque.y + plaque.h - margin) y = plaque.y + plaque.h - margin - vis
  if (x + vis > plaque.x + plaque.w - margin) x = plaque.x + plaque.w - margin - vis
  if (x < plaque.x + margin) x = plaque.x + margin
  return box(x, y, vis, vis)
}

function xingwenLines(id: string, desc: string, lockedDemo: boolean): string[] {
  if (id === STARTER_BEAST_ID) return ['不参与升星']
  let raw = desc
  if (lockedDemo && raw.startsWith('星纹已解锁')) {
    raw = raw.replace(/^星纹已解锁：/, '星纹（五星，未解锁）：')
  }
  const cut = raw.indexOf('：')
  if (cut >= 0) return [raw.slice(0, cut), raw.slice(cut + 1)].filter(Boolean)
  return raw ? [raw] : []
}

/** Crop the 140×57 hit, then apply 套 A (scale 0.93, sink 3@720). Type stays a separate layer. */
function drawStarUpButton(engine: Engine, dest: Rect, hit: Rect, disabled: boolean, onClick: () => void) {
  const t = disabled ? 0 : engine.pressAmount(STAR_UP_HIT_ID)
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(
    dest.x - PRESS_GLOW_BLUR,
    dest.y - PRESS_GLOW_BLUR,
    dest.w + PRESS_GLOW_BLUR * 2,
    dest.h + STAR_PRESS_SINK + PRESS_GLOW_BLUR * 2,
  )
  ctx.clip()
  const cx = dest.x + dest.w / 2
  const cy = dest.y + dest.h / 2
  const scale = 1 + (PRESS_SCALE - 1) * t
  const sink = STAR_PRESS_SINK * t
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
  if (disabled) ctx.globalAlpha = 0.55
  if (asset('beast-btn-star-up-empty')) engine.drawAsset('beast-btn-star-up-empty', dest)
  else engine.roundFill(dest, '#5a3a16', 8)
  if (asset('beast-btn-star-up-type')) engine.drawAsset('beast-btn-star-up-type', dest)
  else {
    goldLine(engine, '升星', dest.x + dest.w / 2, visibleInkBaseline(engine, '升星', dest.y + dest.h / 2, 24, KAITI_FAMILY, 1), 24, {
      align: 'center', tracking: 0.4, strokeWidth: 1,
    })
  }
  ctx.restore()
  engine.hit(STAR_UP_HIT_ID, hit, onClick, false, undefined, !disabled)
}

/** 详情首帧必须是已锁定合成卡。分包未就绪时先预载，再进详情，绝不先铺未合成立绘。 */
export function openBeastDetail(game: GameStore, id: string) {
  const go = () => game.open({ name: 'beast', id })
  if (imageOf(`card-${id}`)) {
    go()
    return
  }
  void ensureRevealPack().then(() => go())
}

export function drawBeasts(engine: Engine, game: GameStore) {
  void ensureRevealPack()
  const rows = BEASTS.filter((item) => isOwned(game.save, item.id))
  const tabTop = tabBarTop(engine)
  const clipH = Math.min(CLIP.h, Math.max(0, tabTop - CLIP.y))
  const clip = box(CLIP.x, CLIP.y, CLIP.w, clipH)
  const contentH = Math.max(clipH, rows.length * ROW.h + Math.max(0, rows.length - 1) * ROW.gap)
  engine.setScroll(Math.max(0, contentH - clipH))
  const sy = engine.scrollY
  if (asset('beast-list-bg')) engine.drawAsset('beast-list-bg')
  else engine.fill(box(0, 0, 720, DESIGN_H), '#1a140e')
  centerAsset(engine, 'beast-title', box(176, 32, 360, 84))
  centerAsset(engine, 'beast-sub-1', box(60, 122, 600, 32))
  centerAsset(engine, 'beast-sub-2', box(60, 154, 600, 32))
  {
    const well = box(88, 372, 544, 84)
    const line1 = '与幼兽、灵兽、瑞兽是两套进阶。'
    const line2 = '每只灵宠只能与一名弟子缔结灵契。'
    const size = 26
    const color = '#312014'
    const star = 22
    const gap = 6
    const tw = engine.measureLineWidth(line1, size, 0, false, KAITI_FAMILY)
    const total = star + gap + tw
    const left = well.x + (well.w - total) / 2
    const baseline1 = 396
    if (asset('beast-stars-1')) {
      engine.drawAssetSlice('beast-stars-1', box(left, baseline1 - 18, star, star), box(216, 24, 80, 80))
    }
    engine.text(line1, left + star + gap, baseline1, {
      size, align: 'left', color, baseline: 'alphabetic', fontFamily: KAITI_FAMILY,
    })
    engine.text(line2, well.x + well.w / 2, 428, {
      size, align: 'center', color, baseline: 'alphabetic', fontFamily: KAITI_FAMILY,
    })
  }
  const askOpen = askUnlocked(game.save) && game.save.guideStep !== 'beast'
  if (asset('beast-ask-btn')) engine.drawAsset('beast-ask-btn', ASK)
  else engine.roundFill(ASK, '#5a3a16', 8)
  if (!askOpen) {
    if (asset('beast-ask-veil')) engine.drawAsset('beast-ask-veil', ASK)
    if (asset('beast-ask-locked-text')) centerAsset(engine, 'beast-ask-locked-text', ASK)
    else engine.text('问灵台·未开放', ASK.x + ASK.w / 2, ASK.y + 48, { size: 22, align: 'center', color: COLORS.GOLD, maxWidth: ASK.w - 16 })
  } else {
    engine.text('前往问灵台', ASK.x + ASK.w / 2, ASK.y + 48, { size: 24, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, maxWidth: ASK.w - 16 })
  }
  engine.hit('beast-askling', ASK, () => {
    if (!askOpen) { game.notify(poolHint(game.save) || '山门问灵尚未开放', 'deny'); return }
    game.open({ name: 'askling' })
  }, !askOpen, 'beast-askling')
  if (!rows.length) {
    centerAsset(engine, 'beast-empty-1', box(88, 732, 544, 36))
    centerAsset(engine, 'beast-empty-2', box(88, 768, 544, 36))
    if (!asset('beast-empty-2')) engine.wrapText('山门尚未收入灵宠。通过第一场试剑后，会有初始灵宠到来；问灵得到的灵宠也会在此列名。', 100, 740, 520, 32, { size: 20, color: MUTED })
  }
  const ctx = engine.ctx
  ctx.save(); ctx.beginPath(); ctx.rect(clip.x, clip.y, clip.w, clip.h); ctx.clip(); ctx.translate(0, -sy)
  rows.forEach((unit, i) => {
    const y = CLIP.y + i * (ROW.h + ROW.gap), row = box(CLIP.x + 4, y, ROW.w, ROW.h)
    if (asset('beast-row-empty')) engine.drawAsset('beast-row-empty', row)
    else engine.roundFill(row, 'rgba(42,30,18,0.92)', 10)
    drawThumb(engine, unit.id, box(row.x + 36, row.y + 29, 57, 76))
    const progress = game.save.beasts[unit.id]!, partner = game.save.bonds.find((b) => b.beastId === unit.id), left = row.x + 121
    engine.text(unit.name, left, row.y + 40, { size: 26, color: '#312014', tracking: 1 })
    const badge = rankOf(unit.quality)
    if (asset(badge) && imageOf(badge)) engine.drawAsset(badge, box(left + engine.measureLineWidth(unit.name, 26, 1) + 10, row.y + 18, 70, 30))
    engine.text(`${unit.root}行 · ${unit.title}`, left, row.y + 64, { size: 18, color: MUTED, tracking: 0.5, maxWidth: 280 })
    engine.text(beastRank(progress), left, row.y + 88, { size: 18, color: MUTED, tracking: 0.5 })
    starBar(engine, progress.star ?? 1, row.x + 496, row.y + 72)
    const meta = `战力 ${unitPower(game.save, unit.id)}${partner ? ` · 灵契 ${templateOf(partner.discipleId).name}` : ' · 未结契'}${isDispatched(game.save, unit.id) ? ' · 派遣中' : ''}`
    engine.text(meta, left, row.y + 112, { size: 18, color: '#312014', maxWidth: 390 })
    hitInClip(engine, `beast-${unit.id}`, box(row.x, row.y - sy, row.w, row.h), clip, () => openBeastDetail(game, unit.id), false, `beast-${unit.id}`)
  })
  ctx.restore()
}

export function drawBeastDetail(engine: Engine, game: GameStore, id: string) {
  if (skillPopupId !== id) { skillPopup = false; skillPopupId = id; actionConfirm = null }
  const forcedConfirm = beastActionConfirmPreview()
  if (forcedConfirm) actionConfirm = forcedConfirm
  void ensureRevealPack()
  const unit = templateOf(id), progress = game.save.beasts[id]
  if (!progress || unit.kind !== 'beast') {
    engine.clearScroll()
    engine.fill(box(0, 0, 720, DESIGN_H), '#1a140e')
    engine.text('找不到这只灵宠。', 360, 400, { size: 26, align: 'center', color: COLORS.GOLD })
    engine.hit('beast-missing-back', engine.insetHud(box(16, 8, 164, 48)), () => game.back())
    return
  }
  const displayStar = clampStar(preview?.star ?? progress.star ?? 1)
  const stats = statsOf(game.save, id), cost = beastCost(progress)
  const reason = advanceBlocked(game.save, id) ?? affordReason(game.save, cost)
  const byId = new Map(DISCIPLES.map((d) => [d.id, d]))
  const seen = new Set<string>()
  const partners = []
  for (const sid of STARTER_DISCIPLES) {
    const d = byId.get(sid)
    if (d && isOwned(game.save, d.id)) { partners.push(d); seen.add(d.id) }
  }
  for (const d of DISCIPLES) {
    if (!seen.has(d.id) && isOwned(game.save, d.id)) partners.push(d)
  }
  const current = game.save.bonds.find((b) => b.beastId === id)
  const artLevel = game.save.arts[id] ?? 1, art = artCost(artLevel)
  const artReason = lateLock(game.save) ?? affordReason(game.save, art)
  const skills = unit.skills
  const mark = starMarkDetail(unit, preview?.xingwenLocked ? 1 : displayStar)
  if (skillPopup) freezeScroll(engine)
  const popup = helpKind()
  if (popup || actionConfirm) freezeScroll(engine)
  else if (!skillPopup) engine.clearScroll()
  const sy = engine.scrollY
  if (asset('beast-detail-chrome')) engine.drawAsset('beast-detail-chrome')
  else engine.fill(box(0, 0, 720, DESIGN_H), '#1a140e')
  const ctx = engine.ctx
  ctx.save(); ctx.beginPath(); ctx.rect(VP.x, VP.y, VP.w, VP.h); ctx.clip(); ctx.translate(0, VP.y - sy)
  if (asset('beast-detail-header')) engine.drawAsset('beast-detail-header', box(0, 0, 720, 672))
  // 合成卡未到位时留空卡槽，不要用缩略图或 cards/yuan.jpg 一类未合成立绘铺满名匾位置。
  contain(engine, `card-${id}`, CARD)
  const qk = rankOf(unit.quality)
  if (asset(qk) && imageOf(qk)) engine.drawAsset(qk, QBOX)
  plaque(engine, PLAQUE[0]!, `${unit.root}行`, unit.title)
  plaque(engine, PLAQUE[1]!, progress.stage, `${layerText(progress.level)}·${starLabel(displayStar)}`)
  plaque(engine, PLAQUE[2]!, '战力', String(unitPower(game.save, id)))
  const sc = { size: 26, align: 'center' as const, baseline: 'middle' as const, color: '#21140A' }
  const statsCx = STATS.x + STATS.w / 2, statsCy = STATS.y + STATS.h / 2, statsLead = 26
  engine.text(`气血 ${stats.hp} · 攻击 ${stats.atk} · 防御 ${stats.def}`, statsCx, statsCy - statsLead / 2, sc)
  engine.text(`速度 ${stats.spd} · 会心 ${stats.crit}`, statsCx, statsCy + statsLead / 2, sc)

  if (asset('beast-detail-well-wood')) {
    const well = contentBox860(108, 870, 742, 1290)
    engine.drawAsset('beast-detail-well-wood', well)
  }

  const titleLeft = px860(175)
  const titleSize = 32
  const noteSize = 24
  const colX0 = px860(152)
  const colX1 = px860(715)
  const width = colX1 - colX0
  const paperH = px860(83)
  const sectionGap = px860(14)
  const noteGap = px860(8)
  const noteLead = px860(26)
  const skillLabelH = px860(22)
  const skillBtnH = px860(60)
  const skillGap = px860(12)
  const skillBtnW = (width - skillGap * 3) / 4
  const bondH = px860(64)
  let y = px860(888) - VP.y

  // 星级 plaque (fixed r3 / star-btn-r1 box)
  const starPlaque = box(colX0, y, width, paperH)
  nineSlice(engine, 'beast-plaque-section', starPlaque, 18, 14)
  const titleInk = inkExtents(engine, '星级', titleSize)
  const titleBase = starPlaque.y + starPlaque.h / 2 + titleInk.mid
  engine.text('星级', titleLeft, titleBase, { size: titleSize, color: INK, baseline: 'alphabetic', fontFamily: KAITI_FAMILY })
  const titleRight = titleLeft + engine.measureLineWidth('星级', titleSize, 0, false, KAITI_FAMILY)
  const titleCy = titleBase - titleInk.mid
  const starH = 26
  const starStart = titleRight + px860(10)
  let starsRight = starStart
  if (asset('beast-stars-1') && imageOf('beast-stars-1')) {
    starsRight = drawStarRow(engine, displayStar, starStart, titleBase - starH, starH, px860(4))
  }
  const starHelp = placeHelpClamped(starsRight, titleCy, starPlaque)
  drawHelpButton(engine, starHelp, 'help-star', 'star', game, screenOf(starHelp, sy))

  const showStarBtn = beastCanShowStar(id)
  if (showStarBtn) {
    const starBtn = contentBox860(STAR_UP_BOX_860[0], STAR_UP_BOX_860[1], STAR_UP_BOX_860[2], STAR_UP_BOX_860[3])
    const hard = starHardBlocked(game.save, id)
    // Layout demo (isolation 五星示意) keeps the approved idle face; 满星仍禁用。魄不足改为先出确认。
    const disabled = preview?.xingwenLocked ? false : Boolean(hard)
    drawStarUpButton(engine, starBtn, screenOf(starBtn, sy), disabled, () => {
      if (disabled) { game.notify(hard || '已至五蓝星。', 'deny'); return }
      click()
      actionConfirm = 'star'
    })
  }

  y = starPlaque.y + starPlaque.h + (mark || id === STARTER_BEAST_ID ? noteGap : 0)
  const notes = xingwenLines(id, mark?.desc ?? '', Boolean(preview?.xingwenLocked))
  if (notes.length) {
    const firstInk = inkExtents(engine, notes[0]!, noteSize)
    const firstBase = y + firstInk.ascent
    notes.forEach((line, i) => {
      engine.text(line, titleLeft, firstBase + i * noteLead, {
        size: noteSize, color: CREAM, baseline: 'alphabetic', fontFamily: KAITI_FAMILY,
      })
    })
    const lastInk = inkExtents(engine, notes[notes.length - 1]!, noteSize)
    y = firstBase + (notes.length - 1) * noteLead + lastInk.descent + sectionGap
  } else {
    y = starPlaque.y + starPlaque.h + sectionGap
  }

  // 技能 — 4 across, labels above wood tiles
  skills.forEach((skill, i) => {
    const bx = colX0 + i * (skillBtnW + skillGap)
    const lab = box(bx, y, skillBtnW, skillLabelH)
    goldLine(engine, SLOT[skill.slot] ?? skill.slot, lab.x + lab.w / 2, visibleInkBaseline(engine, SLOT[skill.slot] ?? skill.slot, lab.y + lab.h / 2, 22, KAITI_FAMILY, 0.9), 22, {
      align: 'center', strokeWidth: 0.9,
    })
    const tile = box(bx, y + skillLabelH, skillBtnW, skillBtnH)
    nineSlice(engine, 'beast-plaque-skill', tile, 18, 14)
    goldLine(engine, skill.name, tile.x + tile.w / 2, visibleInkBaseline(engine, skill.name, tile.y + tile.h / 2, 24, KAITI_FAMILY, 0.9), 24, {
      align: 'center', strokeWidth: 0.9, maxWidth: tile.w - 8,
    })
    engine.hit(`beast-skill-${skill.id}`, screenOf(box(bx, y, skillBtnW, skillLabelH + skillBtnH), sy), () => { click(); skillPopup = true })
  })
  y = y + skillLabelH + skillBtnH + sectionGap

  // 功法 — 200×57 修习功法, no 残卷 tip on the page
  const artsPlaque = box(colX0, y, width, paperH)
  nineSlice(engine, 'beast-plaque-section', artsPlaque, 18, 14)
  const artsTitleInk = inkExtents(engine, '功法', titleSize)
  const levelText = `功法等级 ${artLevel} / 5`
  const lvInk = inkExtents(engine, levelText, 26)
  const leftGroup = (artsTitleInk.ascent + artsTitleInk.descent) + px860(6) + (lvInk.ascent + lvInk.descent)
  const leftTop = artsPlaque.y + Math.max(px860(6), (paperH - leftGroup) / 2)
  const artsTitleBase = leftTop + artsTitleInk.ascent
  engine.text('功法', titleLeft, artsTitleBase, { size: titleSize, color: INK, baseline: 'alphabetic', fontFamily: KAITI_FAMILY })
  const artsRight = titleLeft + engine.measureLineWidth('功法', titleSize, 0, false, KAITI_FAMILY)
  const artsCy = artsTitleBase - artsTitleInk.mid
  const artsHelp = placeHelpClamped(artsRight, artsCy, artsPlaque)
  drawHelpButton(engine, artsHelp, 'help-arts', 'arts', game, screenOf(artsHelp, sy))
  const lvBase = artsTitleBase + artsTitleInk.descent + px860(6) + lvInk.ascent
  engine.text(levelText, titleLeft, lvBase, {
    size: 26, tracking: 0.5, color: INK, baseline: 'alphabetic', fontFamily: KAITI_FAMILY,
  })
  const artsBtn = box(artsPlaque.x + artsPlaque.w - px860(14) - px860(200), artsPlaque.y + (paperH - px860(57)) / 2, px860(200), px860(57))
  if (asset('beast-btn-arts-empty')) engine.drawAsset('beast-btn-arts-empty', artsBtn)
  else woodBtn(engine, 'beast-btn-primary', artsBtn, '#5a3a16')
  goldLine(engine, '修习功法', artsBtn.x + artsBtn.w / 2, visibleInkBaseline(engine, '修习功法', artsBtn.y + artsBtn.h / 2, 24, KAITI_FAMILY, 1), 24, {
    align: 'center', tracking: 0.4, strokeWidth: 1,
  })
  const artsLocked = Boolean(lateLock(game.save)) || !art
  engine.hit('beast-art', screenOf(artsBtn, sy), () => {
    if (artsLocked) { game.notify(artReason || '已至顶点', 'deny'); return }
    const copy = artsConfirmCopy(game.save, id)
    if ('blocked' in copy) { game.notify(copy.blocked, 'deny'); return }
    click()
    actionConfirm = 'arts'
  }, false, undefined, !artsLocked)
  y = artsPlaque.y + artsPlaque.h + sectionGap

  // 缔结灵契 — compact r3 row, no long partner list under the footer
  const bondTitle = '缔结灵契'
  const twb = engine.measureLineWidth(bondTitle, titleSize, 0, false, KAITI_FAMILY)
  const labelW = Math.max(px860(220), twb + px860(40 + 40))
  const labelBox = box(colX0, y, labelW, bondH)
  const selBox = box(colX0 + labelW + px860(12), y, colX1 - (colX0 + labelW + px860(12)), bondH)
  nineSlice(engine, 'beast-plaque-skill', labelBox, 18, 14)
  nineSlice(engine, 'beast-plaque-bond-sel', selBox, 24, 14)
  const bondInk = inkExtents(engine, bondTitle, titleSize)
  const groupW = twb + px860(8) + px860(41)
  const tleft = labelBox.x + (labelBox.w - groupW) / 2
  const tbaseB = labelBox.y + labelBox.h / 2 + bondInk.mid
  goldLine(engine, bondTitle, tleft, tbaseB, titleSize, { strokeWidth: 1 })
  const bondHelp = placeHelpClamped(tleft + twb, tbaseB - bondInk.mid, labelBox, px860(41), px860(5))
  drawHelpButton(engine, bondHelp, 'help-bond', 'bond', game, screenOf(bondHelp, sy))
  const status = current ? `已与${templateOf(current.discipleId).name}缔结` : '尚未缔结'
  const countText = `已缔结 ${game.save.bonds.length} / ${bondCap(game.save.master.realm)} 对`
  const stInk = inkExtents(engine, status, 28)
  const ctInk = inkExtents(engine, countText, 22)
  const block = (ctInk.descent + 20) - (-stInk.ascent)
  const first = selBox.y + selBox.h / 2 - block / 2 + stInk.ascent
  goldLine(engine, status, selBox.x + selBox.w / 2, first, 28, { align: 'center', tracking: 0.5, strokeWidth: 0.9, maxWidth: selBox.w - 12 })
  engine.text(countText, selBox.x + selBox.w / 2, first + 20, {
    size: 22, align: 'center', color: CREAM, baseline: 'alphabetic', fontFamily: KAITI_FAMILY,
  })
  engine.hit('beast-bind-cycle', screenOf(selBox, sy), () => {
    if (!partners.length) {
      game.notify('尚无可以缔结的弟子。', 'deny')
      return
    }
    if (!current) {
      game.bind(id, partners[0]!.id)
      return
    }
    const idx = partners.findIndex((d) => d.id === current.discipleId)
    const next = partners[idx + 1]
    game.bind(id, next ? next.id : null)
  })

  ctx.restore()
  const beastBack = engine.insetHud(box(16, 8, 164, 48))
  if (asset('beast-detail-back')) engine.drawAsset('beast-detail-back', beastBack)
  else {
    engine.drawAsset('btn-back', beastBack)
    engine.text('返回', beastBack.x + 82, beastBack.y + 32, { size: 22, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
  }
  engine.hit('beast-back', beastBack, () => {
    click()
    if (actionConfirm) { actionConfirm = null; return }
    skillPopup = false
    game.back()
  })
  const costText = cost ? `需要 ${costLine(cost)}` : (reason ?? '已至顶点')
  const foot = engine.insetHud(box(FOOT.x, FOOT.y, FOOT.w, FOOT.h))
  engine.text(reason && !cost ? reason : costText, 360, foot.y + 40, { size: 28, align: 'center', baseline: 'middle', color: GOLD, maxWidth: 580 })
  engine.text(cost?.action ?? (reason ? '' : '升级'), 360, foot.y + 84, { size: 32, align: 'center', baseline: 'middle', color: GOLD })
  engine.hit('beast-upgrade', foot, () => {
    const blocked = advanceBlocked(game.save, id)
    if (blocked) { game.notify(blocked, 'deny'); return }
    if (!cost) { game.notify(reason ?? '已至顶点', 'deny'); return }
    click()
    actionConfirm = cost.action === '进阶' ? 'advance' : 'upgrade'
  })

  if (popup === 'star') drawHelpPopup(engine, game, '星级说明', id === STARTER_BEAST_ID ? [...STAR_HELP_COMMON, ...STAR_HELP_QINGZHANG] : STAR_HELP_COMMON)
  else if (popup === 'arts') drawHelpPopup(engine, game, '功法说明', ARTS_HELP)
  else if (popup === 'bond') drawHelpPopup(engine, game, '灵契说明', BOND_HELP)
  if (skillPopup) drawSkillPopup(engine, game, id, () => { skillPopup = false })
  if (actionConfirm) {
    const copy = confirmCopyForKind(game, id, actionConfirm, displayStar)
    if ('blocked' in copy) actionConfirm = null
    else {
      drawBeastActionConfirm(engine, copy, () => { actionConfirm = null }, () => {
        if (copy.short) { game.notify(copy.reason || '资源不足', 'deny'); return }
        actionConfirm = null
        if (copy.kind === 'star') game.upgradeStar(id)
        else if (copy.kind === 'arts') game.upgradeArt(id)
        else game.upgradeBeast(id)
      })
    }
  }
}

function costLine(cost: { stones: number; cultivation: number; scrolls: number; pills: number }) {
  const parts: string[] = []
  if (cost.stones) parts.push(`灵石×${cost.stones}`)
  if (cost.cultivation) parts.push(`修为×${cost.cultivation}`)
  if (cost.scrolls) parts.push(`功法残卷×${cost.scrolls}`)
  if (cost.pills) parts.push(`灵兽丹×${cost.pills}`)
  return parts.join(' · ')
}
