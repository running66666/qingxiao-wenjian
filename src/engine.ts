import { asset, imageOf } from './assets'
import { pressTick } from './audio'

export const DESIGN_W = 720
export const DESIGN_H = 1280
export const STAGE_FILL = '#1C1612'

export type Rect = { x: number; y: number; w: number; h: number }

export type Hit = {
  id: string
  x: number
  y: number
  w: number
  h: number
  disabled?: boolean
  handler: () => void
  guide?: string
  press?: boolean
}

export type GuideMark = { key: string; x: number; y: number; w: number; h: number }

export type CoachMask = { hole: Rect | null; allowTabs: boolean; tabTop: number }

type Pointer = { x: number; y: number; t: number }

export type SafeHud = {
  left: number
  top: number
  right: number
  bottom: number
  capsule: Rect | null
}

export type StageFit = { scale: number; ox: number; oy: number }

export type WindowSafeInput = {
  width: number
  height: number
  pixelRatio?: number
  safeArea?: { left?: number; top?: number; right?: number; bottom?: number } | null
  statusBarHeight?: number
  capsule?: { left?: number; top?: number; right?: number; bottom?: number; width?: number; height?: number } | null
  capsuleFailed?: boolean
}

/** 接口失败或胶囊矩形为 0 时，在窗口坐标里预留的右上角胶囊带（css 像素，不按机型名写死）。 */
const FALLBACK_CAPSULE_WIDTH = 104
const FALLBACK_CAPSULE_RIGHT_MARGIN = 8
const FALLBACK_CAPSULE_BELOW_STATUS = 44
const FALLBACK_CAPSULE_MIN_BOTTOM = 80
const WINDOW_CAPSULE_PAD = 6

export const FULL_SAFE_HUD: SafeHud = { left: 0, top: 0, right: DESIGN_W, bottom: DESIGN_H, capsule: null }

export function fitStage(width: number, height: number): StageFit {
  const scale = Math.min(width / DESIGN_W, height / DESIGN_H)
  return {
    scale: Math.max(scale, 1e-6),
    ox: (width - DESIGN_W * scale) / 2,
    oy: (height - DESIGN_H * scale) / 2,
  }
}

export function shiftRect(rect: Rect, d: { dx: number; dy: number }): Rect {
  return box(rect.x + d.dx, rect.y + d.dy, rect.w, rect.h)
}

