import { imageOf } from './assets'
import type { Engine } from './engine'

/**
 * Cached 描金活字, baked with the frozen duel r4 gold_type.py
 * TITLE_STYLE / SUB_STYLE (fatten, dark stroke, bevel highlight/shade, shadow).
 * Placement matches paste_gold in compose_r2 / compose_r4: dest at
 * (cx - adv/2 - left, baseline - base), offsetY=0.
 * Only used for the named duel labels; hall chrome stays on engine.text.
 */
export type GoldSignId =
  | 'seek'
  | 'wait'
  | 'challenge'
  | 'reveal-back'
  | 'win-title'
  | 'lose-title'
  | 'again'
  | 'lose-back'

export type GoldSign = {
  key: string
  left: number
  base: number
  adv: number
  w: number
  h: number
  size: number
  tracking: number
  fatten: number
  stroke_w: number
  bevel: number
  vocab: 'TITLE_STYLE' | 'SUB_STYLE'
}

export const GOLD_SIGNS: Record<GoldSignId, GoldSign> = {
  seek: {
    key: 'duel-type-seek',
    left: 9, base: 35.5, adv: 158, w: 176, h: 47,
    size: 32, tracking: 10, fatten: 1, stroke_w: 2, bevel: 1.8, vocab: 'TITLE_STYLE',
  },
  wait: {
    key: 'duel-type-wait',
    left: 9, base: 32.75, adv: 238, w: 256, h: 44,
    size: 28, tracking: 2, fatten: 1, stroke_w: 2, bevel: 1.8, vocab: 'TITLE_STYLE',
  },
  challenge: {
    key: 'duel-type-challenge',
    left: 7, base: 30.25, adv: 66, w: 80, h: 39,
    size: 28, tracking: 10, fatten: 0.45, stroke_w: 1.25, bevel: 1.15, vocab: 'TITLE_STYLE',
  },
  'reveal-back': {
    key: 'duel-type-reveal-back',
    left: 5.25, base: 22.5, adv: 52, w: 62, h: 29,
    size: 22, tracking: 8, fatten: 0.25, stroke_w: 0.9, bevel: 0.9, vocab: 'SUB_STYLE',
  },
  'win-title': {
    key: 'duel-type-win-title',
    left: 9, base: 50.25, adv: 232, w: 250, h: 62,
    size: 52, tracking: 8, fatten: 1, stroke_w: 2, bevel: 1.8, vocab: 'TITLE_STYLE',
  },
  'lose-title': {
    key: 'duel-type-lose-title',
    left: 9, base: 50.5, adv: 232, w: 250, h: 62,
    size: 52, tracking: 8, fatten: 1, stroke_w: 2, bevel: 1.8, vocab: 'TITLE_STYLE',
  },
  again: {
    key: 'duel-type-again',
    left: 9, base: 30, adv: 60, w: 78, h: 40,
    size: 26, tracking: 8, fatten: 1, stroke_w: 2, bevel: 1.8, vocab: 'TITLE_STYLE',
  },
  'lose-back': {
    key: 'duel-type-lose-back',
    left: 5, base: 24, adv: 56, w: 66, h: 30,
    size: 24, tracking: 8, fatten: 0.2, stroke_w: 0.85, bevel: 0.9, vocab: 'SUB_STYLE',
  },
}

/** Lossless crop of frozen s00 baked「确认」(trial chrome; compose_r4 does not live-set it). */
export const SETTLE_CONFIRM_PATCH = {
  key: 'duel-settle-confirm',
  x: 200,
  y: 1028,
  w: 320,
  h: 132,
}

/** Match Python 3 int(round(x)) (ties to even), used by gold_type.paste_gold. */
export function pyRound(value: number) {
  const flo = Math.floor(value)
  const frac = value - flo
  if (frac > 0.5) return flo + 1
  if (frac < 0.5) return flo
  return flo % 2 === 0 ? flo : flo + 1
}

export function drawGoldSign(
  engine: Engine,
  id: GoldSignId,
  x: number,
  baseline: number,
  align: 'center' | 'left' = 'center',
) {
  const sign = GOLD_SIGNS[id]
  if (!imageOf(sign.key)) return false
  const destX = pyRound((align === 'center' ? x - sign.adv / 2 : x) - sign.left)
  const destY = pyRound(baseline - sign.base)
  engine.drawAsset(sign.key, { x: destX, y: destY, w: sign.w, h: sign.h })
  return true
}

export function drawSettleConfirmPatch(engine: Engine) {
  const patch = SETTLE_CONFIRM_PATCH
  if (!imageOf(patch.key)) return false
  engine.drawAsset(patch.key, { x: patch.x, y: patch.y, w: patch.w, h: patch.h })
  return true
}
