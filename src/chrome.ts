import { asset } from './assets'
import { click } from './audio'
import { box, DESIGN_H, DESIGN_W, Engine, KAITI_FAMILY, shiftRect, type Rect } from './engine'
import { arenaLock, coachTarget, formationLock, lateLock } from './vendor/logic/guide'
import { dispatchSummary } from './vendor/logic/dispatch'
import { idlePending } from './vendor/logic/save'
import type { GameStore } from './store'
import {
  aliasKeys,
  COACH_MASK,
  HIGHLIGHT,
  planCoach,
  TAB_LOCKED_ALPHA,
} from './coach'
import type { Page } from './vendor/types'
export { drawSettings, type SettingsPanel } from './screens/settings'

export const TABS: { id: 'home' | 'disciples' | 'beasts' | 'formation' | 'arena'; label: string; x: number }[] = [
  { id: 'home', label: '宗门', x: 84 },
  { id: 'disciples', label: '弟子', x: 196 },
  { id: 'beasts', label: '灵宠', x: 308 },
  { id: 'formation', label: '布阵', x: 420 },
  { id: 'arena', label: '试剑', x: 532 },
]

export const TABBAR = { x: 0, y: 1165, w: 720, h: 115 }
export const CHROME_BACK = box(24, 36, 160, 64)
const TAB_Y = 1195
const TAB_W = 104
const TAB_H = 56

export function tabBarShift(engine: Engine) {
  return engine.hudDelta(TABBAR)
}

export function tabBarRect(engine: Engine) {
  return shiftRect(TABBAR, tabBarShift(engine))
}

export function tabBarTop(engine: Engine) {
  return tabBarRect(engine).y
}

const GOLD = '#f0d4a2'
const GOLD_STROKE = '#ba9458'
const INK = '#34220f'

export function tabName(page: Page): (typeof TABS)[number]['id'] | null {
  if (page.name === 'home') return 'home'
  if (page.name === 'disciples' || page.name === 'disciple') return 'disciples'
  if (page.name === 'beasts' || page.name === 'beast' || page.name === 'askling') return 'beasts'
  if (page.name === 'formation') return 'formation'
  if (page.name === 'arena') return 'arena'
  return null
}

export function shouldShowTab(page: Page) {
  return page.name !== 'battle' && page.name !== 'dispatch' && page.name !== 'master' && page.name !== 'disciple' && page.name !== 'beast' && page.name !== 'askling' && page.name !== 'warehouse'
}

export function drawTabBar(engine: Engine, game: GameStore) {
  if (!shouldShowTab(game.page)) return
  const current = tabName(game.page)
  const d = tabBarShift(engine)
  engine.drawAsset('tabbar-bg', shiftRect(TABBAR, d))
  const late = lateLock(game.save)
  const claimable = dispatchSummary(game.save, game.now).claimable > 0
  for (const tab of TABS) {
    const selected = current === tab.id
    const dest = shiftRect(box(tab.x, TAB_Y, TAB_W, TAB_H), d)
    const locked = (tab.id === 'formation' && Boolean(formationLock(game.save)))
      || (tab.id === 'arena' && Boolean(arenaLock(game.save)))
    engine.ctx.save()
    if (locked) engine.ctx.globalAlpha = TAB_LOCKED_ALPHA
    engine.drawAsset(selected ? 'tab-shell-selected' : 'tab-shell-idle', dest)
    const textKey = `tab-text-${tab.id}-${selected ? 'selected' : 'idle'}`
    const meta = asset(textKey)
    if (meta) engine.drawAsset(textKey, shiftRect(box(tab.x + meta.x, TAB_Y + meta.y, meta.w, meta.h), d))
    else engine.text(tab.label, dest.x + TAB_W / 2, dest.y + 38, { size: 24, align: 'center', color: GOLD, stroke: GOLD_STROKE })
    engine.ctx.restore()
    engine.hit(`tab-${tab.id}`, dest, () => game.tab(tab.id), false, `tab-${tab.id}`)
  }
  void late
  void claimable
}

export function drawToast(engine: Engine, game: GameStore) {
  if (!game.toast) return
  const w = 560
  const x = (DESIGN_W - w) / 2
  const y = 980
  engine.roundFill(box(x, y, w, 72), 'rgba(20,14,8,0.88)', 12)
  engine.text(game.toast, DESIGN_W / 2, y + 46, { size: 24, align: 'center', color: GOLD, maxWidth: w - 40 })
}

