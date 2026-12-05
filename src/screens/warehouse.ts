import { asset, imageOf } from '../assets'
import { click } from '../audio'
import { ensureExtraPack, extraPackMessage } from '../subpack'
import { COLORS } from '../chrome'
import { box, DESIGN_H, Engine, KAITI_FAMILY, engineFontFamily, shiftRect } from '../engine'
import type { GameStore } from '../store'
import { itemDefOf, SLOT_KIND, templateOf } from '../vendor/data'
import { lateLock } from '../vendor/logic/guide'
import { enhanceCost, equippedBy, itemOf, itemStatLines } from '../vendor/logic/inventory'
import type { GearSlot, ItemInstance } from '../vendor/types'
import { drawInspectStatAtoms, wrapStatAtomLines } from '../typography'
import {
  filterWarehouse,
  gridCell,
  WAREHOUSE_BACK,
  WAREHOUSE_CELL_WELL,
  WAREHOUSE_DETAIL_BTN,
  WAREHOUSE_EQUIP_BTN,
  WAREHOUSE_GRID,
  WAREHOUSE_INSPECT,
  WAREHOUSE_TAB_BOX,
  WAREHOUSE_TAB_KEY,
  WAREHOUSE_TABS,
  WAREHOUSE_TITLE,
  type WarehouseTab,
} from '../warehouse-layout'
import { drawItemIcon } from './item-icon'
import { COMPARE_GOLD, COMPARE_GOLD_STROKE, COMPARE_INK, COMPARE_SLOTS, compareStatLines, sharedStatBaselines } from '../gear-compare'
import {
  ENHANCE_COMPONENTS,
  ENHANCE_COST_ICON,
  ENHANCE_FEEDBACK,
  ENHANCE_HOTSPOTS,
  ENHANCE_VIEWPORT,
  LIVE_TEXT,
  enhanceBackgroundKey,
  enhanceDisplayModel,
  feedbackOpacity,
  statDelta,
  type EnhanceFilter,
} from '../enhance-layout'

const EQUIPPED_MARK = {
  size: 22,
  baseline: 41.6,
  color: 'rgb(181, 67, 42)',
  stroke: 'rgba(42, 20, 16, 0.90196)',
  strokeWidth: 0.8,
  glyphs: [
    { ch: '已', x: 19.2 },
    { ch: '装', x: 41.2 },
    { ch: '备', x: 63.2 },
  ],
} as const

function drawEquippedMark(engine: Engine, cell: { x: number; y: number }) {
  for (const glyph of EQUIPPED_MARK.glyphs) {
    engine.text(glyph.ch, cell.x + glyph.x, cell.y + EQUIPPED_MARK.baseline, {
      size: EQUIPPED_MARK.size,
      tracking: 0,
      color: EQUIPPED_MARK.color,
      stroke: EQUIPPED_MARK.stroke,
      strokeWidth: EQUIPPED_MARK.strokeWidth,
      align: 'left',
      baseline: 'alphabetic',
      fontFamily: KAITI_FAMILY,
    })
  }
}

type Panel = 'list' | 'enhance' | 'recipient' | 'replace'

let filter: WarehouseTab = '全部'
let selectedId: string | null = null
let panel: Panel = 'list'
let contextKey = ''
let detailOpen = false
let enhanceFeedback: { before: ItemInstance; after: ItemInstance; startedAt: number } | null = null
let lastEnhanceScroll = 0
let enhanceScrollStill = 0

function syncContext(game: GameStore) {
  const page = game.page
  const discipleId = page.name === 'warehouse' ? page.discipleId : undefined
  const slot = page.name === 'warehouse' ? page.slot : undefined
  const key = `${discipleId ?? ''}:${slot ?? ''}`
  if (key !== contextKey) {
    contextKey = key
    filter = slot ? SLOT_KIND[slot] : '全部'
    selectedId = null
    panel = 'list'
    enhanceFeedback = null
    detailOpen = false
    lastEnhanceScroll = 0
    enhanceScrollStill = 0
  }
}


