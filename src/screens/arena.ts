import { box, Engine, KAITI_FAMILY, shiftRect } from '../engine'
import { COLORS, tabBarTop } from '../chrome'
import { asset, imageOf } from '../assets'
import { STAGE_CHAPTERS, STAGES } from '../vendor/data'
import { stageUnlocked } from '../vendor/logic/save'
import { FIRST_STAGE_ID } from '../vendor/logic/guide'
import type { GameStore } from '../store'
import { drawDuel } from './duel'
import { drawExtraGate, ensureExtraPack, extraPackMessage, retryExtraPack } from '../subpack'
import {
  TRIAL05_R2_BACK,
  TRIAL05_R2_BATTLE,
  TRIAL05_R2_CHAPTER,
  TRIAL05_R2_FOOTER_WOOD,
  TRIAL05_R2_ROW,
  TRIAL05_R2_SCROLL,
  TRIAL05_R2_TAB_TOP,
  TRIAL05_R2_TYPE,
  TRIAL05_R2_WINDOW,
  trial05ChipLabel,
  trial05RowPack,
} from '../trial05-r2'
import { drawTightMiddotText } from '../typography'
import { drawMaskedRgb } from '../compose-mask'

const CHAPTER_META = [
  { id: 'ch1', name: '山门初问', band: '炼气', title: '第一章 · 山门初问', anchor: '锚点 · 山门试剑', row: { x: 36, y: 195, w: 646, h: 162 }, plaqueY: 216, titleCy: 241.5, realmBox: [478, 277, 534, 306], anchorBox: [418, 320, 594, 349], lockY: null },
  { id: 'ch2', name: '竹海风波', band: '炼气', title: '第二章 · 竹海风波', anchor: '锚点 · 竹海伏击', row: { x: 36, y: 376, w: 646, h: 160 }, plaqueY: 395, titleCy: 420.5, realmBox: [478, 456, 534, 485], anchorBox: [416, 499, 597, 529], lockY: 424 },
  { id: 'ch3', name: '药谷问诊', band: '筑基', title: '第三章 · 药谷问诊', anchor: '锚点 · 药谷来试', row: { x: 36, y: 555, w: 646, h: 156 }, plaqueY: 573, titleCy: 598.5, realmBox: [478, 634, 534, 664], anchorBox: [417, 678, 596, 708], lockY: 602 },
  { id: 'ch4', name: '夜影临门', band: '筑基', title: '第四章 · 夜影临门', anchor: '锚点 · 夜探无影', row: { x: 36, y: 732, w: 646, h: 154 }, plaqueY: 749, titleCy: 774.5, realmBox: [478, 810, 534, 840], anchorBox: [416, 854, 596, 884], lockY: 778 },
  { id: 'ch5', name: '山外风雷', band: '金丹', title: '第五章 · 山外风雷', anchor: '锚点 · 雷坡对垒', row: { x: 36, y: 907, w: 646, h: 155 }, plaqueY: 926, titleCy: 951.5, realmBox: [478, 987, 534, 1016], anchorBox: [417, 1030, 596, 1060], lockY: 955 },
  { id: 'ch6', name: '金丹前路', band: '金丹', title: '第六章 · 金丹前路', anchor: '锚点 · 金丹前哨', row: { x: 36, y: 1082, w: 646, h: 155 }, plaqueY: 1103, titleCy: 1128.5, realmBox: [478, 1164, 534, 1193], anchorBox: [416, 1207, 596, 1237], lockY: 1128 },
] as const

const PLAQUE = { x: 354, w: 305, h: 51 }
const LOCK = { x: 328, w: 58, h: 86 }
const TITLE_CX = 506.5
const GOLD_TITLE = {
  size: 32,
  stroke: '#120C08',
  strokeWidth: 1.4,
  gradient: ['#E8C56A', '#A56C22'] as [string, string],
  shadow: { x: 1, y: 1, color: '#0A0704', alpha: 0.55 },
}
const INK_LINE = { size: 26, color: '#1A1410', stroke: '#1A1410', strokeWidth: 1 }
/** 章名按锁定字距松开（仍按墨界收间隔点）；不要整列套到锚点行。 */
const TITLE_TRACKING = 2.5
/** 锚点行只做最小收紧：略降字号，不跟章名一起加字距。 */
const ANCHOR_SIZE = 25