const PREVIEW = 430
const PREVIEW_S = DESIGN_W / PREVIEW
function r430(x: number, y: number, w: number, h: number): Rect {
  return box(x * PREVIEW_S, y * PREVIEW_S, w * PREVIEW_S, h * PREVIEW_S)
}

export function drawWelcome(engine: Engine, game: GameStore) {
  drawDimToTabs(engine, 0.72)
  engine.hit('welcome-block', box(0, 0, DESIGN_W, tabBarTop(engine)), () => {})
  engine.drawAsset('modal-shell', r430(20, 175, 390, 390))
  const type = { color: INK, fontFamily: KAITI_FAMILY, baseline: 'alphabetic' as const }
  engine.text('掌门初临', 215 * PREVIEW_S, 252 * PREVIEW_S, { ...type, size: 25 * PREVIEW_S, align: 'center' })
  const body = [
    { text: '你新立宗门于青霄山脚，并不亲自', y: 289 },
    { text: '下场。先收下薄礼与挂机修为，再', y: 313 },
    { text: '去看看弟子。', y: 337 },
    { text: '确认开场阵容后，打完第一场试剑，', y: 373 },
    { text: '山门便会逐渐打开。', y: 397 },
  ]
  for (const line of body) {
    engine.text(line.text, 76 * PREVIEW_S, line.y * PREVIEW_S, { ...type, size: 17 * PREVIEW_S, align: 'left' })
  }
  const btn = r430(103, 474, 224, 64)
  engine.drawAsset('modal-button', btn)
  engine.text('开始掌门生涯', 215 * PREVIEW_S, 505 * PREVIEW_S, { size: 18 * PREVIEW_S, align: 'center', color: '#ebd4a1', fontFamily: KAITI_FAMILY, baseline: 'alphabetic' })
  engine.hit('welcome-start', btn, () => game.startGuide())
}

export function drawGate(engine: Engine, game: GameStore) {
  drawDimToTabs(engine, 0.72)
  engine.hit('gate-block', box(0, 0, DESIGN_W, tabBarTop(engine)), () => {})
  engine.drawAsset('modal-shell', r430(65, 213, 300, 300))
  const type = { color: INK, fontFamily: KAITI_FAMILY, baseline: 'alphabetic' as const }
  engine.text('山门已开', 215 * PREVIEW_S, 275 * PREVIEW_S, { ...type, size: 25 * PREVIEW_S, align: 'center' })
  engine.text('山门已开。派遣、掌门传功', 105 * PREVIEW_S, 328 * PREVIEW_S, { ...type, size: 17 * PREVIEW_S, align: 'left' })
  engine.text('与功法修习现已开放。', 105 * PREVIEW_S, 352 * PREVIEW_S, { ...type, size: 17 * PREVIEW_S, align: 'left' })
  const btn = r430(117, 411, 196, 56)
  engine.drawAsset('modal-button', btn)
  engine.text('知道了', 215 * PREVIEW_S, 441 * PREVIEW_S, { size: 18 * PREVIEW_S, align: 'center', color: '#ebd4a1', fontFamily: KAITI_FAMILY, baseline: 'alphabetic' })
  engine.hit('gate-ok', btn, () => game.dismissGate())
}

export function drawCoach(engine: Engine, game: GameStore) {
  const idle = idlePending(game.save, game.now)
  const idleEmpty = idle.cultivation <= 0 && idle.stones <= 0
  const target = coachTarget(game.save, game.page, idleEmpty)
  if (!target) {
    engine.setCoachMask(null)
    return
  }
  const hasTabBar = shouldShowTab(game.page)
  const found = engine.findGuide(target.key, aliasKeys(target.key))
  if (!found) {
    // 详情等无底栏页若还在找页签，不得整屏压暗、挡住返回。
    if (target.tab && !hasTabBar) {
      engine.setCoachMask(null)
      return
    }
    // 目标尚未画出时仍挡住背面，避免误点；底栏规则与网页一致。
    engine.setCoachMask({ hole: null, allowTabs: !target.tab, tabTop: hasTabBar ? tabBarTop(engine) : DESIGN_H })
    engine.ctx.save()
    engine.ctx.fillStyle = COACH_MASK
    engine.ctx.fillRect(0, 0, DESIGN_W, DESIGN_H)
    engine.ctx.restore()
    return
  }
  const plan = planCoach(found, target, hasTabBar, hasTabBar ? tabBarTop(engine) : DESIGN_H)
  if (plan.scrollDelta && engine.scrollMax > 0) {
    engine.scrollY = Math.max(0, Math.min(engine.scrollMax, engine.scrollY + plan.scrollDelta))
  }
  engine.setCoachMask({ hole: plan.hole, allowTabs: plan.allowTabs, tabTop: plan.tabTop })

  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, DESIGN_W, DESIGN_H)
  engine.roundPath(plan.hole, HIGHLIGHT.radius)
  ctx.fillStyle = COACH_MASK
  ctx.fill('evenodd')
  ctx.restore()

  engine.roundStroke(plan.hole, HIGHLIGHT.outer, HIGHLIGHT.outerStroke, HIGHLIGHT.radius)
  engine.roundStroke(plan.hole, HIGHLIGHT.inner, HIGHLIGHT.innerStroke, HIGHLIGHT.radius)

  const pointer = plan.pointer
  if (asset('coach-pointer')) {
    ctx.save()
    const cx = pointer.x + pointer.w / 2
    const cy = pointer.y + pointer.h / 2
    ctx.translate(cx, cy)
    if (!plan.tipAbove) ctx.rotate(Math.PI)
    engine.drawAsset('coach-pointer', box(-pointer.w / 2, -pointer.h / 2, pointer.w, pointer.h))
    ctx.restore()
  }

  const plaque = plan.plaque
  engine.drawAsset('coach-plaque', plaque)
  drawCoachText(engine, target.text, plaque)
}

