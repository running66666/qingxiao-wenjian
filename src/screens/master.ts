import { asset } from '../assets'
import { click } from '../audio'
import { box, Engine, KAITI_FAMILY, type Rect, shiftRect } from '../engine'
import type { GameStore } from '../store'
import { drawBeastActionConfirm, masterConfirmCopy } from './action-confirm'
import {
  HELP_MASTER_720,
  MASTER_HELP,
  drawHelpButton,
  drawHelpPopup,
  drawShortPaper,
  freezeScroll,
  helpKind,
} from './help-ui'
import { DISCIPLES } from '../vendor/data'
import { isDispatched } from '../vendor/logic/dispatch'
import { lateLock } from '../vendor/logic/guide'
import { TEACH_LIMIT } from '../vendor/logic/save'
import { masterCost, teachGain, teachStoneCost } from '../vendor/logic/stats'
import { masterRank } from '../vendor/logic/text'
import type { Cost } from '../vendor/types'
import { wrapPaperLines } from '../typography'

const CLIP = { x: 130, y: 350, w: 460, h: 640 }

/** 滚动热区裁在井口内；与 CLIP 没有正面积交集则不注册，避免井外残块抢点固定问号/返回。 */
function hitInClip(engine: Engine, id: string, raw: Rect, handler: () => void) {
  const x = Math.max(raw.x, CLIP.x)
  const y = Math.max(raw.y, CLIP.y)
  const w = Math.min(raw.x + raw.w, CLIP.x + CLIP.w) - x
  const h = Math.min(raw.y + raw.h, CLIP.y + CLIP.h) - y
  if (w <= 0 || h <= 0) return
  engine.hit(id, box(x, y, w, h), handler)
}

const PAPER = { w: 444, h: 242, innerL: 31, innerT: 30, innerW: 385, innerTop: 20, innerBottom: 224, creamL: 23, creamR: 424 }
/** 修为短纸 444×170；宣纸井取自冻结空纸实测 cream box (22,20)–(424,152)。 */
const CULT_PAPER = { w: 444, h: 170, creamL: 22, creamT: 20, creamR: 424, creamB: 152 }
const CULT_INK_GAP = 10
const SHIFT_UP = 255
const HEAD = { w: 280, h: 97 }
const BTN_H = 172
const CHIP = { w: 400, h: 164 }
const INK = '#1e160e'
const INK_SOFT = '#4a3824'
const GOLD = '#e6c584'
const GOLD_DIM = '#9a7c4a'
const BODY = { size: 28, tracking: 0, leading: 40 }
const RANK = { size: 36, tracking: 2, leading: 48 }
const COST = { size: 32, tracking: 0, leading: 46 }
const HEAD_TYPE = { size: 34, tracking: 2 }
const HEAD_STROKE = 0.7
/** Visible inner-paper mid, measured on locked extra-ui plaques (design px from box top). Title 402×102: between gold rails y=10..91. Heading 280×97: inner dark face y=20..75, not the 97px shadow box mid 48.5. */
const TITLE_FACE_MID = 50.5
const HEAD_FACE_MID = 47.5
const BTN_TYPE = { size: 32, tracking: 0 }
const CHIP_NAME = { size: 30, tracking: 0 }
const CHIP_SUB = { size: 22, tracking: 0 }

/** Place alphabetic baseline so the visible ink box is vertically centered on centerY (type-spec visible-ink-center). Measure with textBaseline alphabetic; a previous control may have left it on middle. */
const inkMidOffsetCache = new Map<string, number>()

function inkMidOffset(engine: Engine, text: string, size: number, family: string, strokeWidth = 0) {
  const key = `${text}|${size}|${family}|${strokeWidth}`
  const cached = inkMidOffsetCache.get(key)
  if (cached != null) return cached
  engine.nativeAscent(size, text || '汉', false, family)
  const ctx = engine.ctx
  const prevBaseline = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let ascent = 0
  let descent = 0
  for (const ch of Array.from(text)) {
    const m = ctx.measureText(ch)
    ascent = Math.max(ascent, m.actualBoundingBoxAscent || 0)
    descent = Math.max(descent, m.actualBoundingBoxDescent || 0)
  }
  ctx.textBaseline = prevBaseline
  if (ascent <= 0) ascent = size * 0.86
  if (strokeWidth > 0) {
    ascent += strokeWidth / 2
    descent += strokeWidth / 2
  }
  const offset = (ascent - descent) / 2
  inkMidOffsetCache.set(key, offset)
  return offset
}

function visibleInkBaseline(engine: Engine, text: string, centerY: number, size: number, family: string, strokeWidth = 0) {
  return centerY + inkMidOffset(engine, text, size, family, strokeWidth)
}

