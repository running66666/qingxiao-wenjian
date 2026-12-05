import { REALMS } from '../types.ts'
import { GEAR_NAMES } from '../data.ts'
import {
  ENHANCE_MAX,
  FABAO_EFFECT_TEXT,
  KIND_SLOT,
  MATERIAL_BY_QUALITY,
  QUALITY_INDEX,
  SLOT_KIND,
  itemDefMaybe,
  itemDefOf,
} from '../data/items.ts'
import type {
  DiscipleProgress,
  FabaoEffectId,
  GearSlot,
  ItemDef,
  ItemDrop,
  ItemInstance,
  ItemKind,
  ItemQuality,
  SaveData,
} from '../types.ts'
import { ITEM_QUALITIES } from '../types.ts'

const QUALITY_FROM_LEVEL: ItemQuality[] = ['凡', '凡', '凡', '灵', '灵', '宝', '珍']

export function itemOf(inventory: ItemInstance[], id: string | null | undefined): ItemInstance | null {
  if (!id) return null
  return inventory.find((item) => item.id === id) ?? null
}

export function statsFromItems(items: Array<ItemInstance | null | undefined>) {
  let hp = 0
  let atk = 0
  let def = 0
  let spd = 0
  let crit = 0
  for (const item of items) {
    if (!item || item.kind === '材料') continue
    hp += item.hp
    atk += item.atk
    def += item.def
    spd += item.spd
    crit += item.crit
    if (item.effect === 'crit') crit += item.effectValue ?? 0
    if (item.effect === 'spd') spd += item.effectValue ?? 0
  }
  return { hp, atk, def, spd, crit }
}

export function equippedItems(progress: DiscipleProgress, inventory: ItemInstance[]) {
  return [
    itemOf(inventory, progress.weaponId),
    itemOf(inventory, progress.armorId),
    itemOf(inventory, progress.charmId),
    itemOf(inventory, progress.fabaoId),
  ]
}

export function enhanceBonuses(kind: ItemKind, levels: number) {
  if (kind === '兵器') return { hp: 0, atk: 12 * levels, def: 0, spd: 0, crit: 0 }
  if (kind === '甲胄') return { hp: 80 * levels, atk: 0, def: 8 * levels, spd: 0, crit: 0 }
  if (kind === '灵佩') return { hp: 40 * levels, atk: 0, def: 0, spd: 3 * levels, crit: 2 * levels }
  if (kind === '法宝') return { hp: 20 * levels, atk: 4 * levels, def: 2 * levels, spd: 1 * levels, crit: 1 * levels }
  return { hp: 0, atk: 0, def: 0, spd: 0, crit: 0 }
}

export function statsAtLevel(def: ItemDef, level: number) {
  const bonus = enhanceBonuses(def.kind, Math.max(0, Math.min(ENHANCE_MAX, level)))
  return {
    hp: def.hp + bonus.hp,
    atk: def.atk + bonus.atk,
    def: def.def + bonus.def,
    spd: def.spd + bonus.spd,
    crit: def.crit + bonus.crit,
  }
}

let itemSeq = 0

export function newItemId(prefix = 'item') {
  itemSeq += 1
  return `${prefix}-${itemSeq.toString(36)}`
}

function uniqueItemId(prefix: string, seen: Set<string>) {
  let id = newItemId(prefix)
  while (seen.has(id)) id = newItemId(prefix)
  seen.add(id)
  return id
}

/** 仅材料可叠；兵器/甲胄/灵佩/法宝各是独立实例，qty 一律为 1。已装备跟原 id，拆出的新件不继承装备状态。 */
export function splitUnstackedItems(item: ItemInstance, seen?: Set<string>): ItemInstance[] {
  if (item.kind === '材料') return [{ ...item, qty: Math.max(1, Math.floor(item.qty ?? 1)) }]
  const count = Math.max(1, Math.floor(item.qty ?? 1))
  const ids = seen ?? new Set<string>()
  const first = { ...item, qty: 1 }
  ids.add(first.id)
  const out: ItemInstance[] = [first]
  for (let i = 1; i < count; i++) {
    out.push({ ...first, id: uniqueItemId(item.defId || item.id || 'item', ids) })
  }
  return out
}

