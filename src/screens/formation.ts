import { asset, imageOf, thumbKey } from '../assets'
import { box, DESIGN_H, DESIGN_W, Engine, KAITI_FAMILY, type Rect } from '../engine'
import { COLORS, tabBarTop } from '../chrome'
import { confirmFormationGuideScroll, formationModel, tacticEditorModel, type Pick } from '../vendor/ui/approved-pages/formation-model'
import { templateOf } from '../vendor/data'
import { movedTactic } from '../vendor/ui/approved-pages/formation-model'
import type { GameStore } from '../store'
import type { SaveData, Strategy, SubCondition } from '../vendor/types'
import { formationCap } from '../vendor/logic/save'
import { ensureExtraPack } from '../subpack'

const PAGE_H = 2145
const MENU_LABELS = ['下阵', '更换', '战术'] as const
const MENU_TYPE = { size: 28, tracking: 2, strokeWidth: 1, color: 'rgb(240,212,162)' }
const DETAIL_DIM = `rgba(14, 10, 8, ${168 / 255})`

/** 整柜按比例收入活的底栏顶以上（定稿底栏顶 1165 时与已看过的 0.933 同一做法）。bond 摘要盒底 1240。 */
const CABINET_SRC_H = 1240
const TAB_TOP = 1165
const CABINET_GAP = 8

type CabinetFit = { tabTop: number; dstH: number; fit: number; inset: number }

function cabinetFitFor(tabTop: number): CabinetFit {
  const dstH = tabTop - CABINET_GAP
  const fit = dstH / CABINET_SRC_H
  const inset = (DESIGN_W - DESIGN_W * fit) / 2
  return { tabTop, dstH, fit, inset }
}

let fit = cabinetFitFor(TAB_TOP)
const CABINET_EDGE = 48
const AUX_SRC_Y = 1280
const AUX_SRC_H = 865
const AUX_TAIL_Y = 2145
const AUX_NATIVE_W = 720
const AUX_NATIVE_H = 865
const AUX_CAP_NATIVE = 80
const AUX_CAP_H = AUX_CAP_NATIVE * AUX_SRC_H / AUX_NATIVE_H
const AUX_EDGE = 48

function inCabinet(y: number) {
  return y < CABINET_SRC_H
}

function mapX(x: number, y: number) {
  return inCabinet(y) ? fit.inset + x * fit.fit : x
}

function mapY(y: number) {
  return inCabinet(y) ? y * fit.fit : fit.dstH + (y - CABINET_SRC_H)
}

function mapBox(x0: number, y0: number, x1: number, y1: number) {
  if (y1 <= CABINET_SRC_H) {
    const x = mapX(x0, y0)
    const y = mapY(y0)
    return box(x, y, (x1 - x0) * fit.fit, (y1 - y0) * fit.fit)
  }
  if (y0 >= CABINET_SRC_H) return box(x0, mapY(y0), x1 - x0, y1 - y0)
  const top = mapBox(x0, y0, x1, CABINET_SRC_H)
  return box(top.x, top.y, top.w, mapY(y1) - top.y)
}

function auxSrc(destLocal: { x: number; y: number; w: number; h: number }) {
  return {
    x: destLocal.x * AUX_NATIVE_W / DESIGN_W,
    y: destLocal.y * AUX_NATIVE_H / AUX_SRC_H,
    w: destLocal.w * AUX_NATIVE_W / DESIGN_W,
    h: destLocal.h * AUX_NATIVE_H / AUX_SRC_H,
  }
}

