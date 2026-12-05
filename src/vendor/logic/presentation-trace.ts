import { jinniVisualEventsFor } from './jinni-vfx-events.ts'
import type { JinniVisualEvent } from './jinni-vfx-events.ts'
import type { BattleState, Combatant, RuntimeSkill } from '../types.ts'
import { supportVisualEventsFor } from './support-vfx-events.ts'
import type { SupportVisualEvent } from './support-vfx-events.ts'
import { batch5VisualEventsFor } from './batch5-vfx-events.ts'
import type { Batch5VisualEvent } from './batch5-vfx-events.ts'
import { approvedVisualEventsFor } from './approved-vfx-events.ts'
import type { ApprovedVisualEvent } from './approved-vfx-events.ts'
import { deepClone } from '../../compat.ts'

// Observers only: none of this metadata is enumerable, cloned or saved with BattleState.
// Capture at the actual mutation sites; never run damage/selection/RNG a second time.
export type VisualSnapshot = Pick<BattleState, 'units' | 'floats' | 'log' | 'round' | 'actorUid'>
export type TraceStep = {
  seq: number; group: number; kind: 'damage' | 'heal' | 'shield' | 'swap' | 'feedback' | 'state'
  targetUid: string | null; before: VisualSnapshot; after: VisualSnapshot
  outcome?: { dealt: number; absorbed: number; killed: boolean }
}
export type TraceCueKind = 'critical' | 'combo' | 'shatter' | 'armorBreak' | 'burn' | 'stun' | 'silence' | 'slow' | 'cleanse' | 'taunt' | 'attackUp' | 'heal' | 'shield'
export type TraceCue = { kind: TraceCueKind; targetUid: string; group: number }
export type TraceAction = {
  id: string; parent: string | null; seq: number; kind: 'skill' | 'counter' | 'followup' | 'system'
  casterUid: string | null; skillId: string | null; before: VisualSnapshot; after: VisualSnapshot
  steps: TraceStep[]; slash: BattleState['basicSlashEvents']; bite: BattleState['petBiteEvents']
  jinni?: readonly JinniVisualEvent[]; batch5?: readonly Batch5VisualEvent[]; approved?: readonly ApprovedVisualEvent[]; support: readonly SupportVisualEvent[]; cues?: TraceCue[]; sfx: BattleState['sfxEvents']; closed: boolean
}
export type PresentationTrace = { beat: number; before: VisualSnapshot; after: VisualSnapshot; actions: TraceAction[] }
type Builder = { trace: PresentationTrace; current: TraceAction; root: TraceAction; seq: number; group: number
  offsets: Map<string, { floats: number; slash: number; bite: number; support: number; jinni: number; batch5: number; approved: number; sfx: number }> }