let picked: string | null = null
let masterConfirm = false
let previewConfirm = false

/** Isolation-only: force the 掌门升级确认 open after the page is drawn. */
export function setMasterUpgradeConfirmPreview(open: boolean | null) {
  previewConfirm = Boolean(open)
  if (open) masterConfirm = true
  else masterConfirm = false
}

export function masterUpgradeConfirmOpen() {
  return masterConfirm
}

function resourceCost(cost: Cost | null) {
  if (!cost) return '已至金丹九层。'
  return ([['stones', '灵石'], ['cultivation', '修为'], ['scrolls', '功法残卷'], ['pills', '灵兽丹']] as const)
    .filter(([key]) => Boolean(cost[key]))
    .map(([key, label]) => `${label}×${cost[key]}`)
    .join(' · ')
}

function paperStyle(kind: 'body' | 'rank' | 'cost') {
  if (kind === 'rank') return RANK
  if (kind === 'cost') return COST
  return BODY
}

function lineInk(engine: Engine, text: string, size: number) {
  engine.nativeAscent(size, text || '汉', false, KAITI_FAMILY)
  const ctx = engine.ctx
  const prev = ctx.textBaseline
  ctx.textBaseline = 'alphabetic'
  let ascent = 0
  let descent = 0
  for (const ch of Array.from(text || '汉')) {
    const m = ctx.measureText(ch)
    const a = m.actualBoundingBoxAscent
    const d = m.actualBoundingBoxDescent
    if (typeof a === 'number' && Number.isFinite(a) && a > 0) ascent = Math.max(ascent, a)
    if (typeof d === 'number' && Number.isFinite(d) && d > 0) descent = Math.max(descent, d)
  }
  ctx.textBaseline = prev
  if (!(ascent > 0 && Number.isFinite(ascent))) ascent = size * 0.86
  if (!(descent > 0 && Number.isFinite(descent))) descent = size * 0.14
  return { ascent, descent, h: ascent + descent }
}

function drawCultivationPaper(engine: Engine, x: number, y: number, blocks: { text: string; kind: 'body' | 'rank' | 'cost' }[]) {
  const w = CULT_PAPER.w
  const h = CULT_PAPER.h
  if (asset('master-paper-cultivation-short')) engine.drawAsset('master-paper-cultivation-short', box(x, y, w, h))
  else if (asset('master-paper')) engine.drawAsset('master-paper', box(x, y, w, h))
  else engine.roundFill(box(x, y, w, h), 'rgba(236,220,188,0.95)', 12)
  const well = box(x + CULT_PAPER.creamL, y + CULT_PAPER.creamT, CULT_PAPER.creamR - CULT_PAPER.creamL, CULT_PAPER.creamB - CULT_PAPER.creamT)
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(well.x, well.y, well.w, well.h)
  ctx.clip()
  const inks = blocks.map((block) => {
    const style = paperStyle(block.kind)
    return { block, style, ink: lineInk(engine, block.text, style.size) }
  })
  let blockH = 0
  inks.forEach((row, i) => {
    if (i) blockH += CULT_INK_GAP
    blockH += row.ink.h
  })
  let top = well.y + (well.h - blockH) / 2
  for (const row of inks) {
    const baseline = top + row.ink.ascent
    engine.text(row.block.text, well.x + well.w / 2, baseline, {
      size: row.style.size,
      tracking: row.style.tracking,
      color: INK,
      align: 'center',
      baseline: 'alphabetic',
      fontFamily: KAITI_FAMILY,
    })
    top += row.ink.h + CULT_INK_GAP
  }
  ctx.restore()
}

