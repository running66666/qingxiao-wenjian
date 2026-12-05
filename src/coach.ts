import { box, contains, DESIGN_H, DESIGN_W, type Rect } from './engine'
import { coachTarget, type CoachTarget } from './vendor/logic/guide'
import { idlePending } from './vendor/logic/save'
import type { GameStore } from './store'
import { confirmFormationPageBox } from './vendor/ui/approved-pages/formation-model'

export const TAB_TOP = 1165
export const GIFT_MASK = box(0, 0, 720, 1165)
export const GIFT_PANEL = box(37, 446, 646, 218)
export const GIFT_BUTTON = box(221, 575, 276, 79)
export const IDLE_CLAIM = box(211, 868, 298, 71)
export const BATTLE_BTN = box(90 * (720 / 430), 607 * (720 / 430), (341 - 90) * (720 / 430), (686 - 607) * (720 / 430))
const _confirmPage = confirmFormationPageBox()
export const CONFIRM_FORMATION = box(_confirmPage[0], _confirmPage[1], _confirmPage[2] - _confirmPage[0], _confirmPage[3] - _confirmPage[1])
export const TAB_LOCKED_ALPHA = 0.45

/** 网页设备宽 430，小游戏在 720 设计坐标里按同一比例换算。 */

const PREVIEW = 430
const S = DESIGN_W / PREVIEW

export const COACH_MASK = 'rgba(0,0,0,0.6157)'
export const HOLE_PAD = 6 * S
export const COACH_GAP = 8 * S
export const CLEARANCE = 6 * S
export const SIDE_SAFETY = 12 * S
export const POINTER_W = 22 * S
export const POINTER_ASPECT = 417 / 294
export const POINTER_H = POINTER_W * POINTER_ASPECT
export const PLAQUE_ASPECT = 127 / 640
export const HIGHLIGHT = {
  outer: '#ad8b4c',
  inner: '#745629',
  outerStroke: 2 * S,
  innerStroke: 1 * S,
  radius: 4 * S,
}

/** 与网页 WIDE_COACH 相同的 430 预览规格，运行时再按宽度换算。 */
const WIDE: Record<string, { x: number; w: number; gap: number; prefer: 'above' | 'below' }> = {
  'idle-claim': { x: 22, w: 386, gap: 28, prefer: 'below' },
  'disciple-ling-qingqiu': { x: 29, w: 372, gap: 0, prefer: 'above' },
  'confirm-formation': { x: 18, w: 394, gap: 32, prefer: 'above' },
  'stage-shanmen': { x: 16, w: 398, gap: 39, prefer: 'above' },
  // 底栏提示匾按锁定宽 394–406@430，不能缩到页签那么窄，否则「凌清秋」会拆行出框。
  'home-disciples': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'tab-disciples': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'home-formation': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'tab-formation': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'home-arena': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'tab-arena': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'home-beasts': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'tab-beasts': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'beast-qingzhang-quan': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'beast-askling': { x: 16, w: 398, gap: 16, prefer: 'above' },
  'askling-daily': { x: 16, w: 398, gap: 16, prefer: 'above' },
}

export const GUIDE_ALIASES: Record<string, string[]> = {
  'home-disciples': ['home-disciples', 'tab-disciples'],
  'home-formation': ['home-formation', 'tab-formation'],
  'home-arena': ['home-arena', 'tab-arena'],
  'home-beasts': ['home-beasts', 'tab-beasts'],
}

export type CoachPlan = {
  target: CoachTarget
  targetBox: Rect
  hole: Rect
  allowTabs: boolean
  tabTop: number
  plaque: Rect
  pointer: Rect
  tipAbove: boolean
  scrollDelta: number
}

export function padHole(targetBox: Rect): Rect {
  return box(targetBox.x - HOLE_PAD, targetBox.y - HOLE_PAD, targetBox.w + HOLE_PAD * 2, targetBox.h + HOLE_PAD * 2)
}

export function giftMask(tabTop = TAB_TOP) {
  return box(0, 0, 720, tabTop)
}

export function safeArea(hasTabBar: boolean, tabTop = TAB_TOP) {
  return {
    top: CLEARANCE,
    bottom: (hasTabBar ? tabTop : DESIGN_H) - CLEARANCE,
  }
}

/** 若挖洞落在安全区外，需要把页面上移的 scroll 增量（与 Engine.scrollY 同向）。 */
export function scrollDeltaToReveal(targetBox: Rect, hasTabBar: boolean, tabTop = TAB_TOP): number {
  // 底栏页签本身就在安全区外，不能为了「露在底栏之上」把挖洞上移。
  // 仅当目标已画在当前屏的底栏带上；第一屏下方的确认按钮等仍要上滚。
  if (targetBox.y >= tabTop && targetBox.y + targetBox.h <= DESIGN_H + 8) return 0
  const safe = safeArea(hasTabBar, tabTop)
  const holeTop = targetBox.y - HOLE_PAD
  const holeBottom = targetBox.y + targetBox.h + HOLE_PAD
  let delta = 0
  if (holeBottom > safe.bottom) delta += holeBottom - safe.bottom
  if (holeTop - delta < safe.top) delta -= safe.top - (holeTop - delta)
  return Math.abs(delta) < 0.5 ? 0 : delta
}

