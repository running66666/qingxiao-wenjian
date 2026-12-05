import { asset } from '../assets'
import { click } from '../audio'
import { COLORS, TABBAR } from '../chrome'
import { box, Engine, KAITI_FAMILY, type Rect, shiftRect } from '../engine'
import type { GameStore } from '../store'
import { templateOf } from '../vendor/data'
import {
  autoDispatchSelection,
  DISPATCH_TASKS,
  dispatchCandidates,
  dispatchStatus,
  isDispatched,
  jobOf,
  onFormation,
  type DispatchTask,
} from '../vendor/logic/dispatch'
import { rewardText, spanText } from '../vendor/logic/text'

const HEADER_H = 488
const BOARD = { w: 624, h: 456 }
const MARGIN = 48
const GAP = 24
const FOOT_PAD = 48
const FOOTER_H = 30
const BTN = { w: 144, h: 93, y: 331 }
const INK = '#23170f'
const TEAL = '#163d38'
const RED = '#5f1f15'

const STATIC_SUFFIXES = [
  'title',
  'description-1',
  'description-2',
  'need-label',
  'need',
  'reward-label',
  'reward-1',
  'reward-2',
  'time-label',
  'time',
]

function drawLayer(engine: Engine, key: string, origin: Rect) {
  const meta = asset(key)
  if (!meta) return
  engine.drawAsset(key, box(origin.x + meta.x, origin.y + meta.y, meta.w, meta.h))
}

function drawAction(engine: Engine, action: 'one-click' | 'claim' | 'recall', ox: number, oy: number, sy: number, onClick: () => void, dim = false) {
  const dest = box(ox, oy, BTN.w, BTN.h)
  if (asset('dispatch-btn-shell')) engine.drawAsset('dispatch-btn-shell', dest)
  else engine.roundFill(dest, '#5a3a16', 8)
  const key = `dispatch-type-button-${action}`
  const meta = asset(key)
  if (meta) engine.drawAsset(key, box(ox + meta.x, oy + meta.y, meta.w, meta.h))
  else {
    const label = action === 'one-click' ? '一键派遣' : action === 'claim' ? '领取' : '召回'
    engine.text(label, ox + BTN.w / 2, oy + 56, { size: 22, align: 'center', color: COLORS.GOLD, fontFamily: KAITI_FAMILY })
  }
  if (dim) {
    const ctx = engine.ctx
    ctx.save()
    ctx.globalAlpha = 0.45
    engine.fill(dest, '#1a140e')
    ctx.restore()
  }
  engine.hit(`dispatch-${action}-${ox}-${oy}`, box(dest.x, dest.y - sy, dest.w, dest.h), onClick, false)
}

export function dispatchNeedLine(task: DispatchTask) {
  if (task.sect) return `须派出一名${task.sect}弟子`
  return `须派出 ${task.slots} 人`
}

export function dispatchFailureLines(task: DispatchTask, save: GameStore['save']): [string, string] {
  const pool = dispatchCandidates(task, save)
  if (task.sect && !pool.length) return [`暂无空闲${task.sect}弟子`, dispatchNeedLine(task)]
  if (!pool.length) {
    return [task.allow === 'disciple' ? '尚未持有合格弟子' : '尚未持有合格人选', dispatchNeedLine(task)]
  }
  return ['合格空闲人选不足', dispatchNeedLine(task)]
}

