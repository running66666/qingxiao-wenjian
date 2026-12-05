import { BATTLE_BAR_BODY } from './vendor/ui/battle-page-layout'

export type BarKind = 'hp' | 'shield'

export function barFillSource(
  kind: BarKind,
  nativeW: number,
  nativeH: number,
  ratio: number,
): { sx: number; sy: number; sw: number; sh: number } | null {
  const frac = Math.max(0, Math.min(1, ratio))
  if (frac <= 0 || nativeW <= 0 || nativeH <= 0) return null
  const body = BATTLE_BAR_BODY[kind]
  const rx = nativeW / body.sourceW
  const ry = nativeH / body.sourceH
  const sx = body.x * rx
  const sy = body.y * ry
  const fullW = body.w * rx
  const sh = body.h * ry
  if (sx >= nativeW || sy >= nativeH || fullW <= 0 || sh <= 0) return null
  const sw = Math.min(fullW * frac, Math.max(0, nativeW - sx))
  const clippedH = Math.min(sh, Math.max(0, nativeH - sy))
  if (sw <= 0 || clippedH <= 0) return null
  return { sx, sy, sw, sh: clippedH }
}

export function barFillDest(
  dest: { x: number; y: number; w: number; h: number },
  source: { sw: number },
  kind: BarKind,
  nativeW: number,
): { x: number; y: number; w: number; h: number } {
  const body = BATTLE_BAR_BODY[kind]
  const fullW = body.w * (nativeW / body.sourceW)
  const frac = fullW > 0 ? source.sw / fullW : 0
  return { x: dest.x, y: dest.y, w: dest.w * frac, h: dest.h }
}