function drawAuxGrown(engine: Engine, contentBottom: number) {
  const tail = mapY(AUX_TAIL_Y)
  if (contentBottom <= tail + 1) return
  const auxTop = mapY(AUX_SRC_Y)
  const coverTop = tail - AUX_CAP_H
  const woodLocalY = AUX_SRC_H - AUX_CAP_H - 140
  const innerTop = coverTop
  const innerH = Math.max(1, contentBottom - AUX_CAP_H - innerTop)
  engine.drawAssetSlice(
    'formation-aux-r4',
    box(AUX_EDGE, innerTop, DESIGN_W - AUX_EDGE * 2, innerH),
    auxSrc({ x: AUX_EDGE, y: woodLocalY, w: DESIGN_W - AUX_EDGE * 2, h: 120 }),
  )
  engine.drawAssetSlice(
    'formation-aux-r4',
    box(0, innerTop, AUX_EDGE, contentBottom - innerTop),
    auxSrc({ x: 0, y: 400, w: AUX_EDGE, h: 400 }),
  )
  engine.drawAssetSlice(
    'formation-aux-r4',
    box(DESIGN_W - AUX_EDGE, innerTop, AUX_EDGE, contentBottom - innerTop),
    auxSrc({ x: DESIGN_W - AUX_EDGE, y: 400, w: AUX_EDGE, h: 400 }),
  )
  engine.drawAssetSlice(
    'formation-aux-r4',
    box(0, contentBottom - AUX_CAP_H, DESIGN_W, AUX_CAP_H),
    auxSrc({ x: 0, y: AUX_SRC_H - AUX_CAP_H, w: DESIGN_W, h: AUX_CAP_H }),
  )
  void auxTop
}

function cabinetNative(rect: { x: number; y: number; w: number; h: number }) {
  const nw = 540
  const nh = 960
  return {
    x: rect.x * nw / 720,
    y: rect.y * nh / 1280,
    w: rect.w * nw / 720,
    h: rect.h * nh / 1280,
  }
}

function drawCabinetFitted(engine: Engine) {
  const inset = fit.inset
  const scale = fit.fit
  const dstH = fit.dstH
  const srcH = CABINET_SRC_H
  const edge = CABINET_EDGE
  // 左右及顶底缝用柜面边缘木纹接满，不要平涂深色边。
  engine.drawAssetSlice('formation-cabinet', box(0, 0, inset + 2, dstH), cabinetNative({ x: 0, y: 0, w: edge, h: srcH }))
  engine.drawAssetSlice('formation-cabinet', box(DESIGN_W - inset - 2, 0, inset + 2, dstH), cabinetNative({ x: 720 - edge, y: 0, w: edge, h: srcH }))
  engine.drawAssetSlice('formation-cabinet', box(0, dstH, DESIGN_W, CABINET_GAP + 2), cabinetNative({ x: 0, y: Math.max(0, srcH - 24), w: 720, h: 24 }))
  engine.drawAssetSlice('formation-cabinet', box(inset, 0, DESIGN_W * scale, dstH), cabinetNative({ x: 0, y: 0, w: 720, h: srcH }))
}

function hitAboveTab(engine: Engine, id: string, dest: Rect, handler: () => void, disabled = false, guide?: string) {
  const top = Math.max(dest.y, 0)
  const bottom = Math.min(dest.y + dest.h, fit.tabTop)
  if (bottom - top <= 0) return
  engine.hit(id, box(dest.x, top, dest.w, bottom - top), handler, disabled, guide)
}

let pick: Pick = { area: 'field', index: 0 }
let snapTop = true
let snapWait = false
let snapBoard = false
let slotFocus = false
let menuFor: Pick | null = null
let replaceArmed = false
let deployArmed = false
let tacticOpen = false

const ART_KEY: Record<string, string> = {
  'components/button-primary-empty.png': 'formation-button-primary',
  'components/button-utility-empty.png': 'formation-button-utility',
  'components/button-small-empty.png': 'formation-button-small',
  'components/button-back-empty.png': 'formation-button-back',
  'components/button-back-disabled.png': 'formation-button-back-disabled',
  'components/card-tactic-editor-empty.png': 'formation-card-tactic',
  'components/chip-enemy-dir-empty.png': 'formation-chip-enemy-dir',
  'components/choice-on-frame.png': 'formation-choice-on',
  'components/plaque-bond-help-empty.png': 'coach-plaque',
  'components/plaque-cap-subtitle-empty.png': 'coach-plaque',
  'components/tray-card-empty.png': 'formation-tray-card',
}

export function resetFormationPick() {
  pick = { area: 'field', index: 0 }
  snapTop = true
  snapWait = false
  snapBoard = false
  slotFocus = false
  menuFor = null
  replaceArmed = false
  deployArmed = false
  tacticOpen = false
}