/** 材料检视不画「装备」钮，用检视板两钮之间同高度的宣纸铺住左侧空壳，详情位置不动。 */
function coverInspectEquipShell(engine: Engine) {
  const meta = asset('warehouse-inspect')
  if (!meta || !imageOf('warehouse-inspect')) return
  const padX = 10
  const dest = box(
    WAREHOUSE_EQUIP_BTN.x - padX,
    WAREHOUSE_EQUIP_BTN.y - 6,
    WAREHOUSE_EQUIP_BTN.w + padX * 2,
    WAREHOUSE_EQUIP_BTN.h + 16,
  )
  const scaleX = meta.nativeW / meta.w
  const gapSrcX = 322
  const gapSrcW = 28
  const tileW = gapSrcW / scaleX
  const fillBand = (destY: number, destH: number, srcY: number, srcH: number) => {
    if (destH <= 0 || srcH <= 0) return
    let x = dest.x
    let left = dest.w
    while (left > 0) {
      const w = Math.min(tileW, left)
      engine.drawAssetSlice('warehouse-inspect', box(x, destY, w, destH), box(gapSrcX, srcY, w * scaleX, srcH))
      x += w
      left -= w
    }
  }
  // y 与底图 1:1。钮身用同排缝里的宣纸，上下沿用最接近的干净缝。
  const y0 = dest.y
  const y1 = dest.y + dest.h
  const native = (y: number) => y - meta.y
  const midTop = Math.max(y0, meta.y + 156)
  const midBot = Math.min(y1, meta.y + 238)
  if (midTop > y0) fillBand(y0, midTop - y0, native(y0), midTop - y0)
  if (midBot > midTop) fillBand(midTop, midBot - midTop, 156, midBot - midTop)
}