const COACH_TYPE_SIZE = 17 * (DESIGN_W / 430)
const COACH_TYPE_COLOR = '#ebd4a1'
const COACH_KEEP = ['凌清秋', '青嶂犬', '去看看', '问灵台']

function wrapCoachLine(engine: Engine, value: string, size: number, maxWidth: number) {
  const units: string[] = []
  let i = 0
  const chars = Array.from(value)
  while (i < chars.length) {
    const rest = chars.slice(i).join('')
    const kept = COACH_KEEP.find((name) => rest.startsWith(name))
    if (kept) {
      units.push(kept)
      i += Array.from(kept).length
    } else {
      units.push(chars[i]!)
      i += 1
    }
  }
  const lines: string[] = []
  let line = ''
  for (const unit of units) {
    const next = line + unit
    if (line && engine.measureLineWidth(next, size, 0, false, KAITI_FAMILY) > maxWidth) {
      lines.push(line)
      line = unit
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

function drawCoachText(engine: Engine, value: string, plaque: Rect) {
  const size = COACH_TYPE_SIZE
  // 与已批匾 640×127 的内容框一致：左右各约 36。
  const inset = plaque.w * (36 / 640)
  const maxWidth = Math.max(0, plaque.w - inset * 2)
  const cx = plaque.x + plaque.w / 2
  const lines = wrapCoachLine(engine, value, size, maxWidth)
  const lineHeight = size * 1.25
  const block = lines.length * lineHeight
  const top = plaque.y + plaque.h / 2 - block / 2 + size * 0.8
  lines.forEach((item, i) => {
    engine.text(item, cx, top + i * lineHeight, { size, align: 'center', color: COACH_TYPE_COLOR, fontFamily: KAITI_FAMILY })
  })
}

export function drawDimToTabs(engine: Engine, alpha = 0.72) {
  const top = tabBarTop(engine)
  engine.fill(box(0, 0, DESIGN_W, top), `rgba(14,10,8,${alpha})`)
  engine.hit('dim-to-tabs', box(0, 0, DESIGN_W, top), () => {})
}

export function drawSimplePage(engine: Engine, title: string, body: string, onBack: () => void, extra?: { label: string; box: Rect; action: () => void }[]) {
  engine.fill(box(0, 0, DESIGN_W, DESIGN_H), '#1a140e')
  const back = engine.insetHud(CHROME_BACK)
  const dy = back.y - CHROME_BACK.y
  engine.drawAsset('btn-back', back)
  engine.text('返回', back.x + 80, back.y + 42, { size: 24, align: 'center', color: GOLD, stroke: GOLD_STROKE })
  engine.hit('back', back, onBack)
  engine.text(title, DESIGN_W / 2, 88 + dy, { size: 36, align: 'center', color: GOLD, stroke: GOLD_STROKE, bold: true })
  engine.wrapText(body, 60, 180 + dy, 600, 36, { size: 22, color: GOLD })
  if (extra) {
    for (const item of extra) {
      engine.roundFill(item.box, '#3a2a18', 10)
      engine.stroke(item.box, GOLD_STROKE, 1)
      engine.text(item.label, item.box.x + item.box.w / 2, item.box.y + item.box.h * 0.62, { size: 24, align: 'center', color: GOLD })
      engine.hit(item.label, item.box, item.action)
    }
  }
}

export const COLORS = { GOLD, GOLD_STROKE, INK }