const builders = new WeakMap<BattleState, Builder>()
const traces = new WeakMap<BattleState, PresentationTrace>()
function copy<T>(v: T): T { return deepClone(v) }
function freeze<T>(v: T): T {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v)
    for (const x of Object.values(v)) freeze(x)
  }
  return v
}
function snapshot(state: BattleState, floats = 0): VisualSnapshot {
  return copy({ units: state.units, floats: state.floats.slice(floats), log: state.log, round: state.round, actorUid: state.actorUid })
}
function offset(state: BattleState) {
  return { floats: state.floats.length, slash: state.basicSlashEvents.length, bite: state.petBiteEvents.length,
    support: supportVisualEventsFor(state).length, jinni: jinniVisualEventsFor(state).length, batch5: batch5VisualEventsFor(state).length, approved: approvedVisualEventsFor(state).length, sfx: state.sfxEvents.length }
}
export function presentationTraceFor(state: BattleState): PresentationTrace | undefined { return traces.get(state) }
export function beginPresentationTrace(state: BattleState, previous: BattleState) {
  const before = snapshot(previous)
  before.floats = []
  const root: TraceAction = { id: `${state.beat + 1}:0`, parent: null, seq: 0, kind: 'system', casterUid: null,
    skillId: null, before, after: before, steps: [], slash: [], bite: [], support: [], cues: [], sfx: [], batch5: [], approved: [], closed: false }
  // advance clears these four arrays immediately; offsets must refer to that new beat.
  const trace = { beat: state.beat + 1, before, after: before, actions: [root] }
  builders.set(state, { trace, current: root, root, seq: 0, group: 0,
    offsets: new Map([[root.id, { floats: 0, slash: 0, bite: 0, support: 0, jinni: 0, batch5: 0, approved: 0, sfx: 0 }]]) })
}
export function beginPresentationAction(state: BattleState, actor: Combatant, skill: RuntimeSkill, kind: 'skill' | 'counter' | 'followup') {
  const b = builders.get(state)
  if (!b) return
  if (kind === 'skill' && b.root.kind === 'system' && !b.root.closed) {
    Object.assign(b.root, { kind, casterUid: actor.uid, skillId: skill.id })
    return
  }
  const seq = ++b.seq, before = snapshot(state, state.floats.length)
  const a: TraceAction = { id: `${b.trace.beat}:${seq}`, parent: b.root.id, seq, kind, casterUid: actor.uid,
    skillId: skill.id, before, after: before, steps: [], slash: [], bite: [], support: [], cues: [], sfx: [], batch5: [], approved: [], closed: false }
  b.trace.actions.push(a); b.current = a; b.group = 0; b.offsets.set(a.id, offset(state))
}
export function capturePresentationBefore(state: BattleState): VisualSnapshot | undefined {
  const b = builders.get(state)
  return b ? snapshot(state, b.offsets.get(b.current.id)!.floats) : undefined
}
export function recordPresentationImpact(state: BattleState, before: VisualSnapshot | undefined, kind: TraceStep['kind'], targetUid: string | null, outcome?: TraceStep['outcome']) {
  const b = builders.get(state)
  if (!b || !before) return
  const after = snapshot(state, b.offsets.get(b.current.id)!.floats)
  b.current.steps.push({ seq: ++b.seq, group: ++b.group, kind, targetUid, before, after, ...(outcome ? { outcome: copy(outcome) } : {}) })
}
/** Read-only semantic observation at the REAL successful execution branch. No RNG/state/log parsing. */
export function recordPresentationCue(state: BattleState, kind: TraceCueKind, targetUid: string, nextImpact = false) {
  const b = builders.get(state)
  if (!b || b.current.closed) return
  const cue = { kind, targetUid, group: Math.max(1, b.group + (nextImpact ? 1 : 0)) }
  const list = b.current.cues ?? (b.current.cues = [])
  if (!list.some(c => c.kind === kind && c.targetUid === targetUid && c.group === cue.group)) list.push(cue)
}
export function presentationCheckpoint(state: BattleState, targetUid: string | null = null) {
  const b = builders.get(state)
  if (!b) return
  const a = b.current, after = snapshot(state, b.offsets.get(a.id)!.floats)
  a.steps.push({ seq: ++b.seq, group: Math.max(1, b.group), kind: 'feedback', targetUid,
    before: (a.steps.length ? a.steps[a.steps.length - 1]!.after : a.before), after })
}
export function finishPresentationAction(state: BattleState) {
  const b = builders.get(state)
  if (!b || b.current.closed) return
  presentationCheckpoint(state)
  const a = b.current, o = b.offsets.get(a.id)!
  a.after = snapshot(state, o.floats)
  a.slash = copy(state.basicSlashEvents.slice(o.slash)); a.bite = copy(state.petBiteEvents.slice(o.bite))
  a.jinni = copy(jinniVisualEventsFor(state).slice(o.jinni));
  a.batch5 = copy(batch5VisualEventsFor(state).slice(o.batch5));
  a.approved = copy(approvedVisualEventsFor(state).slice(o.approved));
  a.support = copy(supportVisualEventsFor(state).slice(o.support)); a.sfx = copy(state.sfxEvents.slice(o.sfx))
  a.closed = true
}
export function finishPresentationTrace(state: BattleState) {
  const b = builders.get(state)
  if (!b) return
  finishPresentationAction(state)
  b.trace.after = snapshot(state)
  traces.set(state, freeze(b.trace)); builders.delete(state)
}