export function drawWarehouse(engine: Engine, game: GameStore) {
  syncContext(game)
  const page = game.page
  const discipleId = page.name === 'warehouse' ? page.discipleId : undefined
  const slot = page.name === 'warehouse' ? page.slot : undefined
  const picking = Boolean(discipleId && slot)
  const locked = lateLock(game.save)
  const items = filterWarehouse(game.save.inventory, picking && slot ? SLOT_KIND[slot] : filter)
  const selected = itemOf(game.save.inventory, selectedId)

  if (panel === 'enhance' && selected && selected.kind !== '材料') {
    drawEnhance(engine, game, selected, locked)
    return
  }
  if (panel === 'replace' && selected && discipleId) {
    drawReplace(engine, game, selected, discipleId, slot)
    return
  }

  if (asset('warehouse-bg')) engine.drawAsset('warehouse-bg')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')

  const warehouseBack = engine.insetHud(WAREHOUSE_BACK)
  if (asset('btn-back')) engine.drawAsset('btn-back', warehouseBack)
  engine.hit('warehouse-back', warehouseBack, () => { click(); game.back() })

  if (picking && slot) {
    engine.text(`选择${SLOT_KIND[slot]}`, 360, 217, {
      size: 28,
      align: 'center',
      baseline: 'alphabetic',
      color: COLORS.GOLD,
      stroke: COLORS.GOLD_STROKE,
      fontFamily: KAITI_FAMILY,
    })
  }

  if (!picking) {
    for (const tab of WAREHOUSE_TABS) {
      const dest = WAREHOUSE_TAB_BOX[tab]
      const key = WAREHOUSE_TAB_KEY[tab]
      const art = `warehouse-tab-${key}-${filter === tab ? 'selected' : 'idle'}`
      if (asset(art)) engine.drawAsset(art, dest)
      else {
        engine.roundFill(dest, filter === tab ? '#5a3a16' : '#3a2a18', 8)
        engine.text(tab, dest.x + dest.w / 2, dest.y + dest.h * 0.68, { size: 22, align: 'center', color: COLORS.GOLD })
      }
      engine.hit(`warehouse-tab-${key}`, dest, () => {
        click()
        filter = tab
        if (selected && filter !== '全部' && selected.kind !== tab) selectedId = null
      })
    }
  }

  const minCells = WAREHOUSE_GRID.cols * WAREHOUSE_GRID.rows
  const rows = Math.max(WAREHOUSE_GRID.rows, Math.ceil(Math.max(items.length, minCells) / WAREHOUSE_GRID.cols))
  const contentH = rows * WAREHOUSE_GRID.cellH
  engine.setScroll(Math.max(0, contentH - WAREHOUSE_GRID.h))
  const sy = engine.scrollY

  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(WAREHOUSE_GRID.x, WAREHOUSE_GRID.y, WAREHOUSE_GRID.w, WAREHOUSE_GRID.h)
  ctx.clip()
  ctx.translate(0, -sy)

  if (game.save.inventory.length === 0) {
    ctx.restore()
    engine.wrapText('仓库还是空的。试剑首通与再战都有机会落下装备或材料。', 80, 480, 560, 36, { size: 22, color: COLORS.GOLD })
  } else {
    const emptyCategory = items.length === 0
    const total = Math.max(items.length, minCells)
    for (let i = 0; i < total; i++) {
      const item = items[i] ?? null
      const cell = gridCell(i)
      if (asset('warehouse-cell')) engine.drawAsset('warehouse-cell', cell)
      else engine.roundFill(cell, 'rgba(42,30,18,0.9)', 8)
      if (item) {
        const well = box(cell.x + WAREHOUSE_CELL_WELL.x, cell.y + WAREHOUSE_CELL_WELL.y, WAREHOUSE_CELL_WELL.w, WAREHOUSE_CELL_WELL.h)
        drawItemIcon(engine, item.defId, well)
        const label = item.kind !== '材料' && item.level > 0 ? `${item.name} · ${item.level}级` : item.name
        engine.text(label, cell.x + cell.w / 2, cell.y + 168, { size: 16, align: 'center', color: '#312014', maxWidth: cell.w - 10 })
        const worn = item.kind !== '材料' && Boolean(equippedBy(game.save, item.id))
        if (worn) drawEquippedMark(engine, cell)
        if (item.kind === '材料' && item.qty > 1) {
          const marks = `\u00D7${item.qty}`
          Array.from(marks).forEach((ch, i) => {
            engine.text(ch, cell.x + 19.2 + i * 22, cell.y + 41.6, {
              size: 22,
              tracking: 0,
              color: EQUIPPED_MARK.color,
              stroke: EQUIPPED_MARK.stroke,
              strokeWidth: EQUIPPED_MARK.strokeWidth,
              align: 'left',
              baseline: 'alphabetic',
              fontFamily: KAITI_FAMILY,
            })
          })
        }
        if (selectedId === item.id) engine.stroke(cell, COLORS.GOLD, 3)
      }
      engine.hit(`warehouse-cell-${i}`, box(cell.x, cell.y - sy, cell.w, cell.h), () => {
        if (!item) return
        click()
        selectedId = item.id
      })
    }
    ctx.restore()
    if (emptyCategory) {
      engine.text('这一类暂时没有物品。', 360, 502, { size: 22, align: 'center', color: '#F0D4A2', fontFamily: KAITI_FAMILY })
    }
  }

  if (selected) {
    const dock = engine.hudGroupDelta([WAREHOUSE_INSPECT, WAREHOUSE_EQUIP_BTN, WAREHOUSE_DETAIL_BTN])
    const inspectBox = shiftRect(WAREHOUSE_INSPECT, dock)
    const equipBtn = shiftRect(WAREHOUSE_EQUIP_BTN, dock)
    const detailBtn = shiftRect(WAREHOUSE_DETAIL_BTN, dock)
    if (asset('warehouse-inspect')) engine.shiftAsset('warehouse-inspect', dock)
    else engine.roundFill(inspectBox, 'rgba(42,30,18,0.96)', 12)
    const titleLine = selected.kind !== '材料' && selected.level > 0 ? `${selected.name} · ${selected.level}级` : selected.name
    engine.text(titleLine, 360, 1066 + dock.dy, { size: 38, tracking: 0, align: 'center', color: '#D1A163', fontFamily: KAITI_FAMILY, maxWidth: 500 })
    engine.text(selected.quality, 250, 1123 + dock.dy, { size: 30, tracking: 0, align: 'center', color: '#5A4030', fontFamily: KAITI_FAMILY })
    engine.ctx.save()
    engine.ctx.translate(dock.dx, dock.dy)
    drawInspectStatAtoms(engine, inspectStatAtoms(selected))
    engine.ctx.restore()
    const wearer = equippedBy(game.save, selected.id)
    const equipLabel = picking && wearer === discipleId ? '卸下' : '装备'
    if (selected.kind !== '材料') {
      engine.text(equipLabel, equipBtn.x + equipBtn.w / 2, equipBtn.y + 46, {
        size: 24,
        align: 'center',
        color: COLORS.GOLD,
        stroke: COLORS.GOLD_STROKE,
      })
      engine.hit('warehouse-equip', equipBtn, () => {
        if (locked) {
          game.notify(locked, 'deny')
          return
        }
        click()
        if (picking && discipleId) tryEquip(game, selected, discipleId, slot)
        else panel = 'recipient'
      })
    } else {
      engine.ctx.save()
      engine.ctx.translate(dock.dx, dock.dy)
      coverInspectEquipShell(engine)
      engine.ctx.restore()
    }
    engine.text('详情', detailBtn.x + detailBtn.w / 2, detailBtn.y + 46, {
      size: 24,
      align: 'center',
      color: COLORS.GOLD,
      stroke: COLORS.GOLD_STROKE,
    })
    engine.hit('warehouse-enhance', detailBtn, () => {
      click()
      detailOpen = true
    })
  }

  if (detailOpen && selected) drawItemDetail(engine, game, selected, locked)
  if (panel === 'recipient' && selected && selected.kind !== '材料') drawRecipient(engine, game, selected)
}

