import { asset, imageOf, thumbKey, unitPortraitKey } from '../assets'
import { box, Engine, KAITI_FAMILY, type Rect, shiftRect } from '../engine'
import { COLORS } from '../chrome'
import { playMusic, playSfx, stopMusic } from '../audio'
import { setupBattle } from '../vendor/logic/setup'
import { advance, runToEnd } from '../vendor/logic/combat'
import { describePrize } from '../vendor/logic/save'
import { arenaOf, stageOf } from '../vendor/data'
import { currentArenaDef } from '../vendor/logic/duel-sim'
import {
  CARD_SLOTS,
  FOOTER_SLOTS,
  RECORD_HIT,
  RECORD_TYPE,
  SPEED_SLOTS,
  SPEED_PLAQUE,
  FOOTER_PLAQUE,
  battleRoundText,
  battleTitleText,
  plaqueBox,
  TITLE_TYPE,
  ROUND_TYPE,
  TIP_TYPE,
  SPEED_TYPE,
  FOOTER_TYPE,
  LOG_LINE_TYPE,
  LOG_TITLE_TYPE,
  LOG_EXPANDED,
  LOG_COLLAPSE_TYPE,
} from '../vendor/ui/battle-page-layout'
import type { GameStore } from '../store'
import { drawArenaSettle } from './duel'
import { openDuelLobby } from './arena'
import type { BattleState, Reward, ItemInstance } from '../vendor/types'
import { ensureBattlePack, ensureExtraPack } from '../subpack'
import {
  closePanel,
  drawSwapPanel,
  drawTacticPanel,
  emptyPanelState,
  openSwapPanel,
  openTacticPanel,
  type BattlePanelState,
} from './battle-panels'
import { SETTLE_BACK, SETTLE_FAN, SETTLE_NAMEPLATE, SETTLE_SLOTS, drawTrialDefeatHint, settleCardCopy } from '../settle-layout'
import { drawTightMiddotText } from '../typography'
import { drawItemIcon } from './item-icon'
import { barFillDest, barFillSource } from '../battle-bars'
import { floatFor } from '../vendor/logic/combat'
import { TAGGED_FLOAT, taggedFloat } from '../tagged-floats'
import { PresentationPlayer } from '../vfx/presentation-player'
import { actionCue, CUE_STYLE, layoutActionCue } from '../vfx/battle-action-cue'
import { drawBattleVfx } from '../vfx/draw-vfx'
import { drawUnitStatusBadges } from '../battle-status-badges'

export type Speed = 1 | 2 | 4

type BattleSession = {
  state: BattleState
  mode: 'stage' | 'arena'
  id: string
  seed: number
  nonce: number
  speed: Speed
  paused: boolean
  logOpen: boolean
  leaveAsk: boolean
  settled: boolean
  showSettle: boolean
  prize: { reward: Reward | null; first: boolean; drops: ItemInstance[] }
  lastStep: number
  tip: string
  ui: BattlePanelState
  presenter: PresentationPlayer
}

let session: BattleSession | null = null

export function startBattleSession(game: GameStore, mode: 'stage' | 'arena', id: string, seed: number, nonce: number) {
  const state = setupBattle(game.save, mode, id, seed)
  session = {
    state,
    mode,
    id,
    seed,
    nonce,
    speed: 1,
    paused: false,
    logOpen: false,
    leaveAsk: false,
    settled: false,
    showSettle: false,
    prize: describePrize(game.save, mode, id, true, nonce),
    lastStep: Date.now(),
    tip: '',
    ui: emptyPanelState(),
    presenter: new PresentationPlayer(state),
  }
  void ensureBattlePack()
  playMusic('bgm_battle')
}

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()
}

export function hasBattleSession() {
  return Boolean(session)
}

export function peekBattleSession() {
  return session
}

export function clearBattleSession() {
  session = null
  stopMusic()
}