export function instantiateItem(def: ItemDef, level = 0, opts?: { id?: string; qty?: number }): ItemInstance {
  const clamped = Math.max(0, Math.min(ENHANCE_MAX, level))
  return {
    id: opts?.id ?? newItemId(def.id),
    defId: def.id,
    kind: def.kind,
    quality: def.quality,
    name: def.name,
    level: clamped,
    qty: opts?.qty ?? 1,
    effect: def.effect,
    effectValue: def.effectValue,
    ...statsAtLevel(def, clamped),
  }
}

export function makeLegacyItem(slot: 'weapon' | 'armor' | 'charm', level: number, discipleId: string): ItemInstance {
  const kind = SLOT_KIND[slot]
  const quality = QUALITY_FROM_LEVEL[Math.max(0, Math.min(6, level))] ?? '凡'
  const names = GEAR_NAMES[slot]
  const name = names[level] ?? names[1] ?? kind
  const bonus = enhanceBonuses(kind, level)
  return {
    id: `legacy-${discipleId}-${slot}`,
    defId: `legacy-${slot}-${level}`,
    kind,
    quality,
    name,
    level,
    qty: 1,
    hp: bonus.hp,
    atk: bonus.atk,
    def: bonus.def,
    spd: bonus.spd,
    crit: bonus.crit,
  }
}

export function emptyDiscipleProgress(): DiscipleProgress {
  return { realm: '炼气', layer: 1, weaponId: null, armorId: null, charmId: null, fabaoId: null }
}

type RawDisciple = Partial<DiscipleProgress> & {
  realm?: DiscipleProgress['realm']
  layer?: number
  weapon?: number
  armor?: number
  charm?: number
}

export function normalizeDisciple(raw: RawDisciple | undefined, discipleId: string, inventory: ItemInstance[]): DiscipleProgress {
  const base = emptyDiscipleProgress()
  const realm = raw?.realm && REALMS.includes(raw.realm) ? raw.realm : base.realm
  const layer = typeof raw?.layer === 'number' && raw.layer >= 1 && raw.layer <= 9 ? Math.floor(raw.layer) : 1
  const progress: DiscipleProgress = {
    realm,
    layer,
    weaponId: raw?.weaponId ?? null,
    armorId: raw?.armorId ?? null,
    charmId: raw?.charmId ?? null,
    fabaoId: raw?.fabaoId ?? null,
  }

  const migrate = (slot: 'weapon' | 'armor' | 'charm', level: number | undefined, currentId: string | null) => {
    if (currentId && itemOf(inventory, currentId)) return currentId
    if (currentId && !itemOf(inventory, currentId)) {
      // dangling id, drop it
    }
    if (typeof level === 'number' && level > 0) {
      const item = makeLegacyItem(slot, Math.min(6, Math.floor(level)), discipleId)
      if (!inventory.some((entry) => entry.id === item.id)) inventory.push(item)
      return item.id
    }
    return null
  }

  progress.weaponId = migrate('weapon', raw?.weapon, progress.weaponId)
  progress.armorId = migrate('armor', raw?.armor, progress.armorId)
  progress.charmId = migrate('charm', raw?.charm, progress.charmId)
  if (progress.fabaoId && !itemOf(inventory, progress.fabaoId)) progress.fabaoId = null
  return progress
}

export function normalizeInventory(raw: ItemInstance[] | undefined): ItemInstance[] {
  if (!Array.isArray(raw)) return []
  const items: ItemInstance[] = []
  const seen = new Set<string>()
  for (const entry of raw) {
    if (!entry || typeof entry.id !== 'string' || typeof entry.kind !== 'string') continue
    if (seen.has(entry.id)) continue
    seen.add(entry.id)
    if (entry.kind === '材料') {
      const qty = Math.max(1, Math.floor(entry.qty ?? 1))
      const existing = items.find((item) => item.defId === entry.defId && item.kind === '材料')
      if (existing) {
        existing.qty += qty
        continue
      }
    }
    const defId = entry.defId ?? entry.id
    const def = itemDefMaybe(defId)
    const normalized: ItemInstance = {
      id: entry.id,
      defId,
      kind: entry.kind,
      quality: def?.quality ?? (ITEM_QUALITIES.includes(entry.quality) ? entry.quality : '凡'),
      name: def?.name || entry.name || '未知之物',
      level: Math.max(0, Math.min(ENHANCE_MAX, Math.floor(entry.level ?? 0))),
      qty: Math.max(1, Math.floor(entry.qty ?? 1)),
      hp: Math.floor(entry.hp ?? 0),
      atk: Math.floor(entry.atk ?? 0),
      def: Math.floor(entry.def ?? 0),
      spd: Math.floor(entry.spd ?? 0),
      crit: Math.floor(entry.crit ?? 0),
      effect: entry.effect,
      effectValue: entry.effectValue,
    }
    if (entry.kind === '材料') {
      items.push(normalized)
      continue
    }
    items.push(...splitUnstackedItems(normalized, seen))
  }
  return items
}

