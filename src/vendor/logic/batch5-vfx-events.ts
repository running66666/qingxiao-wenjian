import type { BattleState, Combatant, RuntimeSkill } from '../types.ts'
export type Batch5SkillId = 'shen-active' | 'shen-ult' | 'tie-ult' | 'su-ult'
export type ObservedSlot = Readonly<{ side: Combatant['side']; position: number }>
export type Batch5VisualEvent = Readonly<{
  id: string
  skillId: Batch5SkillId
  casterUid: string
  targetUid: string
  casterSlot: ObservedSlot
  targetSlot: ObservedSlot
}>
export const BATCH5_HIT_TICK: Record<Batch5SkillId, number> = {
  'shen-active': 3,
  'shen-ult': 4,
  'tie-ult': 2,
  'su-ult': 2,
}
const ACTOR: Record<Batch5SkillId, string> = {
  'shen-active': 'shen-wuya',
  'shen-ult': 'shen-wuya',
  'tie-ult': 'tie-wushuang',
  'su-ult': 'su-wanqing',
}
const published = new WeakMap<BattleState, readonly Batch5VisualEvent[]>()
const EMPTY: readonly Batch5VisualEvent[] = Object.freeze([])
export const batch5VisualEventsFor = (state: BattleState) => published.get(state) ?? EMPTY
export function isBatch5SkillId(id: string): id is Batch5SkillId {
  return id === 'shen-active' || id === 'shen-ult' || id === 'tie-ult' || id === 'su-ult'
}
function slot(u: Combatant): ObservedSlot { return Object.freeze({ side: u.side, position: u.position }) }
function append(state: BattleState, actor: Combatant, skillId: Batch5SkillId, target: Combatant) {
  const old = batch5VisualEventsFor(state)
  const event = Object.freeze({
    id: `${state.beat}:batch5:${old.length}`,
    skillId, casterUid: actor.uid, targetUid: target.uid,
    casterSlot: slot(actor), targetSlot: slot(target),
  })
  published.set(state, Object.freeze([...old, event]))
}
/** After the real target-loop alive check, before mutations. No second selection/RNG. */
export function observeBatch5Target(state: BattleState, actor: Combatant, skill: RuntimeSkill, target: Combatant) {
  if (!isBatch5SkillId(skill.id) || actor.templateId !== ACTOR[skill.id]) return
  if (skill.id === 'shen-active' || skill.id === 'shen-ult') {
    if (!actor.onField || !actor.alive || !target.onField || !target.alive || target.side === actor.side) return
    append(state, actor, skill.id, target)
  }
}
/** After the real heal/shield target list is resolved, before mutations. */
export function publishBatch5Support(state: BattleState, actor: Combatant, skill: RuntimeSkill, targets: readonly Combatant[]) {
  if (!isBatch5SkillId(skill.id) || (skill.id !== 'tie-ult' && skill.id !== 'su-ult')) return
  if (actor.templateId !== ACTOR[skill.id] || !actor.onField || !actor.alive) return
  for (const target of targets) {
    if (!target?.onField || !target.alive || target.side !== actor.side) continue
    append(state, actor, skill.id, target)
  }
}