export function drawMaster(engine: Engine, game: GameStore) {
  const save = game.save
  const cost = masterCost(save.master)
  const locked = lateLock(save)
  const gain = teachGain(save.master)
  const teachCost = teachStoneCost(save.master)
  const leftover = TEACH_LIMIT - save.teachCount
  const pickedBusy = picked ? isDispatched(save, picked) : false
  const choices = DISCIPLES.filter((d) => save.disciples[d.id]).map((d) => {
    const busy = isDispatched(save, d.id)
    return {
      id: d.id,
      name: d.name,
      busy,
      selected: picked === d.id,
      subtitle: busy ? '派遣中' : save.tutelage[d.id] ? `${d.sect} · 已有师传` : d.sect ?? '',
    }
  })
  const teachDisabled = Boolean(locked) || !picked || leftover <= 0 || save.stones < teachCost || Boolean(pickedBusy)
  const teachLabel = locked ? locked : !picked ? '请先选择弟子' : leftover <= 0 ? '今日传功次数已用尽' : save.stones < teachCost ? '灵石不足' : pickedBusy ? '正在派遣中' : `传功 · 灵石×${teachCost}`
  // Official r2 boxes shifted up 290 so sy=0 matches frozen fresh-locked-cultivation.
  // Heading asset has ~12px transparent top pad; visible face then sits on the official box.
  const SHIFT = 290
  const HEAD_PAD = 12
  type Item = { kind: 'paper' | 'heading' | 'teach' | 'choice' | 'short'; x: number; y: number; w: number; h: number; text?: string; lines?: { text: string; kind: 'body' | 'rank' | 'cost' }[]; shortLines?: string[]; id?: string }
  const items: Item[] = []
  const addHeadAt = (text: string, officialY: number, id?: string) => {
    items.push({ kind: 'heading', x: 90, y: officialY - HEAD_PAD - SHIFT, w: HEAD.w, h: HEAD.h, text, id })
  }
  addHeadAt('修为·升级', 294, 'cultivation-upgrade')
  items.push({
    kind: 'paper', x: 8, y: 392 - SHIFT, w: CULT_PAPER.w, h: CULT_PAPER.h,
    lines: [
      { text: masterRank(save.master), kind: 'rank' },
      { text: '下一档需要', kind: 'cost' },
      { text: resourceCost(cost), kind: 'cost' },
    ],
  })
  addHeadAt('当前效果', 853 - SHIFT_UP)
  items.push({ kind: 'short', x: 8, y: 937 - SHIFT_UP - SHIFT, w: PAPER.w, h: 118, shortLines: [`本次传功宗门得修为 ${gain}`] })
  items.push({ kind: 'short', x: 8, y: 1067 - SHIFT_UP - SHIFT, w: PAPER.w, h: 118, shortLines: [`已缔结 ${save.bonds.length} 对`] })
  addHeadAt('传功', 1203 - SHIFT_UP)
  items.push({
    kind: 'short', x: 8, y: 1287 - SHIFT_UP - SHIFT, w: PAPER.w, h: 140,
    shortLines: [`今日还可传功 ${leftover} / ${TEACH_LIMIT} 次。`, `花费灵石×${teachCost}，立即传功。`],
  })
  let y = 1287 + 140 + 28 - SHIFT_UP - SHIFT
  for (const choice of choices) {
    items.push({ kind: 'choice', x: 30, y, w: CHIP.w, h: CHIP.h, text: `${choice.name}\n${choice.subtitle}`, id: choice.id })
    y += CHIP.h + 12
  }
  y += 4
  items.push({ kind: 'teach', x: 20, y, w: 420, h: BTN_H, text: teachLabel })
  y += BTN_H + 100
  const contentH = Math.max(CLIP.h, y)

  if (previewConfirm) masterConfirm = true
  const popup = helpKind()
  if (popup || masterConfirm) freezeScroll(engine)
  else engine.setScroll(Math.max(0, contentH - CLIP.h))
  const sy = engine.scrollY

  if (asset('master-shell')) engine.drawAsset('master-shell')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')
  const plaque = asset('master-title-plaque')
  if (plaque) engine.drawAsset('master-title-plaque', box(plaque.x, plaque.y, plaque.w, plaque.h))
  const titleBox = plaque ? box(plaque.x, plaque.y, plaque.w, plaque.h) : box(160, 118, 400, 100)
  engine.text('掌门', titleBox.x + titleBox.w / 2, visibleInkBaseline(engine, '掌门', titleBox.y + TITLE_FACE_MID, 56, KAITI_FAMILY), {
    size: 56,
    tracking: 8,
    align: 'center',
    color: GOLD,
    baseline: 'alphabetic',
    fontFamily: KAITI_FAMILY,
  })
  const masterHelp = engine.insetHud(HELP_MASTER_720)
  drawHelpButton(engine, masterHelp, 'help-master', 'master', game, masterHelp)
  if (asset('master-back')) {
    const m = asset('master-back')!
    const masterBack = engine.insetHud(box(m.x, m.y, m.w, m.h))
    engine.drawAsset('master-back', masterBack)
    engine.hit('master-back', masterBack, () => {
      click()
      if (masterConfirm) { masterConfirm = false; previewConfirm = false; game.onChange?.(); return }
      game.back()
    })
  } else {
    engine.hit('master-back', engine.insetHud(box(16, 16, 140, 60)), () => {
      click()
      if (masterConfirm) { masterConfirm = false; previewConfirm = false; game.onChange?.(); return }
      game.back()
    })
  }

  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(CLIP.x, CLIP.y, CLIP.w, CLIP.h)
  ctx.clip()
  ctx.translate(0, -sy)

  for (const item of items) {
    const x = CLIP.x + item.x
    const iy = CLIP.y + item.y
    if (item.kind === 'paper' && item.lines) drawCultivationPaper(engine, x, iy, item.lines)
    else if (item.kind === 'short' && item.shortLines) drawShortPaper(engine, x, iy, item.w, item.h, item.shortLines)
    else if (item.kind === 'heading') {
      if (asset('master-heading')) engine.drawAsset('master-heading', box(x, iy, item.w, item.h))
      else engine.roundFill(box(x, iy, item.w, item.h), '#4a3218', 8)
      engine.text(item.text ?? '', x + item.w / 2, visibleInkBaseline(engine, item.text ?? '', iy + HEAD_FACE_MID, HEAD_TYPE.size, KAITI_FAMILY, HEAD_STROKE), {
        size: HEAD_TYPE.size,
        tracking: HEAD_TYPE.tracking,
        align: 'center',
        color: GOLD,
        stroke: '#1A1410',
        strokeWidth: HEAD_STROKE,
        baseline: 'alphabetic', fontFamily: KAITI_FAMILY })
      // 「当前效果」「传功」是段落题匾，不可点。「修为·升级」替代原升级大钮，热区走 hitInClip。
      if (item.id === 'cultivation-upgrade') {
        hitInClip(engine, 'master-upgrade', box(x, iy - sy, item.w, item.h), () => {
          if (locked) { game.notify(locked, 'deny'); return }
          const copy = masterConfirmCopy(game.save)
          if ('blocked' in copy) { game.notify(copy.blocked, 'deny'); return }
          click()
          masterConfirm = true
          game.onChange?.()
        })
      }
    } else if (item.kind === 'teach') {
      const disabled = teachDisabled
      const key = disabled ? 'master-btn-dark' : 'master-btn-gold'
      const drawnH = 172
      if (asset(key)) engine.drawAsset(key, box(x, iy, 420, drawnH))
      else engine.roundFill(box(x, iy, 420, drawnH), disabled ? '#2a2418' : '#5a3a16', 10)
      engine.wrapText(item.text ?? '', x + 210, iy + 86, 372, 36, { size: BTN_TYPE.size, tracking: BTN_TYPE.tracking, color: disabled ? GOLD_DIM : GOLD, align: 'center', baseline: 'middle', fontFamily: KAITI_FAMILY })
      hitInClip(engine, 'master-teach', box(x, iy - sy, 420, drawnH), () => {
        if (teachDisabled) { game.notify(teachLabel, 'deny'); return }
        if (picked) game.teach(picked)
      })
    } else if (item.kind === 'choice' && item.id) {
      const selected = picked === item.id
      const key = selected ? 'master-chip-selected' : 'master-chip-idle'
      if (asset(key)) engine.drawAsset(key, box(x, iy, CHIP.w, CHIP.h))
      else engine.roundFill(box(x, iy, CHIP.w, CHIP.h), selected ? '#5a3a16' : '#3a2a18', 10)
      const choice = choices.find((c) => c.id === item.id)!
      engine.text(choice.name, x + CHIP.w / 2, iy + CHIP.h / 2 - 14, { size: CHIP_NAME.size, tracking: CHIP_NAME.tracking, align: 'center', color: INK, baseline: 'middle', fontFamily: KAITI_FAMILY })
      engine.text(choice.subtitle, x + CHIP.w / 2, iy + CHIP.h / 2 + 18, { size: CHIP_SUB.size, tracking: CHIP_SUB.tracking, align: 'center', color: INK_SOFT, baseline: 'middle', fontFamily: KAITI_FAMILY })
      hitInClip(engine, `master-choice-${item.id}`, box(x, iy - sy, CHIP.w, CHIP.h), () => {
        picked = picked === item.id ? null : item.id!
        game.notify(picked ? `已选择${choice.name}` : '已取消选择')
      })
    }
  }
  ctx.restore()
  if (popup === 'master') drawHelpPopup(engine, game, '掌门说明', MASTER_HELP)
  if (masterConfirm) {
    const copy = masterConfirmCopy(game.save)
    if ('blocked' in copy) masterConfirm = false
    else {
      drawBeastActionConfirm(engine, copy, () => { masterConfirm = false; previewConfirm = false }, () => {
        if (copy.short) { game.notify(copy.reason || '资源不足', 'deny'); return }
        masterConfirm = false
        previewConfirm = false
        game.upgradeMaster()
      })
    }
  }
}