export function materialCount(inventory: ItemInstance[], defId: string) {
  return inventory.filter((item) => item.defId === defId && item.kind === '材料').reduce((sum, item) => sum + item.qty, 0)
}

export function addItems(inventory: ItemInstance[], incoming: ItemInstance[]): ItemInstance[] {
  const next = inventory.map((item) => ({ ...item }))
  const seen = new Set(next.map((item) => item.id))
  for (const item of incoming) {
    if (item.kind === '材料') {
      const existing = next.find((entry) => entry.defId === item.defId && entry.kind === '材料')
      if (existing) {
        existing.qty += Math.max(1, Math.floor(item.qty ?? 1))
        continue
      }
      const stacked = { ...item, qty: Math.max(1, Math.floor(item.qty ?? 1)) }
      if (seen.has(stacked.id)) stacked.id = uniqueItemId(stacked.defId || 'item', seen)
      else seen.add(stacked.id)
      next.push(stacked)
      continue
    }
    for (const piece of splitUnstackedItems(item, seen)) next.push(piece)
  }
  return next
}

function consumeMaterial(inventory: ItemInstance[], defId: string, qty: number): ItemInstance[] | null {
  if (materialCount(inventory, defId) < qty) return null
  let left = qty
  const next: ItemInstance[] = []
  for (const item of inventory) {
    if (left > 0 && item.defId === defId && item.kind === '材料') {
      if (item.qty > left) {
        next.push({ ...item, qty: item.qty - left })
        left = 0
        continue
      }
      left -= item.qty
      continue
    }
    next.push({ ...item })
  }
  return left === 0 ? next : null
}

export interface EnhanceCost {
  stones: number
  materialId: string
  materialQty: number
}

export function enhanceCost(item: ItemInstance): EnhanceCost | null {
  if (item.kind === '材料') return null
  if (item.level >= ENHANCE_MAX) return null
  const q = QUALITY_INDEX[item.quality] ?? 0
  return {
    stones: Math.round(45 * (item.level + 1) * (1 + q * 0.35)),
    materialId: MATERIAL_BY_QUALITY[item.quality],
    materialQty: 1 + Math.floor(item.level / 2),
  }
}

export function enhanceItem(save: SaveData, itemId: string) {
  const item = itemOf(save.inventory, itemId)
  if (!item) return { save, error: '找不到这件物品' }
  const cost = enhanceCost(item)
  if (!cost) return { save, error: '已至顶点' }
  if (save.stones < cost.stones) return { save, error: '灵石不足' }
  const consumed = consumeMaterial(save.inventory, cost.materialId, cost.materialQty)
  if (!consumed) return { save, error: `${itemDefOf(cost.materialId).name}不足` }
  const nextLevel = item.level + 1
  const nextItem: ItemInstance = item.defId.startsWith('legacy-')
    ? {
        ...item,
        level: nextLevel,
        ...enhanceBonuses(item.kind, nextLevel),
      }
    : {
        ...item,
        level: nextLevel,
        ...statsAtLevel(itemDefOf(item.defId), nextLevel),
      }
  const inventory = consumed.map((entry) => (entry.id === item.id ? nextItem : entry))
  return {
    save: { ...save, stones: save.stones - cost.stones, inventory },
    note: `${item.name}已强化至 ${nextLevel} 级`,
    item: nextItem,
  }
}

