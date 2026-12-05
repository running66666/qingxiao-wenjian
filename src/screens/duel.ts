import { asset, imageOf } from '../assets'
import { click } from '../audio'
import { COLORS } from '../chrome'
import { box, Engine, KAITI_FAMILY, shiftRect } from '../engine'
import { drawGoldSign, drawSettleConfirmPatch } from '../gold-type'
import { ensureExtraPack } from '../subpack'
import type { GameStore } from '../store'
import { chapter2Cleared, formationProblem, refreshDaily } from '../vendor/logic/save'
import { rewardText } from '../vendor/logic/text'
import type { Reward, SaveData } from '../vendor/types'
import {
  CHALLENGE_BUTTON_TEXT,
  HALL_RULE_TEXT,
  REVEAL_BACK_TEXT,
  REMATCH_BUTTON_TEXT,
  SEEK_BUTTON_TEXT,
  SEEK_WAIT_TEXT,
  canSeekNew,
  hasPendingReveal,
} from '../vendor/logic/duel-sim'

const BACK = { x: 41, y: 59, w: 115, h: 58 }
const RULES = { x: 24, y: 194, w: 672, h: 134 }
const INK = '#1A1410'
const WINS_INK = '#5A3A22'
const GOLD_STROKE = '#120C08'
const GOLD_GRAD: [string, string] = ['#E8C56A', '#A56C22']
const GOLD_SHADOW = { x: 0.8, y: 1.2, color: '#0A0704', alpha: 0.55 }

export function dailyTokenCap() {
  return 10
}

export function duelChallengeError(save: SaveData, id: string, now = Date.now()): string | null {
  if (save.guideStep !== 'done') return '请先完成开局引导'
  if (!chapter2Cleared(save)) return '通关第二章即可挑战'
  const current = refreshDaily(save, now)
  if (current.tokens <= 0) return '今日论剑令已用尽，明日再来。'
  const problem = formationProblem(current, 'arena', id)
  if (problem) return problem
  return null
}

export function arenaSettleCopy(win: boolean, school: string, master: string, reward: Reward | null) {
  return {
    title: win ? '论剑胜利' : '论剑败北',
    subtitle: `${school} · ${master}`,
    rewardLine: win && reward ? rewardText(reward) : '此战没有奖赏。',
    tokenLine: '已用去一枚论剑令。',
  }
}

function goldType(extra: Record<string, unknown> = {}) {
  return {
    fontFamily: KAITI_FAMILY,
    color: GOLD_GRAD[0],
    gradient: GOLD_GRAD,
    stroke: GOLD_STROKE,
    strokeWidth: 1.4,
    shadow: GOLD_SHADOW,
    ...extra,
  }
}

function measure(engine: Engine, text: string, size: number, tracking = 0) {
  return engine.measureLineWidth(text, size, tracking, false, KAITI_FAMILY)
}

function wrapPreferComma(engine: Engine, text: string, size: number, maxWidth: number, maxLines = 2): string[] {
  if (measure(engine, text, size) <= maxWidth || maxLines <= 1) return [text]
  const parts = text.split('，')
  if (parts.length > 1) {
    for (let i = 1; i < parts.length; i++) {
      const head = parts.slice(0, i).join('，') + '，'
      const tail = parts.slice(i).join('，')
      if (measure(engine, head, size) <= maxWidth && (measure(engine, tail, size) <= maxWidth || i === parts.length - 1)) {
        if (maxLines === 2) return [head, tail]
      }
    }
  }
  const chars = Array.from(text)
  let line = ''
  const lines: string[] = []
  for (const ch of chars) {
    const trial = line + ch
    if (line && measure(engine, trial, size) > maxWidth && lines.length < maxLines - 1) {
      lines.push(line)
      line = ch
    } else line = trial
  }
  if (line) lines.push(line)
  return lines.slice(0, maxLines)
}

function wrapReward(engine: Engine, text: string, size: number, lineWidths: number[]): string[] {
  const groups = text.split(' · ')
  const lines: string[] = []
  let current = ''
  const widthAt = () => lineWidths[Math.min(lines.length, lineWidths.length - 1)] ?? lineWidths[0]!
  for (const group of groups) {
    const trial = current ? `${current} · ${group}` : group
    if (current && measure(engine, trial, size) > widthAt()) {
      lines.push(current)
      current = group
    } else current = trial
  }
  if (current) lines.push(current)
  return lines
}