export function tickBattle(game: GameStore) {
  const s = session
  if (!s || s.showSettle) return
  const now = nowMs()
  if (s.leaveAsk || s.ui.panel !== 'none' || s.paused) {
    s.presenter.hold(now)
    return
  }
  if (s.presenter.busy) {
    if (s.presenter.phase === 'clearing') s.presenter.acknowledgeClear(now)
    else s.presenter.tick(now)
    playPresentationCues(s)
    const logs = s.presenter.frame().battle.log
    const latest = logs[logs.length - 1]
    if (latest) s.tip = latest.text
    return
  }
  if (s.state.result) {
    finish(game)
    return
  }
  s.state = advance(s.state)
  s.presenter.load(s.state, now, s.speed)
  s.lastStep = Date.now()
  const latest = s.state.log[s.state.log.length - 1]
  if (latest) s.tip = latest.text
  playPresentationCues(s)
}

function playPresentationCues(s: BattleSession) {
  for (const cue of s.presenter.takeCues()) playSfx(cue.sfx)
}

function finish(game: GameStore) {
  const s = session
  if (!s || s.settled) return
  s.settled = true
  s.prize = describePrize(game.save, s.mode, s.id, s.state.result === 'win', s.nonce)
  game.settleFight(s.mode, s.id, s.state.result === 'win', s.nonce)
  s.showSettle = true
  playSfx(s.state.result === 'win' ? 'sfx_victory' : 'sfx_defeat')
}