export function snapFormationTop() {
  snapTop = true
  snapWait = false
  snapBoard = false
  slotFocus = false
  menuFor = null
  replaceArmed = false
  deployArmed = false
  tacticOpen = false
}

export function qaArmReplace() {
  replaceArmed = true
  deployArmed = false
  tacticOpen = false
  snapWait = true
  snapTop = false
  snapBoard = false
}


// 更换/上阵：开名单滚到未上阵，选定后滚回操作阵位。
function snapToWaitingList() {
  snapWait = true
  snapTop = false
}

function snapBackToPick() {
  snapTop = true
  snapWait = false
}

function clearSelection() {
  menuFor = null
  slotFocus = false
  replaceArmed = false
  deployArmed = false
  tacticOpen = false
}

function hasSelection() {
  return Boolean(menuFor || slotFocus || replaceArmed || deployArmed)
}

function canDeploySlot(save: SaveData, target: Pick) {
  const cap = formationCap(save)
  if (target.area === 'field') return target.index >= 0 && target.index < cap.field
  return target.index >= 0 && target.index < cap.bench
}

function deployButtonBox(slotView: Rect) {
  const btnW = 280
  const btnH = 80
  const midX = slotView.x + slotView.w / 2
  const tabSafe = fit.tabTop - 8
  const x = Math.min(Math.max(midX - btnW / 2, 24), DESIGN_W - btnW - 24)
  const y = Math.min(Math.max(slotView.y + 16, 36), tabSafe - btnH)
  return box(x, y, btnW, btnH)
}


