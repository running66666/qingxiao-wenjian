/** 试剑第 1 章「山门初问」r2。槽位来自批准包 slots.json / phone_layout_430，不得另 invent。 */

const SCALE = 720 / 430

function from430(x0: number, y0: number, x1: number, y1: number) {
  return { x: x0 * SCALE, y: y0 * SCALE, w: (x1 - x0) * SCALE, h: (y1 - y0) * SCALE }
}

export const TRIAL05_R2_TOP = { x: 0, y: 0, w: 720, h: 303 * SCALE }
export const TRIAL05_R2_SCROLL = from430(0, 303, 430, 607)
export const TRIAL05_R2_BATTLE = from430(90, 607, 341, 686)
export const TRIAL05_R2_FOOTER_WOOD = { x: 0, y: 1016, w: 720, h: 1165 - 1016 } as const
export const TRIAL05_R2_BACK = { x: 16, y: 28, w: 114, h: 72 } as const
/** 可见内口 r2：金边内沿，四角云纹伸进此矩形，不可纯矩形硬贴。 */
export const TRIAL05_R2_WINDOW = { x: 72, y: 235, w: 576, h: 269 } as const
export const TRIAL05_R2_TAB_TOP = 1165

export const TRIAL05_R2_ROW = {
  x: 24,
  w: 672,
  selectedH: 132,
  idleH: 112,
  gap: 8,
} as const

export const TRIAL05_R2_TYPE = {
  indexX: 64,
  nameX: 214,
  nameSize: 50,
  nameColor: '#110500',
  nameStroke: 0.6,
  chipSize: 26,
  chipColor: '#EBD4A1',
  chipStrokeColor: '#1A1410',
  chipStroke: 0.8,
  nameBaselineFromCenter: 19.38,
  title: { cx: 360, baseline: 122, size: 80, color: '#E8C56A', stroke: '#120C08', strokeWidth: 2 },
  sub: { cx: 360, baseline: 181, size: 32, color: '#F6EBC8', stroke: '#1A120A', strokeWidth: 0.85 },
  chip: { x: 476, w: 196, h: 43, selectedRelY: 44, idleRelY: 34, baselineFromCenter: 10 },
} as const

export const TRIAL05_R2_CHAPTER = '山门初问' as const

export function trial05RowHeight(selected: boolean) {
  return selected ? TRIAL05_R2_ROW.selectedH : TRIAL05_R2_ROW.idleH
}

export function trial05RowPack(count: number, selectedIndex: number) {
  const rows: { y: number; h: number }[] = []
  let y = 0
  for (let i = 0; i < count; i++) {
    const h = trial05RowHeight(i === selectedIndex)
    rows.push({ y, h })
    y += h + (i === count - 1 ? 0 : TRIAL05_R2_ROW.gap)
  }
  return { rows, contentH: Math.max(y + 24, TRIAL05_R2_SCROLL.h) }
}

export function trial05ChipLabel(opts: { unlocked: boolean; beaten: boolean; current: boolean; isAnchor: boolean }) {
  if (!opts.unlocked) return '未开'
  if (opts.isAnchor) return '锚点'
  if (opts.current) return '下一场'
  if (opts.beaten) return '已通'
  return '可战'
}