export function drawBattle(engine: Engine, game: GameStore) {
  const s = session
  if (!s) return
  engine.clearScroll()
  if (s.showSettle) {
    drawSettle(engine, game, s)
    return
  }
  engine.drawAsset('battle-page')
  // 标题、回合、底栏提示都是烘在底图上的字。盖布和活字必须留在设计原位，
  // 不能跟安全区/胶囊一起挪，否则会揭开「论剑台」「第 3 回合」「凌清秋施展问剑式」。
  const battleSpeed = engine.hudGroupDelta(SPEED_SLOTS.map((slot) => plaqueBox(slot.center, SPEED_PLAQUE)))
  const battleBot = engine.hudGroupDelta(FOOTER_SLOTS.map((slot) => plaqueBox(slot.center, FOOTER_PLAQUE)))
  coverBaked(engine, 'battle-cover-title', TITLE_TYPE.cover)
  coverBaked(engine, 'battle-cover-round', ROUND_TYPE.cover)
  coverBaked(engine, 'battle-cover-tip', TIP_TYPE.cover)
  const frame = s.presenter.frame()
  const view = frame.battle
  const clock = frame.clock
  const title = battleTitleText(s.mode)
  const round = battleRoundText(view.round)
  engine.text(title, TITLE_TYPE.startX, TITLE_TYPE.baseline, {
    size: TITLE_TYPE.size,
    color: TITLE_TYPE.color,
    stroke: TITLE_TYPE.strokeFill,
    strokeWidth: TITLE_TYPE.stroke,
  })
  engine.text(round, ROUND_TYPE.startX, ROUND_TYPE.baseline, {
    size: ROUND_TYPE.size,
    color: ROUND_TYPE.color,
    stroke: ROUND_TYPE.strokeFill,
    strokeWidth: ROUND_TYPE.stroke,
  })

  const stepMs = s.speed === 1 ? 760 : s.speed === 2 ? 380 : 180
  const floatProgress = clock && clock.progress < 1 ? clock.progress : Math.max(0, Math.min(1, (Date.now() - s.lastStep) / stepMs))
  for (const slot of CARD_SLOTS) {
    const interiorKey = `battle-interior-${slot.id}`
    if (asset(interiorKey)) engine.drawAsset(interiorKey)
    const unit = view.units.find((item) => item.side === slot.side && item.onField && item.position === slot.position)
    if (!unit) continue
    const img = imageOf(unitPortraitKey(unit)) ?? imageOf(thumbKey(unit.templateId))
    const dest = slot.portrait
    if (img) {
      const ctx = engine.ctx
      const scale = Math.max(dest.w / img.width, dest.h / img.height)
      const w = img.width * scale
      const h = img.height * scale
      ctx.save()
      ctx.beginPath()
      ctx.rect(dest.x, dest.y, dest.w, dest.h)
      ctx.clip()
      ctx.drawImage(img as unknown as CanvasImageSource, dest.x - (w - dest.w) / 2, dest.y - (h - dest.h) * 0.3, w, h)
      ctx.restore()
    }
    if (!unit.alive) engine.fill({ ...dest, h: dest.h }, 'rgba(0,0,0,0.45)')
    const hpRatio = unit.alive && unit.maxHp > 0 ? unit.hp / unit.maxHp : 0
    drawBar(engine, slot.hp, hpRatio, 'hp', 'battle-hp', '#8a1d16')
    if (unit.shield > 0) drawBar(engine, slot.shield, Math.min(1, unit.shield / unit.maxHp), 'shield', 'battle-shield', '#3a5a8a')
    // 没有独立名字槽：写在卡面最上方，避免落在框下被下一排卡框挡住，也不要压到血条。
    engine.text(unit.name, slot.x + slot.w / 2, slot.y + 20, {
      size: 16,
      align: 'center',
      baseline: 'alphabetic',
      color: COLORS.GOLD,
      stroke: COLORS.GOLD_STROKE,
      strokeWidth: 1,
    })
    drawUnitStatusBadges(engine, slot, unit, view.units)
    const floats = floatFor(view.floats, unit.uid)
    const opacity = Math.max(0, Math.min(1, (0.94 - floatProgress) / 0.12))
    if (floats.length && opacity > 0) {
      const ctx = engine.ctx
      ctx.save()
      ctx.globalAlpha = opacity
      floats.forEach((item, index) => {
        const tagged = taggedFloat(item)
        const y = slot.y + 8 + index * TAGGED_FLOAT.lineStepPx + (6 - 30 * floatProgress)
        engine.text(tagged.text, slot.x + slot.w / 2, y, {
          size: tagged.kind === 'text' ? 18 : TAGGED_FLOAT.fontSize,
          align: 'center',
          color: tagged.color ?? COLORS.GOLD,
          stroke: 'rgba(20, 12, 8, 0.85)',
          strokeWidth: 2,
          maxWidth: slot.w + 24,
        })
      })
      ctx.restore()
    }
  }

  drawBattleVfx(engine, view, clock)

  if (s.logOpen) {
    engine.drawAsset('battle-log', LOG_EXPANDED.dest)
    engine.text('战斗记录', LOG_TITLE_TYPE.startX, LOG_TITLE_TYPE.baseline, {
      size: LOG_TITLE_TYPE.size,
      color: LOG_TITLE_TYPE.color,
      stroke: LOG_TITLE_TYPE.strokeFill,
    })
    engine.text('收起', LOG_COLLAPSE_TYPE.endX, LOG_COLLAPSE_TYPE.baseline, {
      size: LOG_COLLAPSE_TYPE.size,
      tracking: LOG_COLLAPSE_TYPE.tracking,
      color: LOG_COLLAPSE_TYPE.color,
      stroke: LOG_COLLAPSE_TYPE.strokeFill,
      strokeWidth: LOG_COLLAPSE_TYPE.stroke,
      align: 'right',
      baseline: 'alphabetic',
    })
    engine.hit('collapse-log', LOG_COLLAPSE_TYPE.hit, () => { s.logOpen = false })
    const lines = view.log.slice(-7)
    lines.forEach((line, i) => {
      engine.text(line.text, LOG_LINE_TYPE.startX, LOG_LINE_TYPE.firstBaseline + i * LOG_LINE_TYPE.lineHeight, {
        size: LOG_LINE_TYPE.size,
        color: LOG_LINE_TYPE.color,
        maxWidth: 500,
      })
    })
  }

  const cue = !s.logOpen ? actionCue(clock) : null
  if (cue && !s.logOpen) {
    const layout = layoutActionCue(cue.text, cue.ultimate)
    if (layout && layout.shown) {
      for (const glyph of layout.glyphs) {
        engine.text(glyph.ch, CUE_STYLE.start + glyph.x, CUE_STYLE.baseline, {
          size: layout.size,
          color: CUE_STYLE.fill,
          stroke: CUE_STYLE.strokeFill,
          strokeWidth: layout.stroke,
          align: 'left',
        })
      }
    }
  } else if (s.tip) {
    const tipWidth = Math.max(80, RECORD_TYPE.startX - 16 - TIP_TYPE.startX)
    const layout = layoutBattleTip(engine, s.tip, tipWidth)
    if (layout.shown) {
      engine.text(layout.shown, TIP_TYPE.startX, TIP_TYPE.baseline, {
        size: layout.size,
        tracking: layout.tracking,
        color: TIP_TYPE.color,
        stroke: TIP_TYPE.strokeFill,
        strokeWidth: TIP_TYPE.stroke,
        align: 'left',
        baseline: 'alphabetic',
      })
    }
  }

  for (const slot of SPEED_SLOTS) {
    const plaque = shiftRect(plaqueBox(slot.center, SPEED_PLAQUE), battleSpeed)
    const selected = slot.value !== 'skip' && slot.value === s.speed
    engine.drawAsset(selected ? 'battle-speed-on' : 'battle-speed-off', plaque)
    const item = SPEED_TYPE.items.find((entry) => entry.id === slot.id)!
    engine.text(item.text, item.startX + battleSpeed.dx, SPEED_TYPE.baseline + battleSpeed.dy, {
      size: SPEED_TYPE.size,
      color: SPEED_TYPE.color,
      stroke: SPEED_TYPE.strokeFill,
      strokeWidth: SPEED_TYPE.stroke,
    })
    engine.hit(`speed-${slot.id}`, plaque, () => {
      if (slot.value === 'skip') {
        closePanel(s.ui)
        s.paused = false
        s.state = runToEnd(s.state)
        s.presenter.cancelTo(s.state)
        if (s.state.log.length) s.tip = s.state.log[s.state.log.length - 1]!.text
        if (s.state.result) finish(game)
        return
      }
      s.speed = slot.value
      s.presenter.setSpeed(s.speed, nowMs())
    })
  }

  const pauseLabel = s.paused || s.ui.panel !== 'none' ? '继续' : '暂停'
  FOOTER_SLOTS.forEach((slot, i) => {
    const plaque = shiftRect(plaqueBox(slot.center, FOOTER_PLAQUE), battleBot)
    const blocked = (slot.id === 'swap' && s.state.manualLeft <= 0) || (slot.id === 'tactics' && s.state.tacticLeft <= 0)
    engine.drawAsset('battle-footer-off', plaque)
    if (blocked) {
      const ctx = engine.ctx
      ctx.save()
      ctx.globalAlpha = 0.45
      engine.fill(plaque, '#1a140e')
      ctx.restore()
    }
    const labels = [pauseLabel, '换人', '改战术', '离开'] as const
    const item = FOOTER_TYPE.items[i]!
    engine.text(labels[i]!, item.startX + battleBot.dx, FOOTER_TYPE.baseline + battleBot.dy, {
      size: FOOTER_TYPE.size,
      color: FOOTER_TYPE.color,
      stroke: FOOTER_TYPE.strokeFill,
      strokeWidth: FOOTER_TYPE.stroke,
    })
    engine.hit(`footer-${slot.id}`, plaque, () => {
      if (slot.id === 'pause') {
        if (s.ui.panel !== 'none') {
          closePanel(s.ui)
          s.paused = false
          return
        }
        s.paused = !s.paused
        return
      }
      if (slot.id === 'swap') {
        if (s.state.phase === 'ended') return
        if (s.state.manualLeft <= 0) { game.notify('本场换人次数已用尽', 'deny'); return }
        openSwapPanel(s.ui)
        s.paused = true
        return
      }
      if (slot.id === 'tactics') {
        if (s.state.phase === 'ended') return
        if (s.state.tacticLeft <= 0) { game.notify('本场只能调整一次战术', 'deny'); return }
        openTacticPanel(s.ui, s.state)
        s.paused = true
        return
      }
      s.leaveAsk = true
    })
  })

  // 底图窗盖烘后再写可见「战报」/「收起」，避免入口消失；热区加大，不被底部提示盖住。
  // 战报入口同样烘在底图上；coverFromPage 按目标位置取样，挪开会露出原字。
  coverFromPage(engine, RECORD_TYPE.cover)
  engine.text(s.logOpen ? '收起' : '战报', RECORD_TYPE.startX, RECORD_TYPE.baseline, {
    size: RECORD_TYPE.size,
    tracking: RECORD_TYPE.tracking,
    color: RECORD_TYPE.color,
    stroke: RECORD_TYPE.strokeFill,
    strokeWidth: RECORD_TYPE.stroke,
    align: 'left',
    baseline: 'alphabetic',
  })
  engine.hit('toggle-log', RECORD_HIT, () => { s.logOpen = !s.logOpen })

  if (s.leaveAsk) {
    engine.fill({ x: 0, y: 0, w: 720, h: 1280 }, 'rgba(0,0,0,0.62)')
    engine.roundFill(box(80, 420, 560, 360), 'rgba(42,30,18,0.96)', 16)
    engine.text('离开战斗', 360, 500, { size: 32, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
    engine.wrapText(s.mode === 'arena' ? '离开后本场不计奖赏。若是论剑，令牌已经用掉。' : '现在离开将视为败北，且不会获得本场奖励。', 120, 560, 480, 34, { size: 22, color: COLORS.GOLD })
    const stay = box(120, 680, 200, 70)
    const leave = box(400, 680, 200, 70)
    engine.roundFill(stay, '#3a2a18', 10)
    engine.roundFill(leave, '#6b2a1a', 10)
    engine.text('继续观战', stay.x + 100, stay.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
    engine.text('确定离开', leave.x + 100, leave.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
    engine.hit('stay', stay, () => { s.leaveAsk = false })
    engine.hit('leave', leave, () => {
      s.state = { ...s.state, result: 'lose', reason: '中途离开', phase: 'ended' }
      finish(game)
    })
  }

  if (s.ui.panel === 'sub') {
    drawSwapPanel(engine, s.state, s.ui, (next, message, deny) => {
      if (message) game.notify(message, deny ? 'deny' : undefined)
      if (next !== s.state) {
        s.state = next
        s.presenter.observeExternal(next)
        if (next.log.length) s.tip = next.log[next.log.length - 1]!.text
        closePanel(s.ui)
        s.paused = false
      }
    }, () => { closePanel(s.ui); s.paused = false })
  }
  if (s.ui.panel === 'tactic') {
    drawTacticPanel(engine, s.state, s.ui, (next, message, deny) => {
      if (message) game.notify(message, deny ? 'deny' : undefined)
      if (next !== s.state) {
        s.state = next
        s.presenter.observeExternal(next)
        if (next.log.length) s.tip = next.log[next.log.length - 1]!.text
        closePanel(s.ui)
        s.paused = false
      }
    }, () => { closePanel(s.ui); s.paused = false })
  }
}

function drawBar(engine: Engine, dest: { x: number; y: number; w: number; h: number }, ratio: number, kind: 'hp' | 'shield', key: string, fallback: string) {
  const frac = Math.max(0, Math.min(1, ratio))
  if (frac <= 0) return
  const img = imageOf(key)
  const meta = asset(key)
  const nativeW = img?.width ?? meta?.nativeW ?? 0
  const nativeH = img?.height ?? meta?.nativeH ?? 0
  const source = barFillSource(kind, nativeW, nativeH, frac)
  if (img && source) {
    const box = barFillDest(dest, source, kind, nativeW)
    engine.ctx.drawImage(img as unknown as CanvasImageSource, source.sx, source.sy, source.sw, source.sh, box.x, box.y, box.w, box.h)
  } else {
    engine.fill({ ...dest, w: dest.w * frac }, fallback)
  }
}

function coverBaked(engine: Engine, key: string, dest: Rect) {
  engine.drawAsset(key, dest)
}

function coverFromPage(engine: Engine, dest: Rect) {
  const meta = asset('battle-page')
  const img = imageOf('battle-page')
  if (!meta || !img) return
  const srcW = meta.nativeW || img.width
  const srcH = meta.nativeH || img.height
  engine.drawAssetSlice('battle-page', dest, {
    x: dest.x * srcW / 720,
    y: dest.y * srcH / 1280,
    w: dest.w * srcW / 720,
    h: dest.h * srcH / 1280,
  })
}

/** typography-tip：字距降到 0，再缩到 28，仍放不下则在完整「技能名」后省略，不在引号内截断。 */
export function layoutBattleTip(engine: Engine, value: string, maxWidth: number) {
  let size = TIP_TYPE.size
  let tracking = TIP_TYPE.tracking
  const widthOf = (text: string, s = size, tr = tracking) => engine.measureLineWidth(text, s, tr)
  const fits = (text: string, s = size, tr = tracking) => widthOf(text, s, tr) <= maxWidth
  while (tracking > 0 && !fits(value)) tracking -= 1
  while (size > 28 && !fits(value)) size -= 1
  if (fits(value)) return { shown: value, size, tracking, truncated: false }

  const preferred = ellipsisAfterCompleteSkill(value)
  size = TIP_TYPE.size
  tracking = TIP_TYPE.tracking
  while (tracking > 0 && !fits(preferred)) tracking -= 1
  while (size > 28 && !fits(preferred)) size -= 1
  if (fits(preferred)) return { shown: preferred, size, tracking, truncated: true }

  while (size > 16 && !fits(preferred)) size -= 1
  if (fits(preferred)) return { shown: preferred, size, tracking, truncated: true }
  return { shown: genericTipEllipsis(engine, value, maxWidth, size, tracking), size, tracking, truncated: true }
}

function firstQuotedSkillEnd(value: string) {
  const chars = Array.from(value)
  const open = chars.indexOf('「')
  if (open < 0) return -1
  const close = chars.indexOf('」', open + 1)
  if (close < 0) return -1
  return close + 1
}

function ellipsisAfterCompleteSkill(value: string) {
  const end = firstQuotedSkillEnd(value)
  if (end > 0) return Array.from(value).slice(0, end).join('') + '…'
  return value
}

function snapUnclosedQuote(chars: string[]) {
  const open = chars.lastIndexOf('「')
  if (open >= 0 && !chars.slice(open).includes('」')) return chars.slice(0, open)
  return chars
}

function genericTipEllipsis(engine: Engine, value: string, maxWidth: number, size: number, tracking: number) {
  const fits = (text: string) => engine.measureLineWidth(text, size, tracking) <= maxWidth
  const chars = Array.from(value)
  while (chars.length) {
    const cut = snapUnclosedQuote(chars)
    const shown = cut.join('') + '…'
    if (!cut.length) break
    if (fits(shown)) return shown
    if (cut.length < chars.length) {
      chars.length = cut.length
      continue
    }
    chars.pop()
  }
  return '…'
}

function textInSlot(engine: Engine, value: string, slot: Rect, opts: Parameters<Engine['text']>[3] & { align?: CanvasTextAlign } = {}) {
  const align = opts.align ?? 'left'
  const x = align === 'right' ? slot.x + slot.w : align === 'center' ? slot.x + slot.w / 2 : slot.x
  const y = slot.y + slot.h / 2
  const packed = { color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, strokeWidth: 1, fontFamily: KAITI_FAMILY, ...opts, align, baseline: 'middle' as const }
  delete packed.maxWidth
  if (value.includes('·')) drawTightMiddotText(engine, value, x, y, packed)
  else engine.text(value, x, y, packed)
}

function qualityOnly(value: string) {
  const raw = value.replace(/\s*[×xX]\s*\d+.*$/, '').trim()
  return raw
}

const SETTLE_RANK: Record<string, string> = {
  凡: 'settle-rank-fan',
  灵: 'settle-rank-ling',
  宝: 'settle-rank-bao',
  珍: 'settle-rank-zhen',
}

function drawSettleQuality(engine: Engine, quality: string, slot: Rect) {
  void ensureExtraPack()
  const key = SETTLE_RANK[quality]
  // 锁定显示格 70×30，居中落在名字下方的品质槽里，不要拉成深色胶囊。
  const w = 70
  const h = 30
  const dest = box(slot.x + (slot.w - w) / 2, slot.y + (slot.h - h) / 2, w, h)
  const img = key ? imageOf(key) : null
  if (key && img) {
    const scale = Math.min(dest.w / img.width, dest.h / img.height)
    const dw = img.width * scale
    const dh = img.height * scale
    engine.ctx.drawImage(
      img as unknown as CanvasImageSource,
      dest.x + (dest.w - dw) / 2,
      dest.y + (dest.h - dh) / 2,
      dw,
      dh,
    )
    return
  }
  engine.roundFill(dest, '#4a3218', 4)
  engine.stroke(dest, '#c9a36a', 1)
  textInSlot(engine, quality, dest, { size: 18, align: 'center' })
}

function drawSettle(engine: Engine, game: GameStore, s: BattleSession) {

  if (s.mode === 'arena') {
    const def = currentArenaDef(game.save, s.id)
    const win = s.state.result === 'win'
    drawArenaSettle(engine, game, {
      win,
      school: def.school,
      master: def.master,
      reward: win ? s.prize.reward : null,
      onClose: () => {
        game.dismissDuelAfterSettle()
        leaveSettle(game, 'arena')
      },
      onRematch: win ? undefined : () => {
        if (game.rematchDuel()) clearBattleSession()
      },
    })
    return
  }
  engine.drawAsset('trial-settle')
  void ensureExtraPack()
  const back = engine.insetHud(box(SETTLE_BACK.x, SETTLE_BACK.y, SETTLE_BACK.w, SETTLE_BACK.h))
  if (asset('btn-back-settle')) engine.drawAsset('btn-back-settle', back)
  else engine.drawAsset('btn-back', back)
  engine.hit('settle-back', back, () => leaveSettle(game))
  const win = s.state.result === 'win'
  if (!win) drawTrialDefeatHint(engine)
  const name = s.mode === 'stage' ? stageOf(s.id).name : arenaOf(s.id).school
  const reward = win ? s.prize.reward : null
  const copy = settleCardCopy(reward, s.prize.drops)
  const slots = SETTLE_SLOTS
  textInSlot(engine, `${win ? '胜利' : '败北'} · ${name}`, slots.subtitle, { size: 28, align: 'center' })
  textInSlot(engine, copy.xiweiLabel, slots.xiweiLabel, { size: 26 })
  textInSlot(engine, copy.xiweiValue, slots.xiweiValue, { size: 26, align: 'right' })
  textInSlot(engine, copy.lingshiLabel, slots.lingshiLabel, { size: 26 })
  textInSlot(engine, copy.lingshiValue, slots.lingshiValue, { size: 26, align: 'right' })
  copy.drops.forEach((item, i) => {
    const slot = slots.drops[i]
    if (!slot) return
    if (item.defId) drawItemIcon(engine, item.defId, slot.icon)
    const nameCx = slot.name.x + slot.name.w / 2
    const nameBox = box(nameCx - SETTLE_NAMEPLATE.w / 2, SETTLE_NAMEPLATE.y, SETTLE_NAMEPLATE.w, SETTLE_NAMEPLATE.h)
    if (asset('settle-nameplate-empty')) engine.drawAsset('settle-nameplate-empty', nameBox)
    textInSlot(engine, item.name, nameBox, { size: 26, align: 'center', color: '#1A1410', stroke: '#1A1410', strokeWidth: 0.6 })
    if (item.quality) {
      const fanBox = box(nameCx - SETTLE_FAN.w / 2, SETTLE_FAN.y, SETTLE_FAN.w, SETTLE_FAN.h)
      drawSettleQuality(engine, qualityOnly(item.quality), fanBox)
    }
    // 结算 type-spec 只有名字下方居中的品质木签，没有在木签旁排 ×1。
  })
  engine.hit('settle-ok', engine.insetHud(box(slots.confirm.x, slots.confirm.y, slots.confirm.w, slots.confirm.h)), () => leaveSettle(game))
}

function leaveSettle(game: GameStore, mode: 'stage' | 'arena' = 'stage') {
  clearBattleSession()
  playMusic('bgm_home')
  if (mode === 'arena') openDuelLobby()
  game.tab('arena')
  game.maybeOpenGate()
}
