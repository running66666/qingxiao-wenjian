import { asset } from '../assets'
import { click, playSfx } from '../audio'
import { COLORS } from '../chrome'
import { box, Engine, shiftRect } from '../engine'
import type { GameStore } from '../store'
import { beginAltarReveal, drawAltarReveal, isRevealPlaying } from '../reveal'
import { ensureRevealPack, isRevealPackReady } from '../subpack'
import {
  ASK_SINGLE_COST,
  ASK_TEN_COST,
  INCENSE_BUY_COST,
  askUnlocked,
  canBuyIncense,
  canClaimIncense,
  essenceOf,
  poolHint,
} from '../vendor/logic/askling'

const SLOTS = {
  title: [208, 45, 304, 52] as const,
  back: [24, 40, 136, 60] as const,
  incense_label: [58, 176, 112, 30] as const,
  incense_count: [104, 220, 68, 38] as const,
  soul_ling_label: [222, 176, 112, 30] as const,
  soul_ling_count: [268, 220, 68, 38] as const,
  soul_bao_label: [386, 176, 112, 30] as const,
  soul_bao_count: [432, 220, 68, 38] as const,
  soul_zhen_label: [550, 176, 112, 30] as const,
  soul_zhen_count: [596, 220, 68, 38] as const,
  pool_info: [260, 878, 200, 60] as const,
  daily_incense: [52, 998, 280, 72] as const,
  replenish: [388, 998, 280, 72] as const,
  single: [52, 1144, 280, 80] as const,
  ten: [388, 1144, 280, 80] as const,
  daily_status: [60, 1080, 264, 26] as const,
  replenish_status: [396, 1080, 264, 26] as const,
  pool_description: [110, 940, 500, 28] as const,
  single_cost: [52, 1234, 280, 24] as const,
  ten_cost: [388, 1234, 280, 24] as const,
}

function r(rect: readonly [number, number, number, number]) {
  return box(rect[0], rect[1], rect[2], rect[3])
}

function center(rect: readonly [number, number, number, number]) {
  return { x: rect[0] + rect[2] / 2, y: rect[1] + rect[3] / 2 + 6 }
}

function shiftedSlot(engine: Engine, slot: readonly [number, number, number, number], d: { dx: number; dy: number }) {
  const dest = shiftRect(r(slot), d)
  return { box: dest, c: { x: dest.x + dest.w / 2, y: dest.y + dest.h / 2 + 6 } }
}

function fallbackAskResult(game: GameStore, results: { quality?: string }[], note?: string) {
  playSfx('sfx_askling_incense')
  const rank = ['珍', '宝', '灵'] as const
  for (const quality of rank) {
    if (results.some((row) => row.quality === quality)) {
      playSfx(quality === '珍' ? 'sfx_reveal_zhen' : quality === '宝' ? 'sfx_reveal_bao' : 'sfx_reveal_ling')
      break
    }
  }
  game.notify(note || '问灵完成')
}

function startAsk(game: GameStore, times: 1 | 10) {
  const result = game.performAsk(times)
  if (!result || result.error) return
  const play = () => {
    if (beginAltarReveal(result.results, result.note || '问灵完成', (note) => game.notify(note))) return
    fallbackAskResult(game, result.results, result.note)
  }
  if (isRevealPackReady()) play()
  else void ensureRevealPack().then((ok) => {
    if (ok && isRevealPackReady()) play()
    else fallbackAskResult(game, result.results, '问灵揭晓图未能载入，结果已收入。')
  })
}