const WELL = box(16, 340, 688, 892)
const WELL_IN = box(34, 358, 652, 830)
const SEEK_BTN = box(64, 1092, 592, 100)
const PIC = box(42, 366, 636, 400)
const PIC_INNER = box(57, 380, 606, 381)
const NAME_PLAQUE = box(180, 730, 360, 58)
const REVEAL_PAPER = box(42, 798, 636, 312)
const REVEAL_FLOOR = box(34, 764, 652, 424)
const CHALLENGE_BTN = box(120, 1118, 280, 70)
const REVEAL_BACK_BTN = box(424, 1122, 200, 62)
const SEAL = box(525, 703, 96, 96)
const PAPER_LEFT = 78
const PAPER_RIGHT = 642
const Y_MASTER = 846
const Y_SCORE = 896
const Y_HEAD = 934
const REWARD_ROW0 = 978
const REWARD_PITCH = 46

const SETTLE_PAPER = box(108, 410, 504, 602)
const SETTLE_TITLE = box(70, 214, 580, 134)
const SETTLE_CONFIRM = box(230, 1048, 260, 96)
const SETTLE_AGAIN = box(120, 1056, 220, 66)
const SETTLE_LOSE_RETURN = box(380, 1056, 220, 66)
const SETTLE_LOSE_FILL = box(195, 1038, 331, 112)
const SETTLE_BACK = box(41, 59, 115, 58)

function drawIf(engine: Engine, key: string, dest?: { x: number; y: number; w: number; h: number }) {
  if (!asset(key) || !imageOf(key)) return false
  if (dest) engine.drawAsset(key, dest)
  else engine.drawAsset(key)
  return true
}

function inkLine(
  engine: Engine,
  text: string,
  x: number,
  baseline: number,
  size: number,
  align: 'left' | 'center' | 'right',
  color: string,
  strokeWidth: number,
) {
  engine.text(text, x, baseline, {
    size,
    align,
    baseline: 'alphabetic',
    fontFamily: KAITI_FAMILY,
    color,
    stroke: color,
    strokeWidth,
  })
}

function headingRules(engine: Engine, cx: number, y: number, textW: number) {
  const gap = 16
  const ruleW = 48
  const ruleH = 2
  const color = 'rgba(90,58,34,0.63)'
  engine.fill(box(Math.round(cx - textW / 2 - gap - ruleW), y, ruleW, ruleH), color)
  engine.fill(box(Math.round(cx + textW / 2 + gap), y, ruleW, ruleH), color)
}

function thinDivider(engine: Engine, x0: number, x1: number, y: number) {
  engine.fill(box(x0, y, Math.max(1, x1 - x0), 1), 'rgba(90,58,34,0.27)')
}

