import type { ItemInstance, ItemKind, SaveData } from './vendor/types'
import { itemDefOf } from './vendor/data'
import { ENHANCE_MAX, enhanceCost, itemStatLines, materialCount } from './vendor/logic/inventory'

export const ENHANCE_VIEWPORT = { x: 106, y: 308, w: 507, h: 499 } as const
export const OVERFLOW_CLIP = ENHANCE_VIEWPORT
export const FIRST_PAPER_BOX = { y: 393, h: 112, bottom: 505, visibleTop: 401, visibleBottom: 497 } as const
export const ADDED_PAPER_Y = 509

export type EnhanceFilter = '全部' | ItemKind
export const ENHANCE_FILTERS: EnhanceFilter[] = ['全部', '兵器', '甲胄', '灵佩', '法宝', '材料']

const FILTER_KEY: Record<EnhanceFilter, string> = {
  全部: 'all',
  兵器: 'weapons',
  甲胄: 'armor',
  灵佩: 'charms',
  法宝: 'fabao',
  材料: 'materials',
}

/** After removing enhance-page tabs, only the all-on / all-off chassis variants remain. */
export function enhanceBackgroundKey(_filter: EnhanceFilter, overflow: boolean, disabled: boolean) {
  return `enhance-bg-${overflow ? 'overflow' : 'default'}-all-${disabled ? 'off' : 'on'}`
}

/** enhance-keep-frame-r1: keep the previous pack's complete inner frame and content
 *  at shift 0. Cover the removed tab strip with continuous title-area wood.
 *  Do not raise the cabinet or pad a large chassis-wood field under the buttons. */
export const ENHANCE_TAB_FILL = { x: 28, y: 153, w: 664, h: 83 } as const

export const ENHANCE_HOTSPOTS = {
  back: { x: 12, y: 45, w: 133, h: 55 },
  cancel: { x: 151, y: 1102, w: 186, h: 70 },
  enhance: { x: 369, y: 1099, w: 205, h: 75 },
  tabs: [
    { filter: '全部' as EnhanceFilter, x: 34, y: 160, w: 110, h: 72 },
    { filter: '兵器' as EnhanceFilter, x: 152, y: 160, w: 96, h: 72 },
    { filter: '甲胄' as EnhanceFilter, x: 252, y: 160, w: 113, h: 72 },
    { filter: '灵佩' as EnhanceFilter, x: 370, y: 160, w: 105, h: 72 },
    { filter: '法宝' as EnhanceFilter, x: 482, y: 160, w: 99, h: 72 },
    { filter: '材料' as EnhanceFilter, x: 589, y: 160, w: 109, h: 72 },
  ],
} as const

export const ENHANCE_COMPONENTS = {
  jade: { key: 'enhance-jade', x: 76, y: -6, w: 356, h: 356 },
  nameplate: { key: 'enhance-nameplate', x: 131, y: 306, w: 247, h: 86 },
  quality: { key: 'enhance-quality', x: 173, y: 378, w: 163, h: 70 },
  firstPaper: { key: 'enhance-paper', x: 0, y: 393, w: 506, h: 112 },
} as const

export const LIVE_TEXT = {
  name: { size: 42, tracking: 2, baseline: 674, color: '#e6c584', centerX: 360 },
  quality: { size: 33, tracking: 0, baseline: 732.5, color: '#e6c584', centerX: 360 },
  attr: { size: 35, tracking: 2, baseline: 778.65, color: '#1e160e' },
  cost: { size: 32, tracking: -1, stroke: 0.35, color: '#1e160e', inkLeft: 278, materialBaseline: 917, stonesBaseline: 987 },
  cap: { size: 32, tracking: -1, color: '#1e160e', baseline: 950, inkLeft: 278 },
  level: { size: 32, tracking: -1, color: '#1e160e', baseline: 1057, leftInk: 150 },
  shortReason: { size: 32, tracking: -1, color: '#1e160e', baseline: 1057, rightInk: 567 },
  overflowNameBaseline: 366,
  overflowQualityBaseline: 424.5,
  overflowFirstAttrBaseline: 470.65,
  addedPaperStep: 116,
  textBaselineInPaper: 70,
} as const

export const ENHANCE_COST_ICON = {
  material: { x: 183, y: 879, w: 46, h: 48 },
  gearDefault: { x: 246, y: 359, w: 232, h: 243 },
  gearDefaultRendered: { x: 256, y: 359, w: 211, h: 243 },
  gearOverflow: { x: 140, y: 51, w: 232, h: 243 },
} as const

export const ENHANCE_FEEDBACK = { duration: 1040, swap: 160 } as const
export const ENHANCE_FEEDBACK_TRACKS = {
  gold: [[0, 0], [160, 0], [320, 0.46], [480, 0.32], [720, 0], [1040, 0]],
  highlight: [[0, 0], [160, 0], [320, 1], [560, 0.65], [800, 0], [1040, 0]],
  delta: [[0, 0], [160, 0], [240, 1], [600, 1], [880, 0], [1040, 0]],
} as const

export function feedbackOpacity(track: keyof typeof ENHANCE_FEEDBACK_TRACKS, ms: number) {
  const keys = ENHANCE_FEEDBACK_TRACKS[track]
  for (let i = 1; i < keys.length; i++) {
    const [x, a] = keys[i - 1]!
    const [y, b] = keys[i]!
    if (ms >= x && ms <= y) {
      let f = (ms - x) / Math.max(1, y - x)
      f = f * f * (3 - 2 * f)
      return a + (b - a) * f
    }
  }
  return 0
}