function rectsOverlap(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

function clampRange(start: number, end: number, min: number, max: number) {
  const a = Math.max(min, Math.min(max, start))
  const b = Math.max(min, Math.min(max, end))
  if (b <= a) return null
  return { a, b }
}

function windowBoxToDesign(left: number, top: number, right: number, bottom: number, fit: StageFit): Rect | null {
  const x0 = (left - fit.ox) / fit.scale
  const y0 = (top - fit.oy) / fit.scale
  const x1 = (right - fit.ox) / fit.scale
  const y1 = (bottom - fit.oy) / fit.scale
  const x = clampRange(x0, x1, 0, DESIGN_W)
  const y = clampRange(y0, y1, 0, DESIGN_H)
  if (!x || !y) return null
  return box(x.a, y.a, x.b - x.a, y.b - y.a)
}

export function isValidCapsuleRect(rect: { left?: number; top?: number; right?: number; bottom?: number; width?: number; height?: number } | null | undefined) {
  if (!rect) return false
  const left = rect.left ?? 0
  const top = rect.top ?? 0
  const right = rect.right ?? (left + (rect.width ?? 0))
  const bottom = rect.bottom ?? (top + (rect.height ?? 0))
  const w = right - left
  const h = bottom - top
  return w > 0 && h > 0
}

function fallbackCapsuleWindow(width: number, statusBarHeight?: number) {
  const bottom = Math.max(
    FALLBACK_CAPSULE_MIN_BOTTOM,
    (statusBarHeight && statusBarHeight > 0 ? statusBarHeight + FALLBACK_CAPSULE_BELOW_STATUS : FALLBACK_CAPSULE_MIN_BOTTOM),
  )
  const right = Math.max(0, width - FALLBACK_CAPSULE_RIGHT_MARGIN)
  const left = Math.max(0, right - FALLBACK_CAPSULE_WIDTH)
  return { left, top: 0, right, bottom }
}

export function computeSafeHud(input: WindowSafeInput, fit = fitStage(input.width, input.height)): SafeHud {
  const W = input.width
  const H = input.height
  let left = 0
  let top = 0
  let right = W
  let bottom = H
  if (input.safeArea) {
    left = input.safeArea.left ?? 0
    top = input.safeArea.top ?? 0
    right = input.safeArea.right ?? W
    bottom = input.safeArea.bottom ?? H
  } else {
    top = input.statusBarHeight ?? 0
  }
  const inset = windowBoxToDesign(left, top, right, bottom, fit)
  const safe: SafeHud = inset
    ? { left: inset.x, top: inset.y, right: inset.x + inset.w, bottom: inset.y + inset.h, capsule: null }
    : { ...FULL_SAFE_HUD }
  if (safe.right <= safe.left) {
    safe.left = 0
    safe.right = DESIGN_W
  }
  if (safe.bottom <= safe.top) {
    safe.top = 0
    safe.bottom = DESIGN_H
  }

  const pad = WINDOW_CAPSULE_PAD
  let capWin: { left: number; top: number; right: number; bottom: number } | null = null
  if (input.capsuleFailed || !isValidCapsuleRect(input.capsule)) {
    capWin = fallbackCapsuleWindow(W, input.statusBarHeight)
  } else if (input.capsule) {
    const c = input.capsule
    const cLeft = c.left ?? 0
    const cTop = c.top ?? 0
    const cRight = c.right ?? (cLeft + (c.width ?? 0))
    const cBottom = c.bottom ?? (cTop + (c.height ?? 0))
    capWin = { left: cLeft, top: cTop, right: cRight, bottom: cBottom }
  }
  if (capWin) {
    safe.capsule = windowBoxToDesign(capWin.left - pad, capWin.top - pad, capWin.right + pad, capWin.bottom + pad, fit)
  }
  return safe
}

export function insetRectIntoSafe(rect: Rect, safe: SafeHud): Rect {
  let x = rect.x
  let y = rect.y
  const { w, h } = rect
  const cap = safe.capsule
  if (cap && w > 0 && h > 0 && rectsOverlap({ x, y, w, h }, cap)) {
    const options: { dx: number; dy: number }[] = []
    const down = cap.y + cap.h - y
    if (down > 0) options.push({ dx: 0, dy: down })
    const leftTo = cap.x - w
    if (x > leftTo && leftTo >= safe.left) options.push({ dx: leftTo - x, dy: 0 })
    let best = options[0] ?? { dx: 0, dy: Math.max(0, down) }
    for (const option of options) {
      if (option.dx * option.dx + option.dy * option.dy < best.dx * best.dx + best.dy * best.dy) best = option
    }
    x += best.dx
    y += best.dy
  }
  if (x < safe.left) x = safe.left
  if (y < safe.top) y = safe.top
  if (x + w > safe.right) x = safe.right - w
  if (y + h > safe.bottom) y = safe.bottom - h
  if (w > safe.right - safe.left) x = safe.left
  if (h > safe.bottom - safe.top) y = safe.top
  return box(x, y, w, h)
}

export function hudDeltaFor(rect: Rect, safe: SafeHud) {
  const next = insetRectIntoSafe(rect, safe)
  return { dx: next.x - rect.x, dy: next.y - rect.y }
}

export function hudGroupDeltaFor(rects: Rect[], safe: SafeHud) {
  if (!rects.length) return { dx: 0, dy: 0 }
  const x0 = Math.min(...rects.map((r) => r.x))
  const y0 = Math.min(...rects.map((r) => r.y))
  const x1 = Math.max(...rects.map((r) => r.x + r.w))
  const y1 = Math.max(...rects.map((r) => r.y + r.h))
  return hudDeltaFor(box(x0, y0, x1 - x0, y1 - y0), safe)
}

function readWindowInfo(): WindowInfo {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getWindowInfo === 'function') return wx.getWindowInfo()
  } catch { /* fall through */ }
  try {
    if (typeof wx !== 'undefined') return wx.getSystemInfoSync()
  } catch { /* fall through */ }
  return { windowWidth: 375, windowHeight: 667, pixelRatio: 2 }
}