function fitIcon(engine: Engine, key: string, colX: number, colW: number, boxW: number, boxH: number, baseline: number, anchor = 0.62) {
  const img = imageOf(key)
  if (!asset(key) || !img) return
  const scale = Math.min(boxW / Math.max(1, img.width), boxH / Math.max(1, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const x = colX + Math.floor((colW - w) / 2)
  const y = Math.round(baseline - h * anchor)
  engine.drawAsset(key, box(x, y, w, h))
}

function containImage(engine: Engine, key: string, dest: { x: number; y: number; w: number; h: number }) {
  const img = imageOf(key)
  if (!asset(key) || !img) return false
  const scale = Math.min(dest.w / Math.max(1, img.width), dest.h / Math.max(1, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  engine.drawAsset(key, box(dest.x + Math.floor((dest.w - w) / 2), dest.y + Math.floor((dest.h - h) / 2), w, h))
  return true
}

function drawSeekShell(engine: Engine, sign: 'seek' | 'wait', seekBtn = engine.insetHud(SEEK_BTN)) {
  drawIf(engine, 'duel-seek-scene', WELL_IN)
  drawIf(engine, 'duel-well-frame', WELL)
  drawIf(engine, 'duel-btn-seek', seekBtn)
  const cx = seekBtn.x + seekBtn.w / 2
  const base = seekBtn.y + seekBtn.h * 0.62
  if (!drawGoldSign(engine, sign, cx, base)) {
    const size = sign === 'seek' ? 32 : 28
    const tracking = sign === 'seek' ? 10 : 2
    const label = sign === 'seek' ? SEEK_BUTTON_TEXT : SEEK_WAIT_TEXT
    engine.text(label, cx, base, goldType({
      size,
      tracking,
      align: 'center',
      baseline: 'alphabetic',
      strokeWidth: size >= 32 ? 1.4 : 1.2,
    }))
  }
  return seekBtn
}

function drawRevealPicture(engine: Engine, emblem: string) {
  const luoxiaKey = emblem === 'luoxia' && imageOf('duel-reveal-luoxia')
  if (luoxiaKey) engine.drawAsset('duel-reveal-luoxia', PIC)
  else {
    const windowKey = `hall-window-${emblem}`
    if (!containImage(engine, windowKey, PIC_INNER)) engine.fill(PIC, '#2a2014')
  }
  drawIf(engine, 'duel-picture-frame', PIC)
}

function rewardRows(reward: Reward) {
  return [
    { key: 'duel-icon-lingshi', name: '灵石', value: String(reward.stones ?? 0), boxW: 64, boxH: 50 },
    { key: 'duel-icon-scroll', name: '功法残卷', value: String(reward.scrolls ?? 0), boxW: 68, boxH: 46 },
    { key: 'duel-icon-points', name: '论剑积分', value: String(reward.points ?? 0), boxW: 48, boxH: 54 },
  ]
}

export function drawDuel(engine: Engine, game: GameStore, onBack: () => void) {
  void ensureExtraPack()
  engine.clearScroll()
  const current = refreshDaily(game.save, game.now)
  if (current !== game.save) game.save = current
  if (imageOf('hall-bg')) engine.drawAsset('hall-bg')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')

  if (imageOf('hall-rules-paper')) engine.drawAsset('hall-rules-paper', RULES)
  else engine.roundFill(RULES, 'rgba(236,220,188,0.95)', 8)

  engine.text('论剑', 360, 114, goldType({
    size: 78,
    tracking: 30.5,
    align: 'center',
    baseline: 'alphabetic',
    strokeWidth: 2,
  }))
  engine.text(`论剑令 ${current.tokens} / ${dailyTokenCap()}`, 214, 164, goldType({
    size: 20,
    tracking: 0,
    align: 'left',
    baseline: 'alphabetic',
    strokeWidth: 1,
  }))
  engine.text(`论剑积分 ${game.save.points}`, 506, 164, goldType({
    size: 20,
    tracking: 0,
    align: 'right',
    baseline: 'alphabetic',
    strokeWidth: 1,
  }))
  const ruleLines = wrapPreferComma(engine, HALL_RULE_TEXT, 18, 620, 2)
  const ruleBlock = [
    ...ruleLines.map((text, i) => ({ text, size: 18, cy: 236 + i * 24, stroke: 0.5 })),
    { text: '上场需布满六人，替补需布满三人。', size: 18, cy: 236 + ruleLines.length * 24 + 8, stroke: 0.5 },
    { text: '通关第二章即可挑战。', size: 18, cy: 236 + ruleLines.length * 24 + 30, stroke: 0.5 },
  ]
  for (const line of ruleBlock) {
    engine.text(line.text, 360, line.cy, {
      size: line.size,
      align: 'center',
      baseline: 'middle',
      fontFamily: KAITI_FAMILY,
      color: INK,
      stroke: INK,
      strokeWidth: line.stroke,
    })
  }

  if (game.duelHallView === 'seeking' && Date.now() >= game.duelSeekUntil) {
    game.duelHallView = 'revealed'
  }
  const seeking = game.duelHallView === 'seeking' && Date.now() < game.duelSeekUntil
  const reveal = current.duelSim?.reveal
  const showing = game.duelHallView === 'revealed' && Boolean(reveal)

  if (seeking) {
    drawSeekShell(engine, 'wait')
  } else if (showing && reveal) {
    drawRevealPicture(engine, reveal.emblem)
    drawIf(engine, 'duel-well-frame', WELL)
    drawIf(engine, 'duel-reveal-floor', REVEAL_FLOOR)
    drawIf(engine, 'duel-plaque-sect', NAME_PLAQUE)
    engine.text(reveal.school, NAME_PLAQUE.x + NAME_PLAQUE.w / 2, NAME_PLAQUE.y + NAME_PLAQUE.h * 0.66, goldType({
      size: 28,
      tracking: 6,
      align: 'center',
      baseline: 'alphabetic',
      strokeWidth: 1.4,
    }))
    drawIf(engine, 'duel-reveal-paper', REVEAL_PAPER)
    const revealDock = engine.hudGroupDelta([CHALLENGE_BTN, REVEAL_BACK_BTN])
    const challengeBtn = shiftRect(CHALLENGE_BTN, revealDock)
    const revealBackBtn = shiftRect(REVEAL_BACK_BTN, revealDock)
    drawIf(engine, 'duel-btn-challenge', challengeBtn)
    drawIf(engine, 'duel-btn-return', revealBackBtn)
    drawIf(engine, 'duel-seal-sim', SEAL)
    inkLine(engine, '掌门', PAPER_LEFT, Y_MASTER, 24, 'left', WINS_INK, 0.5)
    inkLine(engine, reveal.master, PAPER_RIGHT, Y_MASTER, 28, 'right', INK, 0.55)
    inkLine(engine, '论剑积分', PAPER_LEFT, Y_SCORE, 24, 'left', WINS_INK, 0.5)
    inkLine(engine, String(reveal.displayScore), PAPER_RIGHT, Y_SCORE, 28, 'right', INK, 0.55)
    const head = '本场胜利可获'
    inkLine(engine, head, 360, Y_HEAD, 20, 'center', WINS_INK, 0.4)
    headingRules(engine, 360, Y_HEAD - 6, measure(engine, head, 20))
    rewardRows(reveal.reward).forEach((row, i) => {
      const baseline = REWARD_ROW0 + i * REWARD_PITCH
      fitIcon(engine, row.key, PAPER_LEFT, 72, row.boxW, row.boxH, baseline, 0.62)
      inkLine(engine, row.name, PAPER_LEFT + 80, baseline, 24, 'left', INK, 0.55)
      inkLine(engine, row.value, PAPER_RIGHT, baseline, 26, 'right', INK, 0.55)
      if (i < 2) thinDivider(engine, PAPER_LEFT, PAPER_RIGHT, Math.round(baseline + REWARD_PITCH * 0.42))
    })
    const fightCx = challengeBtn.x + challengeBtn.w / 2
    const retCx = revealBackBtn.x + revealBackBtn.w / 2
    if (!drawGoldSign(engine, 'challenge', fightCx, challengeBtn.y + 46)) {
      engine.text(CHALLENGE_BUTTON_TEXT, fightCx, challengeBtn.y + 46, goldType({
        size: 28,
        tracking: 10,
        align: 'center',
        baseline: 'alphabetic',
        strokeWidth: 1.25,
      }))
    }
    if (!drawGoldSign(engine, 'reveal-back', retCx, revealBackBtn.y + 40)) {
      engine.text(REVEAL_BACK_TEXT, retCx, revealBackBtn.y + 40, goldType({
        size: 22,
        tracking: 8,
        align: 'center',
        baseline: 'alphabetic',
        strokeWidth: 0.9,
      }))
    }
    engine.hit('duel-challenge', challengeBtn, () => {
      const reason = duelChallengeError(game.save, 'sim')
      if (reason) { game.notify(reason, 'deny'); return }
      game.confirmDuelChallenge()
    })
    engine.hit('duel-reveal-back', revealBackBtn, () => { click(); game.cancelDuelReveal() })
  } else {
    const seekBtn = drawSeekShell(engine, 'seek')
    engine.hit('duel-seek', seekBtn, () => {
      const reason = duelChallengeError(game.save, 'sim')
      if (reason) { game.notify(reason, 'deny'); return }
      if (!canSeekNew(current.duelSim) && !hasPendingReveal(current.duelSim)) {
        game.notify('今日寻访次数已满，明日再来。', 'deny')
        return
      }
      game.beginDuelSeek()
    })
  }

  const duelBack = engine.insetHud(BACK)
  if (imageOf('hall-btn-back')) engine.drawAsset('hall-btn-back', duelBack)
  else engine.roundFill(duelBack, '#3a2a18', 8)
  engine.hit('duel-back', duelBack, () => { click(); onBack() })
}

export function drawArenaSettle(engine: Engine, game: GameStore, opts: {
  win: boolean
  school: string
  master: string
  reward: Reward | null
  onClose: () => void
  onRematch?: () => void
}) {
  engine.clearScroll()
  if (imageOf('duel-settle-bg')) engine.drawAsset('duel-settle-bg')
  else if (imageOf('trial-settle')) engine.drawAsset('trial-settle')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')
  drawIf(engine, 'duel-settle-paper', SETTLE_PAPER)
  drawIf(engine, 'duel-settle-title', SETTLE_TITLE)
  const copy = arenaSettleCopy(opts.win, opts.school, opts.master, opts.reward)
  const titleBase = SETTLE_TITLE.y + SETTLE_TITLE.h * 0.62
  const titleCx = SETTLE_TITLE.x + SETTLE_TITLE.w / 2
  const titleSign = opts.win ? 'win-title' : 'lose-title'
  if (!drawGoldSign(engine, titleSign, titleCx, titleBase)) {
    engine.text(copy.title, titleCx, titleBase, goldType({
      size: 52,
      tracking: 8,
      align: 'center',
      baseline: 'alphabetic',
      strokeWidth: 1.6,
    }))
  }
  inkLine(engine, copy.subtitle, 360, 456, 24, 'center', INK, 0.5)
  if (opts.win && opts.reward) {
    const head = '本场收获'
    inkLine(engine, head, 360, 510, 20, 'center', WINS_INK, 0.4)
    headingRules(engine, 360, 504, measure(engine, head, 20))
    const rows = [
      { key: 'duel-icon-lingshi', name: '灵石', value: String(opts.reward.stones ?? 0), boxW: 120, boxH: 96 },
      { key: 'duel-icon-scroll', name: '功法残卷', value: String(opts.reward.scrolls ?? 0), boxW: 124, boxH: 88 },
      { key: 'duel-icon-points', name: '论剑积分', value: String(opts.reward.points ?? 0), boxW: 92, boxH: 108 },
    ]
    rows.forEach((row, i) => {
      const baseline = 600 + i * 108
      fitIcon(engine, row.key, 148, 120, row.boxW, row.boxH, baseline, 0.58)
      inkLine(engine, row.name, 286, baseline, 26, 'left', INK, 0.55)
      inkLine(engine, row.value, 584, baseline, 28, 'right', INK, 0.55)
      if (i < 2) thinDivider(engine, 148, 584, Math.round(baseline + 108 * 0.42))
    })
  } else {
    inkLine(engine, '此战没有奖赏。', 360, 700, 28, 'center', INK, 0.55)
  }
  inkLine(engine, copy.tokenLine, 360, 968, 18, 'center', WINS_INK, 0.4)

  if (!opts.win && opts.onRematch) {
    const settleDock = engine.hudGroupDelta([SETTLE_LOSE_FILL, SETTLE_AGAIN, SETTLE_LOSE_RETURN])
    const loseFill = shiftRect(SETTLE_LOSE_FILL, settleDock)
    const againBtn = shiftRect(SETTLE_AGAIN, settleDock)
    const loseReturn = shiftRect(SETTLE_LOSE_RETURN, settleDock)
    drawIf(engine, 'duel-settle-lose-fill', loseFill)
    drawIf(engine, 'duel-btn-again', againBtn)
    drawIf(engine, 'duel-btn-again', loseReturn)
    const againCx = againBtn.x + againBtn.w / 2
    const loseRetCx = loseReturn.x + loseReturn.w / 2
    if (!drawGoldSign(engine, 'again', againCx, againBtn.y + 42)) {
      engine.text(REMATCH_BUTTON_TEXT, againCx, againBtn.y + 42, goldType({
        size: 26,
        tracking: 8,
        align: 'center',
        baseline: 'alphabetic',
        strokeWidth: 1.2,
      }))
    }
    if (!drawGoldSign(engine, 'lose-back', loseRetCx, loseReturn.y + 42)) {
      engine.text(REVEAL_BACK_TEXT, loseRetCx, loseReturn.y + 42, goldType({
        size: 24,
        tracking: 8,
        align: 'center',
        baseline: 'alphabetic',
        strokeWidth: 0.9,
      }))
    }
    engine.hit('arena-settle-rematch', againBtn, () => { click(); opts.onRematch && opts.onRematch() })
    engine.hit('arena-settle-ok', loseReturn, () => { click(); opts.onClose() })
  } else {
    const confirmBtn = engine.insetHud(SETTLE_CONFIRM)
    engine.ctx.save()
    engine.ctx.translate(confirmBtn.x - SETTLE_CONFIRM.x, confirmBtn.y - SETTLE_CONFIRM.y)
    drawSettleConfirmPatch(engine)
    engine.ctx.restore()
    engine.hit('arena-settle-ok', confirmBtn, () => { click(); opts.onClose() })
  }
  const settleBack = engine.insetHud(SETTLE_BACK)
  if (imageOf('hall-btn-back')) engine.drawAsset('hall-btn-back', settleBack)
  else if (imageOf('btn-back')) engine.drawAsset('btn-back', settleBack)
  engine.hit('arena-settle-back', settleBack, () => { click(); opts.onClose() })
}

