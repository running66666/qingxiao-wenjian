import contentRectangles from './battle-slot-rectangles.json'

export const BATTLE_CANVAS = { w: 720, h: 1280 } as const
export const BATTLE_DESIGN_CARD_W = 150
export const BATTLE_FONT_FAMILY = 'Qingxiao Battle Kaiti'
export const BATTLE_FONT_URL = '/fonts/enhance/gkai00mp.ttf'

export const BATTLE_PAGE_ART = {
  page: '/art/approved/battle-page-original-r1/slot-alignment-r1/layers/page-original-fixed.png',
  emptyBoard: '/art/approved/battle-page-original-r1/battle-board-empty.png',
  logExpanded: '/art/approved/battle-page-original-r1/log-expanded-empty.png',
  speedSelected: '/art/approved/battle-page-original-r1/plaque-speed-selected.png',
  speedUnselected: '/art/approved/battle-page-original-r1/plaque-speed-unselected.png',
  footerSelected: '/art/approved/battle-page-original-r1/plaque-footer-selected.png',
  footerUnselected: '/art/approved/battle-page-original-r1/plaque-footer-unselected.png',
  hpFill: '/art/approved/battle-page-original-r1/slot-alignment-r1/components/bar-hp-full.png',
  shieldFill: '/art/approved/battle-page-original-r1/slot-alignment-r1/components/bar-shield-full.png',
} as const

export const GOLD = 'rgb(240, 212, 162)'
export const GOLD_STROKE = 'rgb(186, 148, 88)'
export const TIP_INK = 'rgb(224, 190, 118)'
export const TIP_STROKE = 'rgb(170, 130, 55)'
export const LOG_INK = 'rgb(26, 20, 16)'
export const LOG_STROKE = 'rgb(80, 60, 40)'

export type Box = { x: number; y: number; w: number; h: number }

export function xyxy(x0: number, y0: number, x1: number, y1: number): Box {
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}

export function padBox(x0: number, y0: number, x1: number, y1: number, pad = 8): Box {
  return xyxy(x0 - pad, y0 - pad, x1 + pad, y1 + pad)
}

export const BAKED_TITLE = '论剑台'
export const BAKED_ROUND = '第 3 回合'
export const BAKED_TIP = '凌清秋施展问剑式'
export const BAKED_SPEED_SELECTED: 1 | 2 | 4 = 2

export function battleTitleText(mode: 'stage' | 'arena') {
  return mode === 'arena' ? '论剑台' : '试剑'
}

export function battleRoundText(round: number) {
  return `第 ${Math.max(1, round)} 回合`
}

export const TITLE_TYPE = { size: 64, tracking: -2, baseline: 83, startX: 70, stroke: 1.6, color: GOLD, strokeFill: GOLD_STROKE, cover: padBox(72, 29, 249, 88) }
export const ROUND_TYPE = { size: 30, tracking: 0, baseline: 75.5, startX: 539.5, stroke: 1.4, color: GOLD, strokeFill: GOLD_STROKE, cover: padBox(543, 49, 676, 80) }
export const TIP_TYPE = { size: 34, tracking: 10, baseline: 1244.5, startX: 190, stroke: 1.6, color: TIP_INK, strokeFill: TIP_STROKE, cover: padBox(191, 1213, 531, 1249, 6) }
export const RECORD_TYPE = { size: 22, tracking: 2, baseline: 1239.5, startX: 629, stroke: 1.2, color: TIP_INK, strokeFill: TIP_STROKE, cover: padBox(620, 1214, 686, 1248, 8) }
export const LOG_TITLE_TYPE = { size: 30, tracking: 4, baseline: 801.5, startX: 294, stroke: 1.4, color: GOLD, strokeFill: GOLD_STROKE }
export const LOG_LINE_TYPE = { size: 17, tracking: 0, stroke: 0.2, color: LOG_INK, strokeFill: LOG_STROKE, startX: 120, firstBaseline: 862, lineHeight: 34 }

export const SPEED_TYPE = {
  size: 34,
  stroke: 1.4,
  color: GOLD,
  strokeFill: GOLD_STROKE,
  baseline: 157.5,
  items: [
    { id: '1x' as const, text: '一倍', tracking: 2, startX: 83.5, value: 1 as const },
    { id: '2x' as const, text: '二倍', tracking: 2, startX: 246.5, value: 2 as const },
    { id: '4x' as const, text: '四倍', tracking: 2, startX: 406.5, value: 4 as const },
    { id: 'skip' as const, text: '跳过', tracking: 1, startX: 565, value: 'skip' as const },
  ],
}