export function drawFormation(engine: Engine, game: GameStore) {
  void ensureExtraPack()
  fit = cabinetFitFor(tabBarTop(engine))
  const model = formationModel(game.save, pick)
  const pageH = Math.max(PAGE_H, model.height)
  const trayBottom = mapY(model.waitY + model.waitHeight) + AUX_CAP_H
  const tabPad = DESIGN_H - fit.tabTop
  const contentEnd = Math.max(mapY(pageH), trayBottom + tabPad)
  const scrollMax = Math.max(0, contentEnd - DESIGN_H)
  if (game.save.guideStep === 'formation' && !tacticOpen) {
    // 确认步停在顶部选人页，modest 上移让确认钮与提示匾落在底栏之上；不把缘法大板滚进画面。
    const sy = confirmFormationGuideScroll()
    engine.setScroll(scrollMax, Math.max(0, Math.min(scrollMax, sy)))
  } else if (snapTop) {
    snapTop = false
    engine.setScroll(scrollMax, 0)
  } else if (snapWait) {
    snapWait = false
    const waitTop = mapY(model.waitY)
    engine.setScroll(scrollMax, Math.max(0, Math.min(scrollMax, waitTop - 48)))
  } else if (snapBoard) {
    snapBoard = false
    const boardTop = mapY(1776) - 24
    engine.setScroll(scrollMax, Math.max(0, Math.min(scrollMax, boardTop)))
  } else {
    engine.setScroll(scrollMax)
  }
  const sy = engine.scrollY
  const waitShift = ((replaceArmed || deployArmed) && !tacticOpen) ? 36 : 0
  const belowWait = (y: number) => y >= model.waitY
  const shiftY = (y: number) => y + (belowWait(y) ? waitShift : 0)
  const ctx = engine.ctx
  ctx.save()
  ctx.translate(0, -sy)

  drawCabinetFitted(engine)
  const titleMeta = asset('formation-title')
  if (titleMeta) {
    const title = mapBox(titleMeta.x, titleMeta.y, titleMeta.x + titleMeta.w, titleMeta.y + titleMeta.h)
    engine.drawAsset('formation-title', title)
  }
  engine.drawAsset('formation-aux-r4', { x: 0, y: mapY(AUX_SRC_Y), w: 720, h: AUX_SRC_H })
  const tail = mapY(AUX_TAIL_Y)
  if (contentEnd > tail) engine.fill(box(0, tail, 720, contentEnd - tail), '#2a1d12')
  drawAuxGrown(engine, trayBottom)

  for (const piece of model.art) {
    if (piece.key === 'selection' && !slotFocus && !menuFor) continue
    const [x0, y0, x1, y1] = piece.box
    drawArtPiece(engine, { ...piece, box: [x0, shiftY(y0), x1, shiftY(y1)] })
  }

  const wellBottom = trayBottom - AUX_CAP_H
  const wellLeft = AUX_EDGE
  const wellRight = DESIGN_W - AUX_EDGE
  for (const portrait of model.portraits) {
    const [x0, y0, x1, y1] = portrait.box
    const dest = mapBox(x0, shiftY(y0), x1, shiftY(y1))
    const key = thumbKey(portrait.id)
    if (imageOf(key)) {
      const img = imageOf(key)!
      const s = Math.max(dest.w / img.width, dest.h / img.height)
      const w = img.width * s
      const h = img.height * s
      const dx = dest.x - (w - dest.w) * 0.5
      const dy = dest.y - (h - dest.h) * 0.4
      ctx.save()
      ctx.beginPath()
      ctx.rect(dest.x, dest.y, dest.w, dest.h)
      ctx.clip()
      if (y0 >= model.waitY) {
        ctx.beginPath()
        ctx.rect(wellLeft, 0, wellRight - wellLeft, wellBottom)
        ctx.clip()
      }
      ctx.drawImage(img as unknown as CanvasImageSource, dx, dy, w, h)
      ctx.restore()
    }
  }

  const selected = (slotFocus || menuFor) ? model.actions.find((a) => a.kind === 'slot' && a.pressed) : undefined
  if (selected) {
    const [x0, y0, x1, y1] = selected.box
    engine.stroke(mapBox(x0, y0, x1, y1), COLORS.GOLD, 4 * (inCabinet(y0) ? fit.fit : 1))
  }

  if (hasSelection() && !tacticOpen) {
    engine.hit('unit-menu-dismiss', box(0, 0, DESIGN_W, DESIGN_H), () => {
      clearSelection()
    })
  }

  for (const action of model.actions) {
    const [x0, y0, x1, y1] = action.box
    const mapped = mapBox(x0, shiftY(y0), x1, shiftY(y1))
    const dest = box(mapped.x, mapped.y - sy, mapped.w, mapped.h)
    if ((action.kind === 'recommend' || action.kind === 'confirm') && !asset(ART_KEY['components/button-primary-empty.png'])) {
      engine.roundFill(mapped, '#5a3a16', 10)
      engine.stroke(mapped, COLORS.GOLD_STROKE, 1)
    } else if (action.kind === 'tray' && !artDrawn(model, action.key)) {
      engine.roundFill(drawn, 'rgba(20,14,8,0.55)', 8)
    }
    if (tacticOpen) continue
    hitAboveTab(engine, action.key, dest, () => runAction(game, action), Boolean(action.disabled), action.key)
  }

  for (const piece of model.types) {
    const color = rgba(piece.color)
    const stroke = rgba(piece.stroke_fill)
    const typeFit = inCabinet(piece.baseline_y) ? fit.fit : 1
    const canDeploy = piece.role.startsWith('can-deploy')
    engine.text(piece.text, mapX(piece.x, piece.baseline_y), mapY(shiftY(piece.baseline_y)), {
      size: piece.size * typeFit,
      tracking: piece.tracking * typeFit,
      color,
      stroke,
      strokeWidth: canDeploy ? piece.stroke * typeFit : Math.max(0.6, piece.stroke * typeFit),
      align: 'left',
      baseline: 'alphabetic',
      fontFamily: KAITI_FAMILY,
    })
  }

  if ((replaceArmed || deployArmed) && !tacticOpen) {
    const hint = replaceArmed ? '请在下方名单里点要换上的人' : '请在下方名单里点要上阵的人'
    engine.text(hint, DESIGN_W / 2, mapY(model.waitY) + 24, {
      size: 24, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, maxWidth: 640,
      fontFamily: KAITI_FAMILY,
    })
  }

  ctx.restore()

  if (menuFor && !tacticOpen) drawUnitMenu(engine, game, sy)
  if (slotFocus && !menuFor && !replaceArmed && !deployArmed && !tacticOpen) drawDeployButton(engine, game, sy)
  if (tacticOpen && model.selectedId) drawTacticPopup(engine, game, model.selectedId)

  void asset
  void templateOf
}