function drawItemDetail(engine: Engine, game: GameStore, selected: ItemInstance, locked: string | null) {
  void ensureExtraPack()
  engine.fill(box(0, 0, 720, 1280), `rgba(14, 10, 8, ${168 / 255})`)
  engine.hit('item-detail-block', box(0, 0, 720, 1280), () => {})
  const shell = box(50, 409, 620, 462)
  if (asset('detail-popup-bio')) engine.drawAsset('detail-popup-bio', shell)
  else {
    engine.roundFill(shell, 'rgba(42,30,18,0.96)', 16)
    engine.stroke(shell, COLORS.GOLD_STROKE, 2)
  }
  engine.text('详情', 360, 468, { size: 44, tracking: 16, align: 'center', fontFamily: KAITI_FAMILY, color: COLORS.GOLD, stroke: '#3A220C', strokeWidth: 1.2, gradient: ['#ECD384', '#B07E38'], bold: true })
  const paper = box(108, 501, 504, 250)
  const title = selected.kind !== '材料' && selected.level > 0 ? `${selected.name} · ${selected.level}级` : selected.name
  engine.text(title, 360, 560, { size: 36, align: 'center', fontFamily: KAITI_FAMILY, color: '#1A1410', bold: true })
  engine.text(`${selected.quality} · ${selected.kind}`, 360, 610, { size: 24, align: 'center', fontFamily: KAITI_FAMILY, color: '#2F544D' })
  const bodyLines = selected.kind === '材料'
    ? [`持有 ${selected.qty}。`, '用于强化装备，不能直接装备。']
    : wrapStatAtomLines(engine, itemStatLines(selected), 28, 1, '　', paper.w - 24, 3)
  let bodyY = 660
  for (const line of bodyLines) {
    engine.text(line, 360, bodyY, { size: 28, tracking: 1, align: 'center', fontFamily: KAITI_FAMILY, color: '#1A1410' })
    bodyY += 42
  }
  const close = box(90, 760, 216, 80)
  const next = box(414, 760, 216, 80)
  if (asset('detail-btn-cancel')) engine.drawAsset('detail-btn-cancel', close)
  else engine.roundFill(close, '#3a2a18', 10)
  engine.text('关闭', close.x + close.w / 2, close.y + 52, { size: 26, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
  engine.hit('item-detail-close', close, () => { click(); detailOpen = false })
  if (selected.kind !== '材料') {
    if (asset('detail-btn-confirm')) engine.drawAsset('detail-btn-confirm', next)
    else engine.roundFill(next, '#5a3a16', 10)
    engine.text('去强化', next.x + next.w / 2, next.y + 52, { size: 26, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
    engine.hit('item-detail-enhance', next, () => {
      if (locked) { game.notify(locked, 'deny'); return }
      click()
      detailOpen = false
      panel = 'enhance'
    })
  }
}

function inspectStatAtoms(item: ItemInstance) {
  if (item.kind === '材料') return [`持有 ${item.qty}`]
  return itemStatLines(item)
}

export function prepareWarehouseInspect(game: GameStore, itemId: string, openDetail = false) {
  syncContext(game)
  selectedId = itemId
  detailOpen = openDetail
  panel = 'list'
}

function currentEquipped(game: GameStore, discipleId: string, slot: GearSlot) {
  const progress = game.save.disciples[discipleId]
  if (!progress) return null
  const id = slot === 'weapon' ? progress.weaponId : slot === 'armor' ? progress.armorId : slot === 'charm' ? progress.charmId : progress.fabaoId
  return itemOf(game.save.inventory, id)
}

function tryEquip(game: GameStore, item: ItemInstance, discipleId: string, slot?: GearSlot) {
  const worn = equippedBy(game.save, item.id)
  if (worn === discipleId && slot) {
    game.unequipItem(discipleId, slot)
    game.back()
    return
  }
  const current = slot ? currentEquipped(game, discipleId, slot) : null
  if (current && current.id !== item.id) {
    panel = 'replace'
    return
  }
  game.equipItem(discipleId, item.id, slot)
  game.back()
}

function drawRecipient(engine: Engine, game: GameStore, item: ItemInstance) {
  engine.fill(box(0, 0, 720, 1280), 'rgba(0,0,0,0.62)')
  engine.hit('warehouse-recipient-block', box(0, 0, 720, 1280), () => {})
  const card = box(70, 200, 580, 820)
  engine.roundFill(card, 'rgba(42,30,18,0.96)', 16)
  engine.stroke(card, COLORS.GOLD_STROKE, 2)
  engine.text(`装备「${item.name}」`, 360, 270, { size: 30, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  engine.wrapText('选一名已入门弟子。转交会从原装备者身上卸下，强化等级不变。', 110, 320, 500, 32, { size: 20, color: COLORS.GOLD })
  const ids = Object.keys(game.save.disciples)
  ids.forEach((id, i) => {
    const y = 420 + i * 80
    if (y > 900) return
    const row = box(120, y, 480, 68)
    const worn = equippedBy(game.save, item.id) === id
    engine.roundFill(row, '#3a2a18', 10)
    engine.text(`${templateOf(id).name}${worn ? ' · 卸下' : ' · 装备'}`, 360, y + 44, { size: 24, align: 'center', color: COLORS.GOLD })
    engine.hit(`warehouse-give-${id}`, row, () => {
      if (worn) {
        const gearSlot: GearSlot = item.kind === '兵器' ? 'weapon' : item.kind === '甲胄' ? 'armor' : item.kind === '灵佩' ? 'charm' : 'fabao'
        game.unequipItem(id, gearSlot)
      } else game.equipItem(id, item.id)
      panel = 'list'
    })
  })
  const cancel = box(180, 940, 360, 64)
  engine.roundFill(cancel, '#3a2a18', 10)
  engine.text('取消', 360, 982, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.hit('warehouse-recipient-cancel', cancel, () => { click(); panel = 'list' })
}

function textInWell(engine: Engine, value: string, well: { x: number; y: number; w: number; h: number }, opts: Parameters<Engine['text']>[3] = {}) {
  engine.text(value, well.x + well.w / 2, well.y + well.h / 2, { align: 'center', baseline: 'middle', maxWidth: well.w - 8, ...opts })
}

function drawCompareColumn(engine: Engine, item: ItemInstance | null, icon: { x: number; y: number; w: number; h: number }, name: { x: number; y: number; w: number; h: number }, stats: { x: number; y: number; w: number; h: number }) {
  if (!item) return
  drawItemIcon(engine, item.defId, icon)
  textInWell(engine, item.name, name, { size: 30, color: COMPARE_GOLD, stroke: COMPARE_GOLD_STROKE, strokeWidth: 1, bold: true })
  const lines = compareStatLines(item)
  const bases = sharedStatBaselines(lines.length)
  lines.forEach((line, i) => {
    engine.text(line, stats.x + stats.w / 2, bases[i] ?? (stats.y + 28 + i * 38), { size: 26, align: 'center', color: COMPARE_INK, maxWidth: stats.w - 8 })
  })
}

function drawReplace(engine: Engine, game: GameStore, item: ItemInstance, discipleId: string, slot?: GearSlot) {
  engine.clearScroll()
  engine.hit('warehouse-replace-block', box(0, 0, 720, 1280), () => {})
  if (asset('gear-compare-board')) engine.drawAsset('gear-compare-board')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')
  const current = slot ? currentEquipped(game, discipleId, slot) : null
  const slots = COMPARE_SLOTS
  textInWell(engine, '当前', slots.headerLeft, { size: 36, color: COMPARE_GOLD, stroke: COMPARE_GOLD_STROKE, strokeWidth: 1.2 })
  textInWell(engine, '选中', slots.headerRight, { size: 36, color: COMPARE_GOLD, stroke: COMPARE_GOLD_STROKE, strokeWidth: 1.2 })
  drawCompareColumn(engine, current, slots.iconLeft, slots.nameLeft, slots.statsLeft)
  drawCompareColumn(engine, item, slots.iconRight, slots.nameRight, slots.statsRight)
  engine.hit('warehouse-replace-no', box(slots.cancel.x, slots.cancel.y, slots.cancel.w, slots.cancel.h), () => { click(); panel = 'list' })
  engine.hit('warehouse-replace-yes', box(slots.replace.x, slots.replace.y, slots.replace.w, slots.replace.h), () => {
    game.equipItem(discipleId, item.id, slot)
    panel = 'list'
    game.back()
  })
}

function drawTracked(
  engine: Engine,
  text: string,
  x: number,
  y: number,
  opts: { size: number; tracking: number; color: string; stroke?: string; strokeWidth?: number; align?: 'left' | 'center' | 'right' },
) {
  const chars = Array.from(text)
  const ctx = engine.ctx
  ctx.font = `${opts.size}px ${engineFontFamily()}`
  let width = 0
  for (let i = 0; i < chars.length; i++) {
    width += ctx.measureText(chars[i]!).width
    if (i < chars.length - 1) width += opts.tracking
  }
  let cursor = x
  if (opts.align === 'center') cursor = x - width / 2
  if (opts.align === 'right') cursor = x - width
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!
    engine.text(ch, cursor, y, {
      size: opts.size,
      color: opts.color,
      stroke: opts.stroke,
      strokeWidth: opts.strokeWidth,
      align: 'left',
    })
    cursor += ctx.measureText(ch).width + opts.tracking
  }
}

function feedbackItem(live: ItemInstance, now: number) {
  if (!enhanceFeedback || enhanceFeedback.after.id !== live.id) return live
  const ms = now - enhanceFeedback.startedAt
  if (ms >= ENHANCE_FEEDBACK.duration) {
    enhanceFeedback = null
    detailOpen = false
    return live
  }
  return ms < ENHANCE_FEEDBACK.swap ? enhanceFeedback.before : enhanceFeedback.after
}

function drawEnhance(engine: Engine, game: GameStore, item: ItemInstance, locked: string | null) {
  void ensureExtraPack()
  const now = Date.now()
  const displayed = feedbackItem(item, now)
  const model = enhanceDisplayModel(displayed, locked, game.save)
  const bgKey = enhanceBackgroundKey(filter as EnhanceFilter, model.overflow, model.disabled)
  if (!imageOf(bgKey)) {
    engine.clearScroll()
    engine.fill({ x: 0, y: 0, w: 720, h: 1280 }, '#1a140e')
    engine.text(extraPackMessage() || '正在载入强化页…', 360, 600, { size: 26, align: 'center', color: COLORS.GOLD })
    return
  }

  if (model.overflow) {
    const max = Math.max(0, model.contentHeight - ENHANCE_VIEWPORT.h)
    engine.setScroll(max)
    if (engine.scrollY === lastEnhanceScroll) enhanceScrollStill += 1
    else enhanceScrollStill = 0
    lastEnhanceScroll = engine.scrollY
    if (enhanceScrollStill >= 2 && model.snapPoints.length) {
      const target = model.snapPoints.reduce((best, point) => (Math.abs(point - engine.scrollY) < Math.abs(best - engine.scrollY) ? point : best))
      engine.setScroll(max, target)
      lastEnhanceScroll = engine.scrollY
    }
  } else {
    engine.clearScroll()
    lastEnhanceScroll = 0
    enhanceScrollStill = 0
  }

  engine.drawAsset(bgKey)
  if (imageOf('enhance-tab-fill')) engine.drawAsset('enhance-tab-fill')
  const gear = model.overflow
    ? { x: ENHANCE_VIEWPORT.x + ENHANCE_COST_ICON.gearOverflow.x, y: ENHANCE_VIEWPORT.y + ENHANCE_COST_ICON.gearOverflow.y - engine.scrollY, w: ENHANCE_COST_ICON.gearOverflow.w, h: ENHANCE_COST_ICON.gearOverflow.h }
    : ENHANCE_COST_ICON.gearDefaultRendered

  if (model.useDefaultScene) {
    drawItemIcon(engine, displayed.defId, gear)
    drawTracked(engine, displayed.name, LIVE_TEXT.name.centerX, LIVE_TEXT.name.baseline, { size: LIVE_TEXT.name.size, tracking: LIVE_TEXT.name.tracking, color: LIVE_TEXT.name.color, align: 'center' })
    drawTracked(engine, displayed.quality, LIVE_TEXT.quality.centerX, LIVE_TEXT.quality.baseline, { size: LIVE_TEXT.quality.size, tracking: LIVE_TEXT.quality.tracking, color: LIVE_TEXT.quality.color, align: 'center' })
    const pair = model.fields[0]?.texts ?? []
    if (pair.length === 2) {
      drawTracked(engine, pair[0]!, 254, LIVE_TEXT.attr.baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
      drawTracked(engine, pair[1]!, 473, LIVE_TEXT.attr.baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
      drawEnhanceDeltas(engine, pair[0]!, 254, LIVE_TEXT.attr.baseline, now)
      drawEnhanceDeltas(engine, pair[1]!, 473, LIVE_TEXT.attr.baseline, now)
    } else if (pair.length === 1) {
      drawTracked(engine, pair[0]!, 360, LIVE_TEXT.attr.baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
      drawEnhanceDeltas(engine, pair[0]!, 473, LIVE_TEXT.attr.baseline, now)
    }
  } else {
    const vp = ENHANCE_VIEWPORT
    const sy = engine.scrollY
    const ctx = engine.ctx
    ctx.save()
    ctx.beginPath()
    ctx.rect(vp.x, vp.y, vp.w, vp.h)
    ctx.clip()
    const at = (x: number, y: number, w: number, h: number) => ({ x: vp.x + x, y: vp.y + y - sy, w, h })
    engine.drawAsset(ENHANCE_COMPONENTS.jade.key, at(ENHANCE_COMPONENTS.jade.x, ENHANCE_COMPONENTS.jade.y, ENHANCE_COMPONENTS.jade.w, ENHANCE_COMPONENTS.jade.h))
    drawItemIcon(engine, displayed.defId, at(ENHANCE_COST_ICON.gearOverflow.x, ENHANCE_COST_ICON.gearOverflow.y, ENHANCE_COST_ICON.gearOverflow.w, ENHANCE_COST_ICON.gearOverflow.h))
    engine.drawAsset(ENHANCE_COMPONENTS.nameplate.key, at(ENHANCE_COMPONENTS.nameplate.x, ENHANCE_COMPONENTS.nameplate.y, ENHANCE_COMPONENTS.nameplate.w, ENHANCE_COMPONENTS.nameplate.h))
    model.fields.forEach((field, index) => {
      const y = index === 0 ? 393 : 509 + (index - 1) * LIVE_TEXT.addedPaperStep
      engine.drawAsset(ENHANCE_COMPONENTS.firstPaper.key, at(0, y, 506, 112))
      const baseline = vp.y + (index === 0 ? LIVE_TEXT.overflowFirstAttrBaseline : y + LIVE_TEXT.textBaselineInPaper) - sy
      if (field.texts.length === 2) {
        drawTracked(engine, field.texts[0]!, vp.x + 148, baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
        drawTracked(engine, field.texts[1]!, vp.x + 367, baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
        drawEnhanceDeltas(engine, field.texts[0]!, vp.x + 148, baseline, now)
        drawEnhanceDeltas(engine, field.texts[1]!, vp.x + 367, baseline, now)
      } else if (field.texts.length === 1) {
        drawTracked(engine, field.texts[0]!, vp.x + 253, baseline, { size: LIVE_TEXT.attr.size, tracking: LIVE_TEXT.attr.tracking, color: LIVE_TEXT.attr.color, align: 'center' })
        drawEnhanceDeltas(engine, field.texts[0]!, vp.x + 367, baseline, now)
      }
    })
    engine.drawAsset(ENHANCE_COMPONENTS.quality.key, at(ENHANCE_COMPONENTS.quality.x, ENHANCE_COMPONENTS.quality.y, ENHANCE_COMPONENTS.quality.w, ENHANCE_COMPONENTS.quality.h))
    drawTracked(engine, displayed.name, vp.x + 254, vp.y + LIVE_TEXT.overflowNameBaseline - sy, { size: LIVE_TEXT.name.size, tracking: LIVE_TEXT.name.tracking, color: LIVE_TEXT.name.color, align: 'center' })
    drawTracked(engine, displayed.quality, vp.x + 254, vp.y + LIVE_TEXT.overflowQualityBaseline - sy, { size: LIVE_TEXT.quality.size, tracking: LIVE_TEXT.quality.tracking, color: LIVE_TEXT.quality.color, align: 'center' })
    ctx.restore()
  }

  if (model.cost) {
    engine.drawAsset('enhance-cost-frame1')
    engine.drawAsset('enhance-cost-frame2')
    engine.drawAsset('enhance-lingshi')
    drawItemIcon(engine, model.cost.materialId, ENHANCE_COST_ICON.material)
    if (model.materialText) {
      drawTracked(engine, model.materialText, LIVE_TEXT.cost.inkLeft, LIVE_TEXT.cost.materialBaseline, { size: LIVE_TEXT.cost.size, tracking: LIVE_TEXT.cost.tracking, color: LIVE_TEXT.cost.color, strokeWidth: LIVE_TEXT.cost.stroke, align: 'left' })
    }
    if (model.stonesText) {
      drawTracked(engine, model.stonesText, LIVE_TEXT.cost.inkLeft, LIVE_TEXT.cost.stonesBaseline, { size: LIVE_TEXT.cost.size, tracking: LIVE_TEXT.cost.tracking, color: LIVE_TEXT.cost.color, strokeWidth: LIVE_TEXT.cost.stroke, align: 'left' })
    }
  } else if (model.capText) {
    drawTracked(engine, model.capText, LIVE_TEXT.cap.inkLeft, LIVE_TEXT.cap.baseline, { size: LIVE_TEXT.cap.size, tracking: LIVE_TEXT.cap.tracking, color: LIVE_TEXT.cap.color, align: 'left' })
  }
  drawTracked(engine, model.levelText, LIVE_TEXT.level.leftInk, LIVE_TEXT.level.baseline, { size: LIVE_TEXT.level.size, tracking: LIVE_TEXT.level.tracking, color: LIVE_TEXT.level.color, align: 'left' })
  if (model.reason && model.reason !== '已至顶点' && !model.overflow) {
    drawTracked(engine, model.reason, LIVE_TEXT.shortReason.rightInk, LIVE_TEXT.shortReason.baseline, { size: LIVE_TEXT.shortReason.size, tracking: LIVE_TEXT.shortReason.tracking, color: LIVE_TEXT.shortReason.color, align: 'right' })
  }

  if (enhanceFeedback && now - enhanceFeedback.startedAt < ENHANCE_FEEDBACK.duration) {
    const ms = now - enhanceFeedback.startedAt
    const gold = feedbackOpacity('gold', ms)
    const highlight = feedbackOpacity('highlight', ms)
    if (gold > 0.01 && imageOf('enhance-feedback-gold')) {
      engine.ctx.save()
      engine.ctx.globalAlpha = gold
      engine.drawAsset('enhance-feedback-gold')
      engine.ctx.restore()
    }
    if (highlight > 0.01 && imageOf('enhance-feedback-highlight')) {
      engine.ctx.save()
      engine.ctx.globalAlpha = highlight
      engine.drawAsset('enhance-feedback-highlight')
      engine.ctx.restore()
    }
    if (imageOf('enhance-feedback-shell')) engine.drawAsset('enhance-feedback-shell')
  }

  engine.hit('warehouse-enhance-back-plaque', engine.insetHud(ENHANCE_HOTSPOTS.back), () => {
    click()
    enhanceFeedback = null
    detailOpen = false
    panel = 'list'
    engine.clearScroll()
  })
  engine.hit('warehouse-enhance-cancel', engine.insetHud(ENHANCE_HOTSPOTS.cancel), () => {
    click()
    enhanceFeedback = null
    detailOpen = false
    panel = 'list'
    engine.clearScroll()
  })
  engine.hit('warehouse-do-enhance', engine.insetHud(ENHANCE_HOTSPOTS.enhance), () => {
    if (enhanceFeedback) return
    if (model.disabled) { game.notify(model.reason || '无法强化', 'deny'); return }
    const before = { ...item }
    const result = game.enhanceItem(item.id)
    if (result.error || !result.item || result.item.id !== before.id || result.item.level !== before.level + 1) return
    enhanceFeedback = { before, after: { ...result.item }, startedAt: Date.now() }
  }, model.disabled)
}

function drawEnhanceDeltas(engine: Engine, text: string, centerX: number, baseline: number, now: number) {
  if (!enhanceFeedback) return
  const ms = now - enhanceFeedback.startedAt
  const alpha = feedbackOpacity('delta', ms)
  if (alpha <= 0.01) return
  const shown = ms < ENHANCE_FEEDBACK.swap ? enhanceFeedback.before : enhanceFeedback.after
  const delta = statDelta(enhanceFeedback.before, enhanceFeedback.after, text)
  if (!delta) return
  engine.ctx.save()
  engine.ctx.globalAlpha = alpha
  drawTracked(engine, delta, centerX, baseline - 36, { size: 28, tracking: 0, color: '#c45a2a', align: 'center' })
  engine.ctx.restore()
  void shown
}

export { filterWarehouse, WAREHOUSE_TABS }

export function qaSetWarehouse(next: { selectedId?: string | null; filter?: WarehouseTab; detail?: boolean; contextKey?: string; panel?: Panel }) {
  if (next.contextKey !== undefined) contextKey = next.contextKey
  if (next.selectedId !== undefined) selectedId = next.selectedId
  if (next.filter) filter = next.filter
  panel = next.panel ?? 'list'
  detailOpen = Boolean(next.detail) || next.panel === 'enhance'
}