export type EnhanceField = { kind: 'numeric-pair' | 'numeric' | 'effect' | 'lock'; texts: string[] }

export function numericStatEntries(item: ItemInstance) {
  const rows: { key: 'atk' | 'hp' | 'def' | 'spd' | 'crit'; spaced: string; compact: string }[] = []
  if (item.atk) rows.push({ key: 'atk', spaced: `攻击 +${item.atk}`, compact: `攻击+${item.atk}` })
  if (item.hp) rows.push({ key: 'hp', spaced: `气血 +${item.hp}`, compact: `气血+${item.hp}` })
  if (item.def) rows.push({ key: 'def', spaced: `防御 +${item.def}`, compact: `防御+${item.def}` })
  if (item.spd) rows.push({ key: 'spd', spaced: `速度 +${item.spd}`, compact: `速度+${item.spd}` })
  if (item.crit) rows.push({ key: 'crit', spaced: `会心 +${item.crit}`, compact: `会心+${item.crit}` })
  return rows
}

export function effectText(item: ItemInstance) {
  return itemStatLines(item).find((line) => !/^(攻击|气血|防御|速度|会心|强化)/.test(line) && !line.startsWith('可用于强化')) ?? null
}

export function enhanceScrollGeometry(fieldCount: number, useDefaultScene: boolean) {
  const after = Math.max(0, fieldCount - 1)
  const paperSpans = Array.from({ length: fieldCount }, (_, i) => {
    const y = i === 0 ? FIRST_PAPER_BOX.y : ADDED_PAPER_Y + (i - 1) * LIVE_TEXT.addedPaperStep
    return { kind: 'attribute-paper', top: y + 8, bottom: y + 104 }
  })
  const spans = [
    { kind: 'jade-and-gear', top: 2, bottom: 342 },
    { kind: 'nameplate', top: 314, bottom: 384 },
    { kind: 'quality', top: 386, bottom: 440 },
    ...paperSpans,
  ]
  const lastFileBottom = after ? ADDED_PAPER_Y + (after - 1) * LIVE_TEXT.addedPaperStep + 112 : FIRST_PAPER_BOX.bottom
  const end = useDefaultScene || after === 0 ? 0 : Math.max(FIRST_PAPER_BOX.visibleBottom, lastFileBottom + 143 - OVERFLOW_CLIP.h)
  const clean = (point: number) => spans.every((span) =>
    !(span.top < point && span.bottom > point) &&
    !(span.top < point + OVERFLOW_CLIP.h && span.bottom > point + OVERFLOW_CLIP.h))
  const candidates = [...new Set([0, FIRST_PAPER_BOX.visibleBottom, ...paperSpans.slice(1).map((p) => p.bottom), end])]
  const snapPoints = candidates.filter((p) => p <= end && clean(p)).sort((a, b) => a - b)
  return { contentHeight: OVERFLOW_CLIP.h + end, snapPoints, componentSpans: spans }
}

export function enhanceDisplayModel(item: ItemInstance, locked: string | null, save: Pick<SaveData, 'stones' | 'inventory'>) {
  const cost = enhanceCost(item)
  const materialName = cost ? itemDefOf(cost.materialId).name : ''
  const have = cost ? materialCount(save.inventory, cost.materialId) : 0
  const reason =
    locked ??
    (item.level >= ENHANCE_MAX || !cost
      ? '已至顶点'
      : save.stones < cost.stones
        ? '灵石不足'
        : have < cost.materialQty
          ? `${materialName}不足`
          : null)
  const numeric = numericStatEntries(item)
  const effect = effectText(item)
  const fields: EnhanceField[] = []
  const useDefaultScene = numeric.length <= 2 && !effect && !locked
  if (useDefaultScene) {
    const def = numeric.find((row) => row.key === 'def')
    const hp = numeric.find((row) => row.key === 'hp')
    const ordered = numeric.length === 2 && def && hp ? [def, hp] : numeric
    fields.push({ kind: numeric.length === 2 ? 'numeric-pair' : 'numeric', texts: ordered.map((row) => row.compact) })
  } else {
    for (let i = 0; i < numeric.length; i += 2) fields.push({ kind: 'numeric', texts: numeric.slice(i, i + 2).map((row) => row.compact) })
    if (effect) fields.push({ kind: 'effect', texts: [effect] })
    if (locked) fields.push({ kind: 'lock', texts: [locked] })
  }
  const { contentHeight, snapPoints, componentSpans } = enhanceScrollGeometry(fields.length, useDefaultScene)
  return {
    cost,
    materialName,
    have,
    reason,
    disabled: Boolean(reason),
    fields,
    overflow: !useDefaultScene,
    useDefaultScene,
    snapPoints,
    componentSpans,
    contentHeight,
    levelText: `强化 ${item.level} / ${ENHANCE_MAX}`,
    materialText: cost ? `${materialName}×${cost.materialQty}` : null,
    stonesText: cost ? `灵石×${cost.stones}` : null,
    capText: cost ? null : '已至顶点',
  }
}

export function statDelta(before: ItemInstance, after: ItemInstance, text: string) {
  const row = numericStatEntries(after).find((r) => r.compact === text)
  if (!row) return null
  const delta = after[row.key] - before[row.key]
  return delta === 0 ? null : `${delta > 0 ? '+' : ''}${delta}`
}
