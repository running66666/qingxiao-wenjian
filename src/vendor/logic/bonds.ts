import type { DestinySkill, Element, ItemQuality } from '../types.ts'
import { deepClone } from '../../compat.ts'

export interface BondBody {
  name: string
  side: 'ally' | 'foe'
  kind: 'disciple' | 'beast'
  sect?: string
  root?: Element
  position: number
  onField: boolean
  alive: boolean
  atk: number
  def: number
  elementAmp: number
  templateId: string
  bondWith?: string
  quality?: ItemQuality
  destiny?: DestinySkill
}

const GENERATES: Record<Element, Element> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
}

const NEIGHBORS: Record<number, number[]> = {
  0: [1, 3],
  1: [0, 2, 4],
  2: [1, 5],
  3: [0, 4],
  4: [3, 5, 1],
  5: [4, 2],
}

export function applyBattleBonds(units: BondBody[], log: (text: string) => void) {
  for (const side of ['ally', 'foe'] as const) {
    const disciples = units.filter(
      (unit) => unit.side === side && unit.onField && unit.alive && unit.kind === 'disciple' && unit.sect,
    )
    const groups = new Map<string, BondBody[]>()
    for (const disciple of disciples) {
      const list = groups.get(disciple.sect ?? '') ?? []
      list.push(disciple)
      groups.set(disciple.sect ?? '', list)
    }
    for (const [sect, list] of groups) {
      if (list.length < 2) continue
      const pct = list.length >= 3 ? 15 : 8
      const mul = 1 + pct / 100
      for (const unit of list) {
        unit.atk = Math.round(unit.atk * mul)
        unit.def = Math.round(unit.def * mul)
      }
      log(`同门联手：${sect}有 ${list.length} 人在场，攻击与防御提高 ${pct}%。`)
    }

    const beasts = units.filter(
      (unit) => unit.side === side && unit.onField && unit.alive && unit.kind === 'beast' && unit.root,
    )
    for (const beast of beasts) {
      const near = (NEIGHBORS[beast.position] ?? [])
        .map((position) => beasts.find((item) => item.position === position))
        .filter((item): item is BondBody => Boolean(item))
      const sources = near.filter((item) => item.root && GENERATES[item.root] === beast.root)
      if (sources.length === 0 || !beast.root) continue
      beast.elementAmp = Math.min(0.5, sources.length * 0.25)
      const pct = Math.round(beast.elementAmp * 100)
      log(`五行相生：${sources.map((item) => item.name).join('、')}生助${beast.name}，${beast.root}行效果提高 ${pct}%。`)
    }

    const zhenRoots = new Set(beasts.filter((item) => item.quality === '珍' && item.root).map((item) => item.root))
    for (const root of zhenRoots) {
      const holders = beasts.filter((item) => item.quality === '珍' && item.root === root)
      const same = beasts.filter((item) => item.root === root)
      for (const item of same) item.elementAmp += 0.15
      log(`灵根坐镇：${holders.map((item) => item.name).join('、')}在场，${root}行灵宠的五行效果额外提高 15%。`)
    }
  }

  const seen = new Set<string>()
  for (const unit of units) {
    if (!unit.bondWith || !unit.onField || !unit.alive) continue
    const partner = units.find(
      (item) =>
        item.side === unit.side &&
        item.templateId === unit.bondWith &&
        item.bondWith === unit.templateId &&
        item.onField &&
        item.alive,
    )
    if (!partner) continue
    const key = `${unit.side}:${[unit.templateId, partner.templateId].sort().join('|')}`
    if (seen.has(key)) continue
    seen.add(key)
    const disciple = unit.kind === 'disciple' ? unit : partner
    const beast = unit.kind === 'beast' ? unit : partner
    log(`人兽灵契：${disciple.name}与${beast.name}同在场上，灵宠会护主，并在绝技后追击。`)
  }
}

export function activeBondLines(units: BondBody[]): string[] {
  const clones = deepClone(units)
  const lines: string[] = []
  applyBattleBonds(clones, (text) => lines.push(text))
  return lines
}
