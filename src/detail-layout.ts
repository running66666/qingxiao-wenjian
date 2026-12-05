import { box, type Rect } from './engine'
import type { GearSlot } from './vendor/types'

type L = readonly [number, number, number, number]
const rect = ([x0, y0, x1, y1]: L): Rect => box(x0, y0, x1 - x0, y1 - y0)

/** 与网页 detail-board-r4 / r5 相同的 720 设计坐标。 */
export const DETAIL_ART = rect([104, 104, 424, 458])
export const DETAIL_NAME = rect([128, 476, 404, 536])
export const DETAIL_RIGHT = [
  rect([504, 152, 676, 214]),
  rect([504, 262, 676, 324]),
  rect([504, 372, 676, 434]),
] as const
export const DETAIL_STATS = rect([126, 632, 596, 680])
export const DETAIL_SKILLS = [
  rect([126, 732, 248, 764]),
  rect([292, 732, 416, 764]),
  rect([458, 732, 580, 764]),
] as const
export const DETAIL_REALM_TEXT = rect([250, 796, 454, 826])
export const DETAIL_BREAK = rect([228, 844, 472, 906])
export const DETAIL_BACK = rect([526, 40, 684, 120])
export const DETAIL_BOND = rect([296, 1172, 604, 1212])
export const DETAIL_REALM_SEAL = rect([377, 122, 416, 192])

export const DETAIL_WELLS_OUTER: Record<GearSlot, Rect> = {
  weapon: rect([138, 934, 331, 1025]),
  armor: rect([380, 936, 583, 1025]),
  charm: rect([138, 1060, 331, 1143]),
  fabao: rect([381, 1061, 584, 1143]),
}
export const DETAIL_WELLS_INNER: Record<GearSlot, Rect> = {
  weapon: rect([146, 942, 323, 1017]),
  armor: rect([389, 945, 575, 1017]),
  charm: rect([146, 1068, 323, 1135]),
  fabao: rect([390, 1069, 576, 1135]),
}

export const DETAIL_SLOTS: GearSlot[] = ['weapon', 'armor', 'charm', 'fabao']

export const DETAIL_GOLD = '#D0A46A'
export const DETAIL_STROKE = '#2A180A'
export const DETAIL_SHADOW = '#1C1008'
export const DETAIL_PAPER = '#5C3A18'
export const GEAR_GOLD = '#E4C25A'
export const GEAR_STROKE = '#1A1410'

export const DETAIL_REALM_KEYS: Record<string, string> = {
  炼气: 'lianqi',
  筑基: 'zhuji',
  金丹: 'jindan',
}

export function centerIn(r: Rect) {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 }
}