function artDrawn(model: ReturnType<typeof formationModel>, key: string) {
  return model.art.some((piece) => piece.key === key && imageOf(artKey(piece.file)))
}

function artKey(file: string) {
  return ART_KEY[file] ?? ''
}

function drawArtPiece(engine: Engine, piece: { key: string; file: string; box: [number, number, number, number]; dark?: boolean }, pageSpace = false) {
  const key = artKey(piece.file)
  const [x0, y0, x1, y1] = piece.box
  const dest = pageSpace ? box(x0, y0, x1 - x0, y1 - y0) : mapBox(x0, y0, x1, y1)
  if (!key || !imageOf(key)) return
  // 弹层与索敌牌按锁定盒拉伸填满（chip-enemy-dir 源 842×186 → 200×60），不用 contain，也不走柜体缩放。
  engine.drawAsset(key, dest)
}

function rectsOverlap(a: Rect, b: Rect, pad = 4) {
  return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y
}

function menuBoxes(slotView: Rect, sy: number, otherWells: Rect[]) {
  const btnW = 280
  const btnH = 80
  const gap = 12
  const stack = btnH * 3 + gap * 2
  const midX = slotView.x + slotView.w / 2
  const tabSafe = fit.tabTop - 8
  const candidates: { x: number; y: number }[] = [
    { x: slotView.x + slotView.w + 8, y: slotView.y },
    { x: slotView.x - btnW - 8, y: slotView.y },
    { x: midX - btnW / 2, y: slotView.y - stack - 8 },
    { x: midX - btnW / 2, y: slotView.y + 16 },
    { x: midX - btnW / 2, y: slotView.y + slotView.h + 8 },
  ]
  const clamp = (x: number, y: number) => ({
    x: Math.min(Math.max(x, 24), DESIGN_W - btnW - 24),
    y: Math.min(Math.max(y, 36), tabSafe - stack),
  })
  const hitsOthers = (x: number, y: number) => {
    const stackBox = box(x, y, btnW, stack)
    return otherWells.some((well) => rectsOverlap(stackBox, well))
  }
  let chosen = clamp(candidates[0]!.x, candidates[0]!.y)
  for (const raw of candidates) {
    const next = clamp(raw.x, raw.y)
    if (!hitsOthers(next.x, next.y)) { chosen = next; break }
    chosen = next
  }
  // 实在避不开时，叠在被点中的这格上，不再盖别的站位。
  if (hitsOthers(chosen.x, chosen.y)) {
    chosen = clamp(midX - btnW / 2, slotView.y + 16)
  }
  void sy
  return MENU_LABELS.map((label, i) => ({
    label,
    box: box(chosen.x, chosen.y + i * (btnH + gap), btnW, btnH),
  }))
}

function drawDeployButton(engine: Engine, game: GameStore, sy: number) {
  const model = formationModel(game.save, pick)
  const slot = model.actions.find((a) => a.kind === 'slot' && a.pick && a.pick.area === pick.area && a.pick.index === pick.index)
  if (!slot) return
  if (game.save[pick.area][pick.index]) return
  if (!canDeploySlot(game.save, pick)) return
  const [sx0, sy0, sx1, sy1] = slot.box
  const mapped = mapBox(sx0, sy0, sx1, sy1)
  const slotView = box(mapped.x, mapped.y - sy, mapped.w, mapped.h)
  const dest = deployButtonBox(slotView)
  if (imageOf('formation-button-primary')) engine.drawAsset('formation-button-primary', dest)
  else {
    engine.roundFill(dest, '#5a3a16', 10)
    engine.stroke(dest, COLORS.GOLD_STROKE, 1)
  }
  engine.text('上阵', dest.x + dest.w / 2, dest.y + dest.h / 2, {
    size: MENU_TYPE.size,
    tracking: MENU_TYPE.tracking,
    strokeWidth: MENU_TYPE.strokeWidth,
    color: MENU_TYPE.color,
    stroke: 'rgba(26,20,14,0.85)',
    align: 'center',
    baseline: 'middle',
    fontFamily: KAITI_FAMILY,
  })
  engine.hit('unit-deploy', dest, () => {
    deployArmed = true
    replaceArmed = false
    menuFor = null
    slotFocus = true
    snapToWaitingList()
  })
}