function realmBaseline(box: readonly number[]) {
  return (box[1]! + box[3]!) / 2
}

function drawChapterType(engine: Engine, chapter: (typeof CHAPTER_META)[number], locked: boolean) {
  if (asset('chapter-title-plaque-empty')) {
    engine.drawAsset('chapter-title-plaque-empty', box(PLAQUE.x, chapter.plaqueY, PLAQUE.w, PLAQUE.h))
  }
  drawTightMiddotText(engine, chapter.title, TITLE_CX, chapter.titleCy, {
    size: GOLD_TITLE.size,
    tracking: TITLE_TRACKING,
    align: 'center',
    baseline: 'middle',
    fontFamily: KAITI_FAMILY,
    stroke: GOLD_TITLE.stroke,
    strokeWidth: GOLD_TITLE.strokeWidth,
    gradient: GOLD_TITLE.gradient,
    shadow: GOLD_TITLE.shadow,
  })
  engine.text(chapter.band, TITLE_CX, realmBaseline(chapter.realmBox), {
    size: INK_LINE.size,
    align: 'center',
    baseline: 'middle',
    fontFamily: KAITI_FAMILY,
    color: INK_LINE.color,
    stroke: INK_LINE.stroke,
    strokeWidth: INK_LINE.strokeWidth,
  })
  const ay = chapter.anchorBox[1]
  const ah = chapter.anchorBox[3]
  const ruleW = 180
  const ruleH = 2
  const ruleY = ay! - 8 - ruleH
  engine.ctx.save()
  engine.ctx.globalAlpha = 0.7
  engine.fill(box(TITLE_CX - ruleW / 2, ruleY, ruleW, ruleH), '#5A4628')
  engine.ctx.restore()
  drawTightMiddotText(engine, chapter.anchor, TITLE_CX, (ay! + ah!) / 2, {
    size: ANCHOR_SIZE,
    align: 'center',
    baseline: 'middle',
    fontFamily: KAITI_FAMILY,
    color: INK_LINE.color,
    stroke: INK_LINE.stroke,
    strokeWidth: INK_LINE.strokeWidth,
  })
  if (locked && chapter.lockY != null && asset('icon-lock-gold')) {
    engine.drawAsset('icon-lock-gold', box(LOCK.x, chapter.lockY, LOCK.w, LOCK.h))
  }
}

const CHAPTER_BACK = { x: 38, y: 52, w: 140, h: 64 }
let chapterName: string | null = null
let selectedId: string | null = null
let arenaView: 'trial' | 'duel' = 'trial'
let lastKeptSelected: string | null = null

export function resetArenaNav(guideWantsShanmen: boolean) {
  if (guideWantsShanmen && !chapterName) chapterName = STAGE_CHAPTERS[0]!.name
}

export function openDuelLobby() {
  arenaView = 'duel'
  chapterName = null
  lastKeptSelected = null
}

export function closeDuelLobby() {
  arenaView = 'trial'
}

export function isDuelLobbyOpen() {
  return arenaView === 'duel'
}

export function closeStageList() {
  chapterName = null
  lastKeptSelected = null
}

/** 结算后列表选框：胜利落到下一场未通关（可跨章），全通停在最后一关，失败保持刚打的那一关。 */
export function syncStageSelectionAfterSettle(save: { cleared: Record<string, boolean> }, stageId: string, win: boolean) {
  const fought = STAGES.find((stage) => stage.id === stageId)
  if (!fought) return
  selectedId = stageId
  if (!chapterName) chapterName = fought.chapter
  if (!win) return
  const nextId = STAGES.find((stage) => stageUnlocked(save, stage.id) && !save.cleared[stage.id])?.id
  if (nextId) {
    const next = STAGES.find((stage) => stage.id === nextId)
    selectedId = nextId
    if (next) chapterName = next.chapter
  } else {
    chapterName = fought.chapter
  }
  lastKeptSelected = null
}