function screenInfo() {
  const info = readWindowInfo()
  return {
    width: info.windowWidth || info.screenWidth || 375,
    height: info.windowHeight || info.screenHeight || 667,
    pixelRatio: info.pixelRatio || 1,
    raw: info,
  }
}

function pointOf(touch: TouchPoint): { x: number; y: number } {
  return { x: touch.clientX ?? touch.x ?? 0, y: touch.clientY ?? touch.y ?? 0 }
}

function menuButtonRect() {
  if (typeof wx === 'undefined' || typeof wx.getMenuButtonBoundingClientRect !== 'function') return null
  try {
    return wx.getMenuButtonBoundingClientRect()
  } catch {
    return null
  }
}

export const KAITI_FAMILY = 'Qingxiao Kaiti'
let kaitiFace = ''
let defaultFontFamily = '"Qingxiao Kaiti", serif'

export function setEngineFontFamily(family: string) {
  const name = family ? family.trim().replace(/^["']|["']$/g, '') : ''
  if (name) kaitiFace = name
  defaultFontFamily = cssFontFamily(name || KAITI_FAMILY)
}

export function engineFontFamily() {
  return defaultFontFamily
}

export function cssFontFamily(family: string) {
  const trimmed = family.trim()
  if (trimmed.includes(',')) {
    return kaitiFace ? trimmed.replace(/["']?Qingxiao Kaiti["']?/g, `"${kaitiFace}"`) : trimmed
  }
  const name = trimmed.replace(/^["']|["']$/g, '')
  const used = (!name || name === KAITI_FAMILY) && kaitiFace ? kaitiFace : (name || KAITI_FAMILY)
  return `"${used}", serif`
}

function fontShorthand(size: number, bold: boolean, family?: string) {
  return `${bold ? 'bold ' : ''}${size}px ${cssFontFamily(family || defaultFontFamily)}`
}

export class Engine {
  canvas: MiniCanvas
  ctx: CanvasRenderingContext2D
  width = 375
  height = 667
  pixelRatio = 1
  scale = 1
  ox = 0
  oy = 0
  hits: Hit[] = []
  guides: GuideMark[] = []
  coachMask: CoachMask | null = null
  scrollY = 0
  scrollMax = 0
  private dragging = false
  private start: Pointer | null = null
  private last: Pointer | null = null
  private moved = 0
  onTap: ((x: number, y: number) => boolean) | null = null
  onScroll: ((y: number) => void) | null = null
  dirty = true
  private pressId: string | null = null
  private pressDownAt = 0
  private pressUpAt = 0
  private forcedPress = new Map<string, number>()

  constructor() {
    this.canvas = wx.createCanvas()
    this.ctx = this.canvas.getContext('2d')
    this.resize()
    if (typeof wx.onWindowResize === 'function') wx.onWindowResize(() => { this.resize(); this.dirty = true })
    wx.onTouchStart((e) => this.touchStart(e))
    wx.onTouchMove((e) => this.touchMove(e))
    wx.onTouchEnd((e) => this.touchEnd(e))
    if (typeof wx.onTouchCancel === 'function') wx.onTouchCancel((e) => this.touchCancel(e))
    if (typeof wx.onMouseWheel === 'function') {
      wx.onMouseWheel((e) => this.mouseWheel(e?.deltaY ?? 0))
    }
  }

  safeHud: SafeHud = { ...FULL_SAFE_HUD }

  resize() {
    const info = screenInfo()
    this.width = info.width
    this.height = info.height
    this.pixelRatio = info.pixelRatio
    this.canvas.width = Math.max(1, Math.floor(this.width * this.pixelRatio))
    this.canvas.height = Math.max(1, Math.floor(this.height * this.pixelRatio))
    this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0)
    const fit = fitStage(this.width, this.height)
    this.scale = fit.scale
    this.ox = fit.ox
    this.oy = fit.oy
    const cap = menuButtonRect()
    this.safeHud = computeSafeHud({
      width: this.width,
      height: this.height,
      pixelRatio: this.pixelRatio,
      safeArea: info.raw.safeArea,
      statusBarHeight: info.raw.statusBarHeight,
      capsule: cap,
      capsuleFailed: !isValidCapsuleRect(cap),
    }, fit)
  }

  insetHud(rect: Rect) {
    return insetRectIntoSafe(rect, this.safeHud)
  }

  hudDelta(rect: Rect) {
    return hudDeltaFor(rect, this.safeHud)
  }

  hudGroupDelta(rects: Rect[]) {
    return hudGroupDeltaFor(rects, this.safeHud)
  }

  shiftAsset(key: string, d: { dx: number; dy: number }) {
    const meta = asset(key)
    if (!meta) return
    this.drawAsset(key, box(meta.x + d.dx, meta.y + d.dy, meta.w, meta.h))
  }

  begin() {
    const { ctx, width, height } = this
    ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0)
    ctx.fillStyle = STAGE_FILL
    ctx.fillRect(0, 0, width, height)
    ctx.save()
    ctx.translate(this.ox, this.oy)
    ctx.scale(this.scale, this.scale)
    ctx.beginPath()
    ctx.rect(0, 0, DESIGN_W, DESIGN_H)
    ctx.clip()
    this.hits = []
    this.guides = []
    this.coachMask = null
    this.clearPressIfDone()
  }

  end() {
    this.ctx.restore()
  }

  toDesign(sx: number, sy: number): { x: number; y: number } | null {
    const x = (sx - this.ox) / this.scale
    const y = (sy - this.oy) / this.scale
    if (x < 0 || y < 0 || x > DESIGN_W || y > DESIGN_H) return null
    return { x, y }
  }

  setScroll(max: number, y?: number) {
    this.scrollMax = Math.max(0, max)
    if (y != null) this.scrollY = y
    this.scrollY = Math.max(0, Math.min(this.scrollMax, this.scrollY))
  }

  clearScroll() {
    this.scrollY = 0
    this.scrollMax = 0
  }

  hit(id: string, box: Rect, handler: () => void, disabled = false, guide?: string, press = false) {
    this.hits.push({ id, ...box, handler, disabled, guide, press })
    if (guide) this.markGuide(guide, box)
  }

  /** Forced 0..1 amount for isolation stills. Pass null to clear. */
  forcePress(id: string, amount: number | null) {
    if (amount == null) this.forcedPress.delete(id)
    else this.forcedPress.set(id, Math.max(0, Math.min(1, amount)))
  }

  pressAmount(id: string) {
    const forced = this.forcedPress.get(id)
    if (forced != null) return forced
    if (this.pressId !== id) return 0
    const now = Date.now()
    const dur = 100
    if (this.pressUpAt) {
      const t = 1 - (now - this.pressUpAt) / dur
      return t <= 0 ? 0 : Math.min(1, t)
    }
    return Math.min(1, (now - this.pressDownAt) / dur)
  }

  private hitById(id: string): Hit | null {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      if (this.hits[i]!.id === id) return this.hits[i]!
    }
    return null
  }

  private beginPress(hit: Hit) {
    if (hit.disabled || !hit.press) return
    this.pressId = hit.id
    this.pressDownAt = Date.now()
    this.pressUpAt = 0
    pressTick()
    this.dirty = true
  }

  private releasePress(commit: boolean) {
    if (!this.pressId || this.pressUpAt) return null
    const id = this.pressId
    this.pressUpAt = Date.now()
    this.dirty = true
    if (!commit) return null
    return this.hitById(id)
  }

  private clearPressIfDone() {
    if (this.pressId && this.pressUpAt && Date.now() - this.pressUpAt >= 100) {
      this.pressId = null
      this.pressUpAt = 0
    }
  }


  markGuide(key: string, rect: Rect) {
    this.guides.push({ key, ...rect })
  }

  findGuide(key: string, aliases?: string[]): Rect | null {
    const keys = aliases && aliases.length ? aliases : [key]
    for (const a of keys) {
      for (let i = this.guides.length - 1; i >= 0; i--) {
        const g = this.guides[i]!
        if (g.key === a) return { x: g.x, y: g.y, w: g.w, h: g.h }
      }
      for (let i = this.hits.length - 1; i >= 0; i--) {
        const h = this.hits[i]!
        if (h.guide === a || h.id === a) return { x: h.x, y: h.y, w: h.w, h: h.h }
      }
    }
    return null
  }

  setCoachMask(mask: CoachMask | null) {
    this.coachMask = mask
  }

  coachBlocks(x: number, y: number): boolean {
    const mask = this.coachMask
    if (!mask) return false
    if (mask.hole && x >= mask.hole.x && y >= mask.hole.y && x <= mask.hole.x + mask.hole.w && y <= mask.hole.y + mask.hole.h) return false
    if (mask.allowTabs && y >= mask.tabTop) return false
    return true
  }

  roundPath(rect: Rect, r = 10) {
    const ctx = this.ctx
    const { x, y, w, h } = rect
    const rr = Math.max(0, Math.min(r, w / 2, h / 2))
    ctx.moveTo(x + rr, y)
    ctx.arcTo(x + w, y, x + w, y + h, rr)
    ctx.arcTo(x + w, y + h, x, y + h, rr)
    ctx.arcTo(x, y + h, x, y, rr)
    ctx.arcTo(x, y, x + w, y, rr)
    ctx.closePath()
  }

  roundStroke(rect: Rect, color: string, width = 2, r = 10) {
    const ctx = this.ctx
    ctx.beginPath()
    this.roundPath(rect, r)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }

  drawAsset(key: string, dest?: Partial<Rect>) {
    const meta = asset(key)
    const img = imageOf(key)
    if (!meta || !img) return
    const x = dest?.x ?? meta.x
    const y = dest?.y ?? meta.y
    const w = dest?.w ?? meta.w
    const h = dest?.h ?? meta.h
    this.ctx.drawImage(img as unknown as CanvasImageSource, x, y, w, h)
  }

  drawAssetSlice(key: string, dest: Rect, source?: Rect) {
    const meta = asset(key)
    const img = imageOf(key)
    if (!meta || !img) return
    const sx = source?.x ?? 0
    const sy = source?.y ?? 0
    const sw = source?.w ?? meta.nativeW ?? img.width
    const sh = source?.h ?? meta.nativeH ?? img.height
    this.ctx.drawImage(img as unknown as CanvasImageSource, sx, sy, sw, sh, dest.x, dest.y, dest.w, dest.h)
  }

  fill(rect: Rect, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
  }

  stroke(rect: Rect, color: string, width = 2) {
    this.ctx.strokeStyle = color
    this.ctx.lineWidth = width
    this.ctx.strokeRect(rect.x + width / 2, rect.y + width / 2, rect.w - width, rect.h - width)
  }

  roundFill(rect: Rect, color: string, r = 10) {
    const ctx = this.ctx
    const { x, y, w, h } = rect
    const rr = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + rr, y)
    ctx.arcTo(x + w, y, x + w, y + h, rr)
    ctx.arcTo(x + w, y + h, x, y + h, rr)
    ctx.arcTo(x, y + h, x, y, rr)
    ctx.arcTo(x, y, x + w, y, rr)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }

  measureLineWidth(value: string, size: number, tracking = 0, bold = false, family?: string) {
    const ctx = this.ctx
    ctx.font = fontShorthand(size, bold, family)
    const chars = Array.from(value)
    if (!chars.length) return 0
    if (!tracking) return ctx.measureText(value).width
    return chars.reduce((sum, ch, i) => sum + ctx.measureText(ch).width + (i < chars.length - 1 ? tracking : 0), 0)
  }

  measureInkWidth(value: string, size: number, bold = false, family?: string) {
    const ctx = this.ctx
    ctx.font = fontShorthand(size, bold, family)
    const m = ctx.measureText(value)
    const ink = (m.actualBoundingBoxRight ?? 0) - (m.actualBoundingBoxLeft ?? 0)
    if (ink > 1) return ink
    return Math.max(1, size * 0.28)
  }

  nativeAscent(size: number, sample = '汉0123456789灵石一层', bold = false, family?: string) {
    const ctx = this.ctx
    ctx.font = fontShorthand(size, bold, family)
    const m = ctx.measureText(sample)
    const ascent = m.actualBoundingBoxAscent
    return ascent && ascent > 0 ? ascent : size * 0.86
  }

  text(
    value: string,
    x: number,
    y: number,
    opts: {
      size?: number
      color?: string
      align?: CanvasTextAlign
      baseline?: CanvasTextBaseline
      bold?: boolean
      stroke?: string
      strokeWidth?: number
      maxWidth?: number
      tracking?: number
      gradient?: [string, string]
      fontFamily?: string
      shadow?: { x: number; y: number; color: string; alpha?: number }
    } = {},
  ) {
    const ctx = this.ctx
    const size = opts.size ?? 22
    const tracking = opts.tracking ?? 0
    ctx.font = fontShorthand(size, Boolean(opts.bold), opts.fontFamily)
    ctx.textBaseline = opts.baseline ?? 'alphabetic'
    const chars = Array.from(value)
    const width = this.measureLineWidth(value, size, tracking, Boolean(opts.bold), opts.fontFamily)
    let start = x
    const align = opts.align ?? 'left'
    if (align === 'center') start = x - width / 2
    else if (align === 'right') start = x - width
    if (opts.gradient) {
      const m = ctx.measureText(chars[0] ?? '汉')
      const top = y - (m.actualBoundingBoxAscent || size * 0.86)
      const bot = y + (m.actualBoundingBoxDescent || size * 0.14)
      const grad = ctx.createLinearGradient(start, top, start, bot)
      grad.addColorStop(0, opts.gradient[0])
      grad.addColorStop(1, opts.gradient[1])
      ctx.fillStyle = grad
    } else {
      ctx.fillStyle = opts.color ?? '#ebd4a1'
    }
    const paint = (mode: 'stroke' | 'fill') => {
      if (tracking) {
        ctx.textAlign = 'left'
        let cx = start
        for (const ch of chars) {
          if (mode === 'stroke') ctx.strokeText(ch, cx, y)
          else ctx.fillText(ch, cx, y)
          cx += ctx.measureText(ch).width + tracking
        }
      } else {
        ctx.textAlign = align
        if (opts.maxWidth) {
          if (mode === 'stroke') ctx.strokeText(value, x, y, opts.maxWidth)
          else ctx.fillText(value, x, y, opts.maxWidth)
        } else if (mode === 'stroke') ctx.strokeText(value, x, y)
        else ctx.fillText(value, x, y)
      }
    }
    if (opts.shadow) {
      ctx.save()
      ctx.translate(opts.shadow.x, opts.shadow.y)
      ctx.globalAlpha = opts.shadow.alpha ?? 1
      ctx.fillStyle = opts.shadow.color
      paint('fill')
      ctx.restore()
    }
    if (opts.stroke) {
      ctx.lineJoin = 'round'
      ctx.strokeStyle = opts.stroke
      ctx.lineWidth = opts.strokeWidth ?? 1.4
      paint('stroke')
    }
    paint('fill')
  }

  wrapText(value: string, x: number, y: number, maxWidth: number, lineHeight: number, opts: Parameters<Engine['text']>[3] = {}) {
    const size = opts.size ?? 18
    const tracking = opts.tracking ?? 0
    this.ctx.font = fontShorthand(size, Boolean(opts.bold), opts.fontFamily)
    const chars = Array.from(value)
    let line = ''
    let cy = y
    for (const ch of chars) {
      const next = line + ch
      if (line && this.measureLineWidth(next, size, tracking, Boolean(opts.bold), opts.fontFamily) > maxWidth) {
        this.text(line, x, cy, opts)
        line = ch
        cy += lineHeight
      } else line = next
    }
    if (line) this.text(line, x, cy, opts)
    return cy
  }

  private mouseWheel(deltaY: number) {
    if (!deltaY || this.scrollMax <= 0) return
    const designDy = deltaY / this.scale
    this.scrollY = Math.max(0, Math.min(this.scrollMax, this.scrollY + designDy))
    this.onScroll?.(this.scrollY)
    this.dirty = true
  }

  private touchStart(e: TouchEvt) {
    const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
    if (!t) return
    const p = pointOf(t)
    this.start = { ...p, t: Date.now() }
    this.last = this.start
    this.moved = 0
    this.dragging = false
    const d = this.toDesign(p.x, p.y)
    if (!d) return
    if (this.coachBlocks(d.x, d.y)) return
    const hit = this.pick(d.x, d.y)
    if (hit && hit.press && !hit.disabled) this.beginPress(hit)
  }

  private touchMove(e: TouchEvt) {
    const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0])
    if (!t || !this.last) return
    const p = pointOf(t)
    const dy = p.y - this.last.y
    const dx = p.x - this.last.x
    this.moved += Math.abs(dx) + Math.abs(dy)
    this.last = { ...p, t: Date.now() }
    if (this.scrollMax > 0 && this.moved > 8) {
      this.dragging = true
      const designDy = dy / this.scale
      this.scrollY = Math.max(0, Math.min(this.scrollMax, this.scrollY - designDy))
      this.onScroll?.(this.scrollY)
      this.dirty = true
    }
    if (this.pressId && !this.pressUpAt) {
      const d = this.toDesign(p.x, p.y)
      const box = this.hitById(this.pressId)
      const left = !d || !box || !contains(box, d.x, d.y)
      if (left || this.dragging) this.releasePress(false)
    }
  }

  private touchCancel(_e: TouchEvt) {
    this.releasePress(false)
    this.start = null
    this.last = null
    this.dragging = false
  }

  private touchEnd(e: TouchEvt) {
    const t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0])
    const start = this.start
    const wasDragging = this.dragging && this.moved > 12
    const pressId = this.pressId
    const pressPending = Boolean(pressId && !this.pressUpAt)
    this.start = null
    this.last = null
    if (!t || !start) {
      this.releasePress(false)
      return
    }
    const p = pointOf(t)
    const d = this.toDesign(p.x, p.y)
    if (pressPending) {
      const box = this.hitById(pressId!)
      const inside = Boolean(d && box && contains(box, d.x, d.y))
      const hit = this.releasePress(Boolean(inside && !wasDragging && d && !this.coachBlocks(d.x, d.y)))
      this.dragging = false
      if (hit && !hit.disabled) hit.handler()
      return
    }
    if (wasDragging) {
      this.dragging = false
      return
    }
    this.dragging = false
    if (!d) return
    if (this.onTap?.(d.x, d.y)) return
    if (this.coachBlocks(d.x, d.y)) return
    const hit = this.pick(d.x, d.y)
    if (hit && !hit.disabled) hit.handler()
  }

  pick(x: number, y: number): Hit | null {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i]!
      if (x >= h.x && y >= h.y && x <= h.x + h.w && y <= h.y + h.h) return h
    }
    return null
  }
}

export function box(x: number, y: number, w: number, h: number): Rect {
  return { x, y, w, h }
}

export function contains(r: Rect, x: number, y: number) {
  return x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h
}