export function layoutPlaque(key: string, targetBox: Rect, hasTabBar: boolean, tabTop = TAB_TOP): { plaque: Rect; pointer: Rect; tipAbove: boolean } {
  const safe = safeArea(hasTabBar, tabTop)
  const spec = WIDE[key]
  let tipW: number
  let tipLeft: number
  let gap: number
  let prefer: 'above' | 'below' | null
  if (spec) {
    tipW = (DESIGN_W * spec.w) / PREVIEW
    tipLeft = (DESIGN_W * spec.x) / PREVIEW
    gap = spec.gap * S
    prefer = spec.prefer
  } else {
    const maxWidth = Math.max(0, DESIGN_W - SIDE_SAFETY * 2)
    tipW = Math.min(maxWidth, Math.max(200 * S, targetBox.w + 48 * S))
    const center = targetBox.x + targetBox.w / 2
    tipLeft = Math.min(Math.max(center - tipW / 2, SIDE_SAFETY), DESIGN_W - SIDE_SAFETY - tipW)
    gap = COACH_GAP + POINTER_H
    prefer = null
  }
  const tipH = tipW * PLAQUE_ASPECT
  const below = targetBox.y + targetBox.h + gap
  const above = targetBox.y - gap - tipH
  const fitsBelow = below + tipH <= safe.bottom
  const fitsAbove = above >= safe.top
  let tipAbove = prefer === 'above' ? (fitsAbove || !fitsBelow) : !fitsBelow && fitsAbove
  if (prefer === 'below' && fitsBelow) tipAbove = false
  if (prefer === 'above' && fitsAbove) tipAbove = true
  let tipTop = tipAbove ? Math.max(safe.top, above) : below
  if (tipTop + tipH > safe.bottom) tipTop = Math.max(safe.top, safe.bottom - tipH)
  if (tipTop < safe.top) tipTop = safe.top
  let plaque = box(tipLeft, tipTop, tipW, tipH)
  const overlaps = plaque.y < targetBox.y + targetBox.h && plaque.y + plaque.h > targetBox.y && plaque.x < targetBox.x + targetBox.w && plaque.x + plaque.w > targetBox.x
  if (overlaps) {
    tipAbove = !tipAbove
    tipTop = tipAbove ? Math.max(safe.top, targetBox.y - gap - tipH) : targetBox.y + targetBox.h + gap
    if (tipTop + tipH > safe.bottom) tipTop = Math.max(safe.top, safe.bottom - tipH)
    if (tipTop < safe.top) tipTop = safe.top
    plaque = box(tipLeft, tipTop, tipW, tipH)
  }
  // 箭头尖对准目标水平中心，不钉在匾中心。
  const px = Math.min(Math.max(targetBox.x + targetBox.w / 2 - POINTER_W / 2, SIDE_SAFETY), DESIGN_W - SIDE_SAFETY - POINTER_W)
  const pointer = tipAbove
    ? box(px, plaque.y + plaque.h, POINTER_W, POINTER_H)
    : box(px, plaque.y - POINTER_H, POINTER_W, POINTER_H)
  return { plaque, pointer, tipAbove }
}

export function planCoach(targetBox: Rect, target: CoachTarget, hasTabBar: boolean, tabTop = TAB_TOP): CoachPlan {
  const delta = scrollDeltaToReveal(targetBox, hasTabBar, tabTop)
  const shifted = delta ? box(targetBox.x, targetBox.y - delta, targetBox.w, targetBox.h) : targetBox
  const laid = layoutPlaque(target.key, shifted, hasTabBar, tabTop)
  return {
    target,
    targetBox: shifted,
    hole: padHole(shifted),
    allowTabs: !target.tab,
    tabTop: hasTabBar ? tabTop : DESIGN_H,
    plaque: laid.plaque,
    pointer: laid.pointer,
    tipAbove: laid.tipAbove,
    scrollDelta: delta,
  }
}

export function aliasKeys(key: string): string[] {
  return GUIDE_ALIASES[key] ?? [key]
}

/**
 * 与网页一致：挖洞处可点；当目标不是底栏页签时，底栏区域（未上锁页签及锁定提示）可点；其余遮罩拦住。
 */
export function coachAllowsClick(plan: CoachPlan, x: number, y: number): boolean {
  if (contains(plan.hole, x, y)) return true
  if (plan.allowTabs && y >= plan.tabTop) return true
  return false
}

export function currentCoachTarget(game: GameStore) {
  if (!game.save) return coachTarget(game.save, game.page, true)
  const idle = idlePending(game.save, game.now)
  return coachTarget(game.save, game.page, idle.cultivation <= 0 && idle.stones <= 0)
}