export function equippedBy(save: Pick<SaveData, 'disciples'>, itemId: string): string | null {
  for (const [id, progress] of Object.entries(save.disciples)) {
    if (
      progress.weaponId === itemId ||
      progress.armorId === itemId ||
      progress.charmId === itemId ||
      progress.fabaoId === itemId
    ) {
      return id
    }
  }
  return null
}

function slotKey(slot: GearSlot): 'weaponId' | 'armorId' | 'charmId' | 'fabaoId' {
  if (slot === 'weapon') return 'weaponId'
  if (slot === 'armor') return 'armorId'
  if (slot === 'charm') return 'charmId'
  return 'fabaoId'
}

export function unequipItem(save: SaveData, discipleId: string, slot: GearSlot) {
  const progress = save.disciples[discipleId]
  if (!progress) return { save, error: '找不到这位弟子' }
  const key = slotKey(slot)
  if (!progress[key]) return { save, error: '这一格还是空的' }
  return {
    save: {
      ...save,
      disciples: { ...save.disciples, [discipleId]: { ...progress, [key]: null } },
    },
    note: `已卸下${SLOT_KIND[slot]}`,
  }
}

export function equipItem(save: SaveData, discipleId: string, itemId: string, slot?: GearSlot) {
  const progress = save.disciples[discipleId]
  if (!progress) return { save, error: '找不到这位弟子' }
  const item = itemOf(save.inventory, itemId)
  if (!item) return { save, error: '找不到这件物品' }
  if (item.kind === '材料') return { save, error: '材料不能装备' }
  const kindSlot = KIND_SLOT[item.kind]
  if (!kindSlot) return { save, error: '这件物品不能装备' }
  if (slot && slot !== kindSlot) return { save, error: '装备位置不对' }
  const key = slotKey(kindSlot)
  let disciples = { ...save.disciples }
  const owner = equippedBy(save, itemId)
  if (owner && owner !== discipleId) {
    const other = disciples[owner]
    if (other) {
      disciples = {
        ...disciples,
        [owner]: {
          ...other,
          weaponId: other.weaponId === itemId ? null : other.weaponId,
          armorId: other.armorId === itemId ? null : other.armorId,
          charmId: other.charmId === itemId ? null : other.charmId,
          fabaoId: other.fabaoId === itemId ? null : other.fabaoId,
        },
      }
    }
  }
  const current = disciples[discipleId] ?? progress
  disciples = { ...disciples, [discipleId]: { ...current, [key]: itemId } }
  return {
    save: { ...save, disciples },
    note: `${item.name}已装备`,
  }
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a += 0x6d2b79f5
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rollDrops(drops: ItemDrop[], seed: number): ItemInstance[] {
  if (!drops.length) return []
  const random = rng(seed || 1)
  const rolled: ItemInstance[] = []
  for (const drop of drops) {
    if (random() * 100 >= drop.chance) continue
    const def = itemDefOf(drop.defId)
    const qty = drop.qty ?? 1
    rolled.push(instantiateItem(def, 0, { qty }))
  }
  return rolled
}

export function itemStatLines(item: ItemInstance): string[] {
  const lines: string[] = []
  if (item.kind === '材料') return [`可用于强化${item.quality}品装备`]
  if (item.atk) lines.push(`攻击 +${item.atk}`)
  if (item.hp) lines.push(`气血 +${item.hp}`)
  if (item.def) lines.push(`防御 +${item.def}`)
  if (item.spd) lines.push(`速度 +${item.spd}`)
  if (item.crit) lines.push(`会心 +${item.crit}`)
  if (item.effect) {
    const extra = item.effectValue ? `（${item.effectValue}${item.effect === 'shield' || item.effect === 'heal' ? '%' : ''}）` : ''
    lines.push(`${FABAO_EFFECT_TEXT[item.effect as FabaoEffectId]}${extra}`)
  }
  lines.push(`强化 ${item.level} / ${ENHANCE_MAX}`)
  return lines
}

export function dropPreviewText(drops: ItemDrop[]): string {
  if (!drops.length) return ''
  const names = [...new Set(drops.map((drop) => itemDefOf(drop.defId).name))]
  return names.join('、')
}

export { ENHANCE_MAX, SLOT_KIND, KIND_SLOT, FABAO_EFFECT_TEXT, MATERIAL_BY_QUALITY }