export const FOOTER_TYPE = {
  size: 34,
  stroke: 1.4,
  color: GOLD,
  strokeFill: GOLD_STROKE,
  baseline: 1165,
  items: [
    { id: 'pause' as const, text: '暂停', tracking: 1, startX: 81.5 },
    { id: 'swap' as const, text: '换人', tracking: 1, startX: 244 },
    { id: 'tactics' as const, text: '改战术', tracking: 0, startX: 388.5 },
    { id: 'leave' as const, text: '离开', tracking: 1, startX: 567.5 },
  ],
}

export const SPEED_SLOTS = [
  { id: '1x' as const, box: xyxy(50, 114, 187, 176), center: [118.5, 145] as const, value: 1 as const },
  { id: '2x' as const, box: xyxy(211, 114, 352, 176), center: [281.5, 145] as const, value: 2 as const },
  { id: '4x' as const, box: xyxy(372, 114, 511, 176), center: [441.5, 145] as const, value: 4 as const },
  { id: 'skip' as const, box: xyxy(531, 114, 668, 176), center: [599.5, 145] as const, value: 'skip' as const },
]

export const FOOTER_SLOTS = [
  { id: 'pause' as const, box: xyxy(46, 1124, 186, 1178), center: [116, 1151] as const },
  { id: 'swap' as const, box: xyxy(208, 1124, 349, 1178), center: [278.5, 1151] as const },
  { id: 'tactics' as const, box: xyxy(370, 1124, 509, 1178), center: [439.5, 1151] as const },
  { id: 'leave' as const, box: xyxy(531, 1124, 673, 1178), center: [602, 1151] as const },
]

export const SPEED_PLAQUE = { w: 145, h: 71 }
export const FOOTER_PLAQUE = { w: 148, h: 62 }

export const LOG_EXPANDED = {
  dest: { x: 40, y: 754, w: 640, h: 360 },
  titleCenter: [360, 790] as const,
  scrollPaper: xyxy(120, 846, 644, 1098),
}

// 展开战报右上角「收起」：复用题字金色与战报条字号字距，不另造匾式。
export const LOG_COLLAPSE_TYPE = {
  size: 26,
  tracking: 2,
  baseline: 801.5,
  endX: 630,
  stroke: 1.2,
  color: GOLD,
  strokeFill: GOLD_STROKE,
  hit: padBox(548, 772, 658, 828, 0),
}

export const RECORD_HIT = padBox(620, 1205, 710, 1260, 0)
export const BEAM_HIT = xyxy(0, 1178, 720, 1280)

export interface CardSlot {
  id: string
  side: 'ally' | 'foe'
  position: number
  x: number
  y: number
  w: number
  h: number
  center: [number, number]
  portrait: Box
  hp: Box
  shield: Box
  frameSrc: string
  interiorsSrc: string
}

// frame is [x,y,w,h]; content rectangles are [left,top,right,bottom].
// Positions preserve the actual combat front/back rows, never the example roster.
export const CARD_SLOTS: CardSlot[] = contentRectangles.map((row) => {
  const [x, y, w, h] = row.frame as [number, number, number, number]
  const index = Number(row.id.slice(1)) - 1
  const side = row.id.startsWith('E') ? 'foe' as const : 'ally' as const
  const toBox = (rect: number[]) => xyxy(rect[0]!, rect[1]!, rect[2]!, rect[3]!)
  return {
    id: row.id, side, position: side === 'foe' ? (index + 3) % 6 : index,
    x, y, w, h, center: [x + w / 2, y + h / 2],
    portrait: toBox(row.well), hp: toBox(row.hp), shield: toBox(row.shield),
    frameSrc: '/art/approved/battle-page-original-r1/slot-alignment-r1/components/' + row.id + '-frame.png',
    interiorsSrc: '/art/approved/battle-page-original-r1/slot-alignment-r1/components/' + row.id + '-empty-interiors.png',
  }
})

// Approved bar body windows from the package calibrate.py, not invented repairs.
export const BATTLE_BAR_BODY = {
  hp: { x: 6, y: 1, w: 1113, h: 127, sourceW: 1126, sourceH: 129 },
  shield: { x: 9, y: 0, w: 1144, h: 164, sourceW: 1162, sourceH: 164 },
} as const

export function plaqueBox(center: readonly [number, number], size: { w: number; h: number }): Box {
  return { x: center[0] - size.w / 2, y: center[1] - size.h / 2, w: size.w, h: size.h }
}