export function arenaStageSelection() {
  return { selectedId, chapterName }
}

export function drawArena(engine: Engine, game: GameStore) {
  if (game.save.guideStep !== 'done') arenaView = 'trial'
  if (arenaView === 'duel' && game.save.guideStep === 'done') {
    engine.clearScroll()
    drawDuel(engine, game, () => { arenaView = 'trial' })
    return
  }
  if (game.save.guideStep === 'trial' && !chapterName) chapterName = STAGE_CHAPTERS[0]!.name
  if (chapterName) {
    drawStageList(engine, game, chapterName)
    return
  }
  lastKeptSelected = null
  void ensureExtraPack()
  const last = CHAPTER_META[CHAPTER_META.length - 1]!
  const contentBottom = last.row.y + last.row.h + 80
  const viewBottom = tabBarTop(engine)
  const headerBottom = 180
  // 当前 chapters 底图不含烤页签；页签是独立一层叠在最上面。
  // 滚动层要画出第六章整张卡（到卡面下沿 1237，以及 1280 页脚木纹）。
  const artBottom = 1280
  const wood = '#2a1d12'
  engine.setScroll(Math.max(0, contentBottom - viewBottom))
  const sy = engine.scrollY
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, headerBottom, 720, viewBottom - headerBottom)
  ctx.clip()
  ctx.translate(0, -sy)
  const img = imageOf('trial-chapters')
  const meta = asset('trial-chapters')
  if (img && meta) {
    const srcH = meta.nativeH || img.height
    const srcW = meta.nativeW || img.width
    const cropH = artBottom
    engine.drawAssetSlice('trial-chapters', { x: 0, y: 0, w: 720, h: cropH }, { x: 0, y: 0, w: srcW, h: srcH * (cropH / 1280) })
    if (contentBottom > cropH) engine.fill(box(0, cropH, 720, contentBottom - cropH), wood)
  } else {
    engine.drawAsset('trial-chapters')
    if (contentBottom > artBottom) engine.fill(box(0, artBottom, 720, contentBottom - artBottom), wood)
  }
  ctx.restore()
  // 题匾与返回钉在顶部，不随列表滚动
  const headerImg = imageOf('trial-chapters')
  if (headerImg) {
    const srcH = (headerBottom / 1280) * (headerImg.height || 960)
    engine.drawAssetSlice('trial-chapters', { x: 0, y: 0, w: 720, h: headerBottom }, { x: 0, y: 0, w: headerImg.width, h: srcH })
  } else {
    engine.fill(box(0, 0, 720, headerBottom), '#1a140e')
  }
  const chapterBack = engine.insetHud(CHAPTER_BACK)
  engine.drawAsset('btn-back', chapterBack)
  engine.hit('chapter-back', chapterBack, () => game.tab('home'))
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, headerBottom, 720, viewBottom - headerBottom)
  ctx.clip()
  ctx.translate(0, -sy)
  for (const chapter of CHAPTER_META) {
    const first = STAGES.find((stage) => stage.chapter === chapter.name)
    const locked = Boolean(first && !stageUnlocked(game.save, first.id) && chapter.id !== 'ch1')
    const unlocked = !locked
    const y = chapter.row.y
    drawChapterType(engine, chapter, locked)
    const hit = { x: chapter.row.x, y: y - sy, w: chapter.row.w, h: chapter.row.h }
    const top = Math.max(hit.y, headerBottom)
    const bottom = Math.min(hit.y + hit.h, viewBottom)
    if (bottom - top > 8) {
      engine.hit(chapter.id, { x: hit.x, y: top, w: hit.w, h: bottom - top }, () => {
        if (!unlocked) { game.notify('此章尚未开启', 'deny'); return }
        chapterName = chapter.name
        selectedId = null
        lastKeptSelected = null
      })
    }
  }
  ctx.restore()
}