function drawUnitMenu(engine: Engine, game: GameStore, sy: number) {
  if (!menuFor) return
  const model = formationModel(game.save, menuFor)
  const slot = model.actions.find((a) => a.kind === 'slot' && a.pick && a.pick.area === menuFor!.area && a.pick.index === menuFor!.index)
  if (!slot) return
  const id = game.save[menuFor.area][menuFor.index]
  if (!id) {
    menuFor = null
    return
  }
  const [sx0, sy0, sx1, sy1] = slot.box
  const mapped = mapBox(sx0, sy0, sx1, sy1)
  const slotView = box(mapped.x, mapped.y - sy, mapped.w, mapped.h)
  const otherWells = model.actions
    .filter((a) => a.kind === 'slot' && a.pick && !(a.pick.area === menuFor!.area && a.pick.index === menuFor!.index))
    .map((a) => {
      const [x0, y0, x1, y1] = a.box
      const m = mapBox(x0, y0, x1, y1)
      return box(m.x, m.y - sy, m.w, m.h)
    })
  const items = menuBoxes(slotView, sy, otherWells)
  for (const item of items) {
    if (imageOf('formation-button-primary')) engine.drawAsset('formation-button-primary', item.box)
    else {
      engine.roundFill(item.box, '#5a3a16', 10)
      engine.stroke(item.box, COLORS.GOLD_STROKE, 1)
    }
    engine.text(item.label, item.box.x + item.box.w / 2, item.box.y + item.box.h / 2, {
      size: MENU_TYPE.size,
      tracking: MENU_TYPE.tracking,
      strokeWidth: MENU_TYPE.strokeWidth,
      color: MENU_TYPE.color,
      stroke: 'rgba(26,20,14,0.85)',
      align: 'center',
      baseline: 'middle',
      fontFamily: KAITI_FAMILY,
    })
    engine.hit(`unit-menu-${item.label}`, item.box, () => onMenu(game, item.label))
  }
}

function onMenu(game: GameStore, label: typeof MENU_LABELS[number]) {
  if (!menuFor) return
  const current = menuFor
  const id = game.save[current.area][current.index]
  if (label === '下阵') {
    game.place(current.area, current.index, null)
    menuFor = null
    replaceArmed = false
    deployArmed = false
    tacticOpen = false
    return
  }
  if (label === '更换') {
    replaceArmed = true
    pick = current
    menuFor = null
    slotFocus = true
    snapToWaitingList()
    return
  }
  if (label === '战术') {
    if (!id) return
    tacticOpen = true
    menuFor = null
    pick = current
    void ensureExtraPack()
  }
}

function drawTacticPopup(engine: Engine, game: GameStore, selectedId: string) {
  const editor = tacticEditorModel(game.save, selectedId)
  const [x0, y0, x1, y1] = editor.card
  const card = box(x0, y0, x1 - x0, y1 - y0)
  engine.fill(box(0, 0, DESIGN_W, DESIGN_H), DETAIL_DIM)
  engine.hit('tactic-mask', box(0, 0, DESIGN_W, DESIGN_H), () => { tacticOpen = false })
  engine.roundFill(card, '#2a1d12', 16)
  for (const piece of editor.art) drawArtPiece(engine, piece, true)
  if (!imageOf('formation-card-tactic')) {
    engine.stroke(card, COLORS.GOLD_STROKE, 2)
  }
  for (const piece of editor.types) {
    engine.text(piece.text, piece.x, piece.baseline_y, {
      size: piece.size,
      tracking: piece.tracking,
      color: rgba(piece.color),
      stroke: rgba(piece.stroke_fill),
      strokeWidth: Math.max(0.6, piece.stroke),
      align: 'left',
      baseline: 'alphabetic',
      fontFamily: KAITI_FAMILY,
    })
  }
  // 挡住卡片区域，避免点到遮罩关闭；具体控件再叠一层可点。
  engine.hit('tactic-card', card, () => {})
  for (const action of editor.actions) {
    const [ax0, ay0, ax1, ay1] = action.box
    const dest = box(ax0, ay0, ax1 - ax0, ay1 - ay0)
    engine.hit(action.key, dest, () => runTacticAction(game, selectedId, action), Boolean(action.disabled))
  }
}

