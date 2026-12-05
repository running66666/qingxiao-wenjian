import { box, type Rect } from './engine'
import type { ItemInstance, ItemKind } from './vendor/types'

export const WAREHOUSE_TABS = ['全部', '兵器', '甲胄', '灵佩', '法宝', '材料'] as const
export type WarehouseTab = (typeof WAREHOUSE_TABS)[number]

export const WAREHOUSE_TAB_BOX: Record<Exclude<WarehouseTab, '全部'> | '全部', Rect> = {
  全部: box(48, 179, 96, 52),
  兵器: box(154, 179, 96, 52),
  甲胄: box(259, 179, 96, 52),
  灵佩: box(364, 179, 96, 52),
  法宝: box(469, 179, 96, 52),
  材料: box(575, 179, 96, 52),
}

export const WAREHOUSE_TAB_KEY: Record<WarehouseTab, string> = {
  全部: 'all',
  兵器: 'weapons',
  甲胄: 'armor',
  灵佩: 'charms',
  法宝: 'fabao',
  材料: 'materials',
}

export const WAREHOUSE_GRID = { x: 20, y: 232, w: 680, h: 748, cols: 4, rows: 4, cellW: 170, cellH: 187 } as const
export const WAREHOUSE_CELL_WELL = { x: 23, y: 25, w: 124, h: 137 } as const
export const WAREHOUSE_INSPECT = box(16, 1004, 688, 276)
export const WAREHOUSE_EQUIP_BTN = box(131, 1160, 194, 70)
export const WAREHOUSE_DETAIL_BTN = box(392, 1160, 194, 70)
export const WAREHOUSE_BACK = box(16, 16, 124, 80)
export const WAREHOUSE_TITLE = box(180, 24, 360, 116)

export function filterWarehouse(items: ItemInstance[], tab: WarehouseTab): ItemInstance[] {
  if (tab === '全部') return items
  return items.filter((item) => item.kind === (tab as ItemKind))
}

export function gridCell(index: number): Rect {
  const col = index % WAREHOUSE_GRID.cols
  const row = Math.floor(index / WAREHOUSE_GRID.cols)
  return box(
    WAREHOUSE_GRID.x + col * WAREHOUSE_GRID.cellW,
    WAREHOUSE_GRID.y + row * WAREHOUSE_GRID.cellH,
    WAREHOUSE_GRID.cellW,
    WAREHOUSE_GRID.cellH,
  )
}