function drawChapterBanner(engine: Engine, name: string) {
  const index = STAGE_CHAPTERS.findIndex((chapter) => chapter.name === name)
  if (index < 0) return
  const key = `trial05-banner-ch${index + 1}`
  if (!asset(key) || !asset('trial05-opening-mask')) return
  drawMaskedRgb(engine, key, 'trial05-opening-mask', TRIAL05_R2_WINDOW)
}

function stageScrollRect(engine: Engine) {
  const dy = tabBarTop(engine) - TRIAL05_R2_TAB_TOP
  const s = TRIAL05_R2_SCROLL
  return { x: s.x, y: s.y, w: s.w, h: s.h + dy }
}

function keepSelectedVisible(engine: Engine, pack: { rows: { y: number; h: number }[]; contentH: number }, index: number) {
  const slot = pack.rows[index]
  const view = stageScrollRect(engine).h
  const max = Math.max(0, pack.contentH - view)
  let y = engine.scrollY
  const pad = 24
  if (slot) {
    if (slot.y < y) y = slot.y
    if (slot.y + slot.h + pad > y + view) y = slot.y + slot.h + pad - view
  }
  engine.setScroll(max, y)
}

function drawStageList(engine: Engine, game: GameStore, name: string) {
  void ensureExtraPack()
  if (!asset('trial05-bg') || !imageOf('trial05-bg')) {
    if (extraPackMessage()) {
      drawExtraGate(engine, () => { void retryExtraPack() })
      return
    }
    engine.clearScroll()
    engine.fill(box(0, 0, 720, 1280), '#1a140e')
    engine.text('正在载入试剑关卡…', 360, 600, { size: 26, align: 'center', color: COLORS.GOLD })
    return
  }

  const chapter = CHAPTER_META.find((entry) => entry.name === name)
  const group = STAGES.filter((stage) => stage.chapter === name)
  const nextId = STAGES.find((stage) => stageUnlocked(game.save, stage.id) && !game.save.cleared[stage.id])?.id
  if (!selectedId) selectedId = game.save.guideStep === 'trial' ? FIRST_STAGE_ID : (nextId ?? group[0]?.id ?? null)
  const selectedIndex = Math.max(0, group.findIndex((stage) => stage.id === selectedId))
  const pack = trial05RowPack(group.length, selectedIndex)

  if (selectedId !== lastKeptSelected) {
    keepSelectedVisible(engine, pack, selectedIndex)
    lastKeptSelected = selectedId
  } else {
    // 只更新滚动上限，不要传入 y，更不要每帧滚到 contentH-view（会折掉首屏 1–4 关和第 5 关手动滚动）。
    const max = Math.max(0, pack.contentH - stageScrollRect(engine).h)
    engine.setScroll(max)
  }

  engine.drawAsset('trial05-bg')
  drawChapterBanner(engine, name)
  if (name === TRIAL05_R2_CHAPTER) {
    engine.drawAsset('trial05-title')
  } else {
    const title = TRIAL05_R2_TYPE.title
    const sub = TRIAL05_R2_TYPE.sub
    engine.text(name, title.cx, title.baseline, { size: title.size, align: 'center', color: title.color, stroke: title.stroke, strokeWidth: title.strokeWidth, bold: true, fontFamily: KAITI_FAMILY })
    if (chapter) {
      const index = CHAPTER_META.findIndex((entry) => entry.name === name) + 1
      drawTightMiddotText(engine, `第${index}章 · ${chapter.band}`, sub.cx, sub.baseline, { size: sub.size, align: 'center', color: sub.color, stroke: sub.stroke, strokeWidth: sub.strokeWidth, fontFamily: KAITI_FAMILY })
    }
  }

  const stageBack = engine.insetHud(TRIAL05_R2_BACK)
  engine.drawAsset('trial05-back', stageBack)
  engine.hit('stage-back', stageBack, () => {
    chapterName = null
    selectedId = null
    lastKeptSelected = null
    engine.clearScroll()
  })

  const ctx = engine.ctx
  const scroll = stageScrollRect(engine)
  const scrollY = engine.scrollY
  ctx.save()
  ctx.beginPath()
  ctx.rect(scroll.x, scroll.y, scroll.w, scroll.h)
  ctx.clip()
  // 滚动区露出原画木纹，再叠关卡条
  engine.drawAsset('trial05-bg')
  group.forEach((stage, i) => {
    const slot = pack.rows[i]
    if (!slot) return
    const y = scroll.y + slot.y - scrollY
    const row = { x: TRIAL05_R2_ROW.x, y, w: TRIAL05_R2_ROW.w, h: slot.h }
    const unlocked = stageUnlocked(game.save, stage.id)
    const beaten = Boolean(game.save.cleared[stage.id])
    const current = stage.id === nextId
    const on = selectedId === stage.id
    const globalIndex = STAGES.findIndex((entry) => entry.id === stage.id)
    const isAnchor = stage.id === 'shanmen' || (globalIndex % 5 === 0 && Boolean(chapter && chapter.anchor.includes(stage.name)))
    engine.drawAsset(on ? 'trial05-row-selected' : 'trial05-row-idle', row)
    const typ = TRIAL05_R2_TYPE
    const nameY = y + slot.h / 2 + typ.nameBaselineFromCenter
    const localIndex = i + 1
    engine.text(`第${localIndex}关`, typ.indexX, nameY, { size: typ.nameSize, color: typ.nameColor, stroke: typ.nameColor, strokeWidth: typ.nameStroke, fontFamily: KAITI_FAMILY })
    engine.text(stage.name, typ.nameX, nameY, { size: typ.nameSize, color: typ.nameColor, stroke: typ.nameColor, strokeWidth: typ.nameStroke, fontFamily: KAITI_FAMILY })
    const chipRelY = on ? typ.chip.selectedRelY : typ.chip.idleRelY
    const chip = { x: typ.chip.x, y: y + chipRelY, w: typ.chip.w, h: typ.chip.h }
    engine.drawAsset('trial05-chip', chip)
    const label = trial05ChipLabel({ unlocked, beaten, current, isAnchor })
    engine.text(label, typ.chip.x + typ.chip.w / 2, chip.y + typ.chip.h / 2 + typ.chip.baselineFromCenter, {
      size: typ.chipSize,
      align: 'center',
      color: typ.chipColor,
      stroke: typ.chipStrokeColor,
      strokeWidth: typ.chipStroke,
      fontFamily: KAITI_FAMILY,
    })
    const hit = { ...row }
    // 只登记落在滚动视口内的部分，避免点到页脚下的关卡
    const top = Math.max(hit.y, scroll.y)
    const bottom = Math.min(hit.y + hit.h, scroll.y + scroll.h)
    if (bottom - top > 8) {
      engine.hit(`stage-${stage.id}`, { x: hit.x, y: top, w: hit.w, h: bottom - top }, () => {
        if (!unlocked) { game.notify('请先通过前面的试剑', 'deny'); return }
        selectedId = stage.id
      })
    }
  })
  ctx.restore()

  const tabDy = tabBarTop(engine) - TRIAL05_R2_TAB_TOP
  const footer = shiftRect(TRIAL05_R2_FOOTER_WOOD, { dx: 0, dy: tabDy })
  const battle = shiftRect(TRIAL05_R2_BATTLE, { dx: 0, dy: tabDy })
  engine.drawAsset('trial05-footer-wood', footer)
  engine.drawAsset('trial05-battle', battle)
  const shanmen = selectedId === FIRST_STAGE_ID
  engine.hit('start-fight', battle, () => {
    if (!selectedId) { game.notify('请先选择关卡', 'deny'); return }
    game.startFight('stage', selectedId)
  }, false, shanmen ? 'stage-shanmen' : undefined)
}