export function drawAskling(engine: Engine, game: GameStore) {
  engine.clearScroll()
  void ensureRevealPack()
  if (asset('askling-altar')) engine.drawAsset('askling-altar')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')

  const save = game.save
  const open = askUnlocked(save)
  const claimGate = canClaimIncense(save)
  const buyGate = canBuyIncense(save)
  const askTop = engine.hudGroupDelta([r(SLOTS.title), r(SLOTS.back)])
  const titleBox = shiftRect(r(SLOTS.title), askTop)
  const t = { x: titleBox.x + titleBox.w / 2, y: titleBox.y + titleBox.h / 2 + 6 }
  engine.text('山门问灵', t.x, t.y, { size: 40, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })

  const back = shiftRect(r(SLOTS.back), askTop)
  engine.text('返回', back.x + back.w / 2, back.y + back.h / 2 + 6, { size: 26, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
  engine.hit('askling-back', back, () => { click(); game.back() })

  const gold = '#C6AD81'
  const ICONS = [
    { key: 'askling-icon-incense', box: [64, 222, 36, 36] as const },
    { key: 'askling-icon-soul-ling', box: [228, 222, 36, 36] as const },
    { key: 'askling-icon-soul-bao', box: [392, 222, 36, 36] as const },
    { key: 'askling-icon-soul-zhen', box: [556, 222, 36, 36] as const },
  ]
  for (const icon of ICONS) {
    if (asset(icon.key)) engine.drawAsset(icon.key, r(icon.box))
  }
  engine.text('问灵香', center(SLOTS.incense_label).x, center(SLOTS.incense_label).y, { size: 22, align: 'center', color: gold })
  engine.text(String(save.incense), center(SLOTS.incense_count).x, center(SLOTS.incense_count).y, { size: 26, align: 'center', color: gold })
  engine.text('灵魄·灵', center(SLOTS.soul_ling_label).x, center(SLOTS.soul_ling_label).y, { size: 22, align: 'center', color: gold })
  engine.text(String(essenceOf(save, '灵')), center(SLOTS.soul_ling_count).x, center(SLOTS.soul_ling_count).y, { size: 26, align: 'center', color: gold })
  engine.text('灵魄·宝', center(SLOTS.soul_bao_label).x, center(SLOTS.soul_bao_label).y, { size: 22, align: 'center', color: gold })
  engine.text(String(essenceOf(save, '宝')), center(SLOTS.soul_bao_count).x, center(SLOTS.soul_bao_count).y, { size: 26, align: 'center', color: gold })
  engine.text('灵魄·珍', center(SLOTS.soul_zhen_label).x, center(SLOTS.soul_zhen_label).y, { size: 22, align: 'center', color: gold })
  engine.text(String(essenceOf(save, '珍')), center(SLOTS.soul_zhen_count).x, center(SLOTS.soul_zhen_count).y, { size: 26, align: 'center', color: gold })

  const hint = poolHint(save) || (open ? '问灵池已开' : '通过「山门试剑」后开放问灵。')
  engine.text(hint, center(SLOTS.pool_description).x, center(SLOTS.pool_description).y, { size: 18, align: 'center', color: gold, maxWidth: 500 })
  engine.hit('askling-pool', r(SLOTS.pool_info), () => game.notify(hint))
  engine.text('问灵池', center(SLOTS.pool_info).x, center(SLOTS.pool_info).y, { size: 26, align: 'center', color: gold, stroke: COLORS.GOLD_STROKE })

  const askMid = engine.hudGroupDelta([r(SLOTS.daily_incense), r(SLOTS.replenish), r(SLOTS.daily_status), r(SLOTS.replenish_status)])
  const askLow = engine.hudGroupDelta([r(SLOTS.single), r(SLOTS.ten), r(SLOTS.single_cost), r(SLOTS.ten_cost)])
  const daily = shiftedSlot(engine, SLOTS.daily_incense, askMid)
  const dailyStatus = shiftedSlot(engine, SLOTS.daily_status, askMid)
  const buy = shiftedSlot(engine, SLOTS.replenish, askMid)
  const buyStatus = shiftedSlot(engine, SLOTS.replenish_status, askMid)
  const single = shiftedSlot(engine, SLOTS.single, askLow)
  const singleCost = shiftedSlot(engine, SLOTS.single_cost, askLow)
  const ten = shiftedSlot(engine, SLOTS.ten, askLow)
  const tenCost = shiftedSlot(engine, SLOTS.ten_cost, askLow)

  const dailyLabel = claimGate.ok ? '领取问灵香' : (claimGate.reason?.includes('领过') ? '今日已领问灵香' : '领取问灵香')
  engine.text(dailyLabel, daily.c.x, daily.c.y, { size: 26, align: 'center', color: gold, stroke: COLORS.GOLD_STROKE })
  engine.text(claimGate.ok ? '今日可领' : (claimGate.reason ?? ''), dailyStatus.c.x, dailyStatus.c.y, { size: 16, align: 'center', color: gold, maxWidth: 260 })
  engine.hit('askling-daily', daily.box, () => {
    if (!claimGate.ok) { game.notify(claimGate.reason || '今日已领', 'deny'); return }
    game.claimIncense()
  }, !claimGate.ok, 'askling-daily')

  engine.text(`买一炷（${INCENSE_BUY_COST}灵石）`, buy.c.x, buy.c.y, { size: 22, align: 'center', color: gold, stroke: COLORS.GOLD_STROKE, maxWidth: 260 })
  engine.text(buyGate.ok ? '可用灵石补香' : (buyGate.reason ?? ''), buyStatus.c.x, buyStatus.c.y, { size: 16, align: 'center', color: gold, maxWidth: 260 })
  engine.hit('askling-buy', buy.box, () => {
    if (!buyGate.ok) { game.notify(buyGate.reason || '无法购买', 'deny'); return }
    game.buyIncense()
  }, !buyGate.ok)

  engine.text('单次问灵', single.c.x, single.c.y, { size: 28, align: 'center', color: gold, stroke: COLORS.GOLD_STROKE })
  engine.text(`消耗问灵香 ${ASK_SINGLE_COST} 炷`, singleCost.c.x, singleCost.c.y, { size: 16, align: 'center', color: gold })
  engine.hit('askling-single', single.box, () => {
    if (!open) { game.notify('山门问灵尚未开放', 'deny'); return }
    if (save.incense < ASK_SINGLE_COST) { game.notify('问灵香不足。', 'deny'); return }
    startAsk(game, 1)
  }, !open || save.incense < ASK_SINGLE_COST)

  engine.text('十次问灵', ten.c.x, ten.c.y, { size: 28, align: 'center', color: gold, stroke: COLORS.GOLD_STROKE })
  engine.text(`消耗问灵香 ${ASK_TEN_COST} 炷`, tenCost.c.x, tenCost.c.y, { size: 16, align: 'center', color: gold })
  engine.hit('askling-ten', ten.box, () => {
    if (!open) { game.notify('山门问灵尚未开放', 'deny'); return }
    if (save.incense < ASK_TEN_COST) { game.notify(`十问需问灵香 ${ASK_TEN_COST} 炷，眼下只有 ${save.incense} 炷。`, 'deny'); return }
    startAsk(game, 10)
  }, !open || save.incense < ASK_TEN_COST)

  if (isRevealPlaying()) drawAltarReveal(engine)
}
