import type { BattleState, Combatant, FloatText, LogLine } from '../vendor/types'
import { presentationTraceFor } from '../vendor/logic/presentation-trace'
import type { PresentationTrace, VisualSnapshot } from '../vendor/logic/presentation-trace'
import { ACTION_GAP_MS, ACTION_WINDOW_MS, cueAt, stepAt, reachedAt } from './presentation-timing'
import type { ActionClock } from './presentation-timing'
function cuePayloadKey(state: BattleState): string {
  const events = state.sfxEvents.map(cue => `${cue.id}:${cue.sfx}:${cue.skillId}:${cue.source}`).join(',')
  return `${state.seed}|${state.beat}|${state.sfxSeq}|${events}`
}
export type PresentationFrame = { battle: BattleState; clock: ActionClock; epoch: number
  phase: 'playing' | 'clearing' | 'gap' | 'idle'; busy: boolean; actionId: string | null }

// Presentation owns time/snapshots only. Never calls advance, computes damage or writes saves.
export class PresentationPlayer {
  epoch = 0
  phase: PresentationFrame['phase'] = 'idle'
  private authority: BattleState
  private trace?: PresentationTrace
  private index = 0
  private gapElapsed = 0
  private elapsed = 0
  private lastTime = 0
  private speed: 1 | 2 | 4 = 1
  private seenCues = new Set<number>()
  // Cue ids are allocated from BattleState.sfxSeq, which restarts on a new battle.
  // Dedup is namespaced: monotonic continuation and same-payload reloads keep seen ids;
  // a restarted sequence (new battle / reset-to-before) opens a new namespace.
  // Never clear on every load — that would replay the same fight's cues.
  private allocatedSeq = 0
  private boundPayload: string | null = null
  private pendingCues: BattleState['sfxEvents'] = []
  private unitOverrides = new Map<string, Partial<Combatant>>()
  private externalLogs: LogLine[] = []
  private externalFloats: FloatText[] | null = null
  constructor(state: BattleState) { this.authority = state }
  get busy() { return this.phase !== 'idle' }
  get currentAction() { return this.trace?.actions[this.index] }
  load(state: BattleState, now: number, speed: 1 | 2 | 4) {
    const trace = presentationTraceFor(state)
    if (!trace) { this.observeExternal(state); return }
    this.bindCueNamespace(state, false)
    this.epoch++; this.authority = state; this.trace = trace; this.index = 0
    this.gapElapsed = 0; this.elapsed = 0; this.lastTime = now; this.speed = speed; this.phase = trace.actions.length ? 'playing' : 'idle'
    this.unitOverrides.clear(); this.externalLogs = []; this.externalFloats = null; this.pendingCues = []
    this.collectDueCues()
  }
  // Mid-action control commands still commit immediately to original authority. Only the
  // fields actually changed by that command override queued snapshots (never final HP wholesale).
  observeExternal(state: BattleState) {
    const old = this.authority
    for (const unit of state.units) {
      const prev = old.units.find(u => u.uid === unit.uid)
      if (!prev) continue
      const patch: Partial<Combatant> = this.unitOverrides.get(unit.uid) ?? {}
      for (const key of Object.keys(unit) as (keyof Combatant)[]) {
        if (JSON.stringify(prev[key]) !== JSON.stringify(unit[key])) Object.assign(patch, { [key]: unit[key] })
      }
      this.unitOverrides.set(unit.uid, patch)
    }
    this.externalLogs.push(...state.log.filter(l => !old.log.some(x => x.id === l.id)))
    if (JSON.stringify(state.floats) !== JSON.stringify(old.floats)) this.externalFloats = state.floats
    this.authority = state
  }
  tick(now: number, epoch = this.epoch) {
    if (epoch !== this.epoch) return
    if (this.phase === 'gap') {
      this.gapElapsed = Math.min(ACTION_GAP_MS, this.gapElapsed + Math.max(0, now - this.lastTime) * this.speed)
      this.lastTime = now
      if (reachedAt(this.gapElapsed / ACTION_GAP_MS, 1)) this.nextAction(now)
      return
    }
    if (this.phase !== 'playing') return
    this.elapsed = Math.min(ACTION_WINDOW_MS, this.elapsed + Math.max(0, now - this.lastTime) * this.speed)
    this.lastTime = now
    if (reachedAt(this.elapsed / ACTION_WINDOW_MS, 1)) this.elapsed = ACTION_WINDOW_MS
    this.collectDueCues()
    if (this.elapsed >= ACTION_WINDOW_MS) this.phase = 'clearing'
  }
  private collectDueCues() {
    const a = this.currentAction
    if (!a) return
    for (const cue of a.sfx) {
      if (reachedAt(this.elapsed / ACTION_WINDOW_MS, cueAt(a, cue, this.speed)) && !this.seenCues.has(cue.id)) {
        this.seenCues.add(cue.id); this.pendingCues.push(cue)
      }
    }
  }
  setSpeed(speed: 1 | 2 | 4, now: number) {
    this.tick(now) // Commit old-rate elapsed once. Never multiply the entire past by new rate.
    this.speed = speed; this.lastTime = now
  }
  // Keep elapsed frozen across a pause; do not count paused time as playback.
  hold(now: number) {
    this.lastTime = now
  }
  // Begin the empty interval ONLY after the host's committed-clear paint barrier.
  // Keep the previous snapshot/index throughout the gap; never pre-light the next caster.
  acknowledgeClear(now: number, epoch = this.epoch) {
    if (epoch !== this.epoch || this.phase !== 'clearing') return
    this.externalFloats = null
    if (this.trace?.actions[this.index + 1] || this.authority.phase !== 'ended') {
      this.phase = 'gap'; this.gapElapsed = 0; this.lastTime = now
    } else this.nextAction(now) // No unnecessary 600ms after the final settlement action.
  }
  private nextAction(now: number) {
    this.index++; this.elapsed = 0; this.lastTime = now
    if (this.currentAction) { this.phase = 'playing'; this.collectDueCues() }
    else { this.phase = 'idle'; this.trace = undefined; this.epoch++ }
  }
  cancelTo(state: BattleState) {
    this.bindCueNamespace(state, true)
    this.epoch++; this.authority = state; this.trace = undefined; this.phase = 'idle'; this.pendingCues = []
    this.unitOverrides.clear(); this.externalLogs = []; this.externalFloats = null
  }
  private bindCueNamespace(state: BattleState, markAllSeen: boolean) {
    const payload = cuePayloadKey(state)
    const ids = state.sfxEvents.map(cue => cue.id)
    const isRepeat = this.boundPayload !== null && payload === this.boundPayload
    const isContinuation = ids.every(id => id > this.allocatedSeq) && state.sfxSeq >= this.allocatedSeq
    if (!isRepeat && !isContinuation) {
      this.seenCues.clear()
      this.allocatedSeq = 0
    }
    if (markAllSeen) {
      for (const cue of state.sfxEvents) this.seenCues.add(cue.id)
    }
    this.allocatedSeq = Math.max(this.allocatedSeq, state.sfxSeq)
    this.boundPayload = payload
  }
  takeCues() { const cues = this.pendingCues; this.pendingCues = []; return cues }
  frame(): PresentationFrame {
    const a = this.currentAction, progress = this.elapsed / ACTION_WINDOW_MS
    let snap: VisualSnapshot = this.authority
    if (a) {
      snap = a.before
      for (const step of a.steps) if (reachedAt(progress, stepAt(a, step))) snap = step.after
      if (!a.steps.length || reachedAt(progress, Math.max(...a.steps.map(s => stepAt(a, s))))) {
        if (reachedAt(progress, (a.steps.length ? Math.max(...a.steps.map(s => stepAt(a, s))) : .35))) snap = a.after
      }
    }
    const active = this.phase === 'playing' && progress < 1
    const clearAt = a && (a.slash.length || a.bite.length || a.support.length || a.jinni?.length || a.batch5?.length || a.approved?.length) ? 11 / 12 : .94
    const floats = active && !reachedAt(progress, clearAt) ? (this.externalFloats ?? snap.floats) : []
    const log = [...new Map([...snap.log, ...this.externalLogs].map(l => [l.id, l])).values()].sort((x, y) => x.id - y.id)
    const battle = { ...this.authority, ...snap, log, floats,
      actorUid: active ? a?.casterUid ?? snap.actorUid : null,
      units: snap.units.map(u => ({ ...u, ...this.unitOverrides.get(u.uid) })),
      basicSlashEvents: active ? a?.slash ?? [] : [], petBiteEvents: active ? a?.bite ?? [] : [], sfxEvents: [] }
    return { battle, clock: { key: `${this.epoch}:${a?.id ?? 'idle'}`, progress: active ? progress : 1, support: active ? a?.support ?? [] : [], action: active ? a : undefined },
      epoch: this.epoch, phase: this.phase, busy: this.busy, actionId: a?.id ?? null }
  }
}
