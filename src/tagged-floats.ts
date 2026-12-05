import type { FloatText } from './vendor/types'

/** Presentation-only labels. Combat still stores bare signed numbers; this does not change settlement. */
export const TAGGED_FLOAT = {
  fontSize: 22,
  inkGapPx: 10,
  lineStepPx: 32,
  kinds: {
    damage: { label: '伤害', sign: '-', color: 'rgb(255, 176, 164)' },
    heal: { label: '治疗', sign: '+', color: 'rgb(183, 240, 200)' },
    shield_gain: { label: '护盾', sign: '+', color: 'rgb(232, 200, 118)' },
    shield_loss: { label: '护盾', sign: '-', color: 'rgb(158, 196, 230)' },
    hp_loss: { label: '气血', sign: '-', color: 'rgb(255, 176, 164)' },
  },
} as const

export type TaggedFloat = { text: string; kind: keyof typeof TAGGED_FLOAT.kinds | 'text'; color?: string }

export function taggedFloat(item: FloatText): TaggedFloat {
  if (item.tone === 'damage') {
    const n = /^-(\d+)$/.exec(item.text)
    if (n) return { text: `伤害 -${n[1]}`, kind: 'damage', color: TAGGED_FLOAT.kinds.damage.color }
  }
  if (item.tone === 'heal') {
    const n = /^\+(\d+)$/.exec(item.text)
    if (n) return { text: `治疗 +${n[1]}`, kind: 'heal', color: TAGGED_FLOAT.kinds.heal.color }
  }
  if (item.tone === 'shield') {
    const n = /^盾(\d+)$/.exec(item.text)
    if (n) return { text: `护盾 +${n[1]}`, kind: 'shield_gain', color: TAGGED_FLOAT.kinds.shield_gain.color }
    const lost = /^-(\d+)$/.exec(item.text)
    if (lost) return { text: `护盾 -${lost[1]}`, kind: 'shield_loss', color: TAGGED_FLOAT.kinds.shield_loss.color }
  }
  return { text: item.text, kind: 'text' }
}