export function drawDispatch(engine: Engine, game: GameStore) {
  const tasks = DISPATCH_TASKS
  const boardsH = HEADER_H + tasks.length * BOARD.h + Math.max(0, tasks.length - 1) * GAP
  const contentH = boardsH + FOOT_PAD
  engine.setScroll(Math.max(0, contentH - TABBAR.y))
  const sy = engine.scrollY
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, 720, contentH)
  ctx.clip()
  ctx.translate(0, -sy)

  if (asset('dispatch-header')) engine.drawAsset('dispatch-header', box(0, 0, 720, HEADER_H))
  else engine.fill(box(0, 0, 720, HEADER_H), '#1a140e')

  const midTop = HEADER_H
  const midH = boardsH - HEADER_H
  const railY = midTop
  if (asset('dispatch-rail-left')) engine.drawAsset('dispatch-rail-left', box(0, railY, 48, Math.max(340, midH)))
  if (asset('dispatch-rail-right')) engine.drawAsset('dispatch-rail-right', box(672, railY, 48, Math.max(340, midH)))

  tasks.forEach((task, i) => {
    const y = HEADER_H + i * (BOARD.h + GAP)
    if (i > 0 && asset('dispatch-gap')) engine.drawAsset('dispatch-gap', box(0, y - GAP, 720, GAP))
    const origin = box(MARGIN, y, BOARD.w, BOARD.h)
    if (asset('dispatch-board')) engine.drawAsset('dispatch-board', origin)
    else engine.roundFill(origin, 'rgba(42,30,18,0.92)', 12)

    const status = dispatchStatus(game.save, task.id, game.now)
    const job = jobOf(game.save, task.id)
    const names = job?.members.map((id) => templateOf(id).name) ?? []
    const plan = status === 'idle' ? autoDispatchSelection(game.save, task.id, game.now) : null

    for (const suffix of STATIC_SUFFIXES) {
      drawLayer(engine, `dispatch-type-${task.id}-${suffix}`, origin)
    }
    if (status === 'idle') drawLayer(engine, `dispatch-type-${task.id}-status`, origin)
    if (status === 'idle' && !plan?.error) drawLayer(engine, `dispatch-type-${task.id}-idle-helper`, origin)
    if (status !== 'idle') {
      const label = status === 'running' ? '进行中' : status === 'ready' ? '可领取' : '今日已领'
      engine.text(label, origin.x + 480, origin.y + 70, { size: 20, color: TEAL, fontFamily: KAITI_FAMILY })
    }

    if (status === 'running' && job) {
      engine.text(`已派：${names.join('、')}`, origin.x + 72, origin.y + 356, { size: 22, color: INK, fontFamily: KAITI_FAMILY })
      engine.text(`剩余 ${spanText(job.endsAt - game.now)}`, origin.x + 72, origin.y + 390, { size: 22, color: TEAL, fontFamily: KAITI_FAMILY })
      drawAction(engine, 'recall', origin.x + 428, origin.y + BTN.y, sy, () => game.recallDispatch(task.id))
    } else if (status === 'ready' && job) {
      engine.text(`已派：${names.join('、')}`, origin.x + 72, origin.y + 356, { size: 22, color: INK, fontFamily: KAITI_FAMILY })
      drawAction(engine, 'claim', origin.x + 260, origin.y + BTN.y, sy, () => game.claimDispatch(task.id))
      drawAction(engine, 'recall', origin.x + 428, origin.y + BTN.y, sy, () => game.recallDispatch(task.id))
    } else if (status === 'claimed') {
      engine.text('今日已领取，明日可再派。', origin.x + 72, origin.y + 390, { size: 24, color: TEAL, fontFamily: KAITI_FAMILY })
    } else {
      if (plan?.error) {
        const lines = dispatchFailureLines(task, game.save)
        engine.text(lines[0], origin.x + 72, origin.y + 356, { size: 24, color: RED, fontFamily: KAITI_FAMILY })
        engine.text(lines[1], origin.x + 72, origin.y + 390, { size: 22, color: INK, fontFamily: KAITI_FAMILY })
      }
      drawAction(engine, 'one-click', origin.x + 428, origin.y + BTN.y, sy, () => {
        if (plan?.error) { game.notify(plan.error, 'deny'); return }
        game.startDispatch(task.id)
      }, Boolean(plan?.error))
    }
    void rewardText
  })

  if (contentH > boardsH) engine.fill(box(0, boardsH, 720, contentH - boardsH), '#3a2a18')
  if (asset('dispatch-footer')) engine.drawAsset('dispatch-footer', box(0, contentH - FOOTER_H, 720, FOOTER_H))
  ctx.restore()

  // 返回始终钉在屏顶，点击区域对齐页眉挖空处。
  const dispatchBack = engine.insetHud(box(16, 40, 140, 70))
  if (dispatchBack.y !== 40 || dispatchBack.x !== 16) engine.drawAsset('btn-back', dispatchBack)
  engine.hit('dispatch-back', dispatchBack, () => { click(); game.back() })
}