function runTacticAction(game: GameStore, selectedId: string, action: ReturnType<typeof tacticEditorModel>['actions'][number]) {
  const editor = tacticEditorModel(game.save, selectedId)
  if (!editor.tactic) return
  if (action.kind === 'up' || action.kind === 'down') {
    const tactic = movedTactic(editor.tactic, action.index!, action.kind === 'up' ? -1 : 1)
    if (tactic) game.setTactic(selectedId, tactic)
    return
  }
  if (action.kind === 'strategy') game.setTactic(selectedId, { ...editor.tactic, strategy: action.value as Strategy })
  if (action.kind === 'sub') game.setTactic(selectedId, { ...editor.tactic, sub: action.value as SubCondition })
}

function samePick(a: Pick, b: Pick) {
  return a.area === b.area && a.index === b.index
}

function runAction(game: GameStore, action: ReturnType<typeof formationModel>['actions'][number]) {
  if (action.disabled) return
  if (action.kind === 'slot' && action.pick) {
    const targetId = game.save[action.pick.area][action.pick.index] ?? null
    if (samePick(pick, action.pick) && hasSelection()) {
      if (targetId && !replaceArmed && !deployArmed) {
        menuFor = action.pick
        slotFocus = true
      }
      return
    }
    if (replaceArmed || deployArmed) {
      clearSelection()
      return
    }
    if (hasSelection()) {
      if (targetId) {
        pick = action.pick
        menuFor = action.pick
        slotFocus = true
        replaceArmed = false
        deployArmed = false
        return
      }
      if (canDeploySlot(game.save, action.pick)) {
        pick = action.pick
        menuFor = null
        slotFocus = true
        replaceArmed = false
        deployArmed = false
        return
      }
      clearSelection()
      return
    }
    pick = action.pick
    menuFor = targetId ? action.pick : null
    replaceArmed = false
    deployArmed = false
    slotFocus = true
    return
  }
  if (action.kind === 'recommend') {
    replaceArmed = false
    deployArmed = false
    menuFor = null
    tacticOpen = false
    game.recommend()
    return
  }
  if (action.kind === 'confirm') {
    game.confirmFormation()
    return
  }
  if (action.kind === 'tray' && action.id) {
    if (!replaceArmed && !deployArmed) {
      clearSelection()
      return
    }
    if (deployArmed && !canDeploySlot(game.save, pick)) {
      clearSelection()
      return
    }
    game.place(pick.area, pick.index, action.id)
    replaceArmed = false
    deployArmed = false
    menuFor = null
    slotFocus = true
    snapBackToPick()
    return
  }
}

function rgba(c: number[]) {
  const a = (c[3] ?? 255) / 255
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`
}

export function qaSetFormation(next: { pick?: Pick; menu?: boolean; replace?: boolean; deploy?: boolean; empty?: boolean; tactic?: boolean; snapTop?: boolean; snapWait?: boolean; snapBoard?: boolean }) {
  if (next.pick) pick = next.pick
  if (next.menu) { menuFor = pick; slotFocus = true; replaceArmed = false; deployArmed = false; tacticOpen = false }
  else if (next.replace) { menuFor = null; slotFocus = true; replaceArmed = true; deployArmed = false; tacticOpen = false }
  else if (next.deploy) { menuFor = null; slotFocus = true; replaceArmed = false; deployArmed = true; tacticOpen = false }
  else if (next.empty) { menuFor = null; slotFocus = true; replaceArmed = false; deployArmed = false; tacticOpen = false }
  else if (next.tactic) { menuFor = null; slotFocus = true; replaceArmed = false; deployArmed = false; tacticOpen = true }
  if (next.snapTop) snapBackToPick()
  if (next.snapWait) snapToWaitingList()
  if (next.snapBoard) { snapTop = false; snapWait = false; snapBoard = true }
}
