import type { Combatant } from '../vendor/types'
import type { ActionClock } from './presentation-timing'
import { reachedAt, releaseAt } from './presentation-timing'

const GOLD_ONLY_SKILLS = new Set(['deer-active', 'deer-ult', 'gui-active', 'gui-ult', 'xiong-active', 'xiong-ult', 'li-active', 'li-ult', 'ao-active', 'ao-ult', 'shishi-active', 'shishi-ult', 'quan-active', 'quan-ult'])
const RED_ONLY_NO_PURPLE_SKILLS = new Set([
  'yan-active', 'yan-ult', 'jiao-active', 'jiao-ult', 'luan-active', 'luan-ult',
  'diao-active', 'diao-ult', 'xi-active', 'xi-ult', 'xie-active', 'xie-ult',
  'mang-active', 'mang-ult', 'yuan-active', 'yuan-ult',
  'shuang-active', 'shuang-ult', 'fen-active', 'fen-ult',
  'niu-active', 'niu-ult',
  'ya-active', 'ya-ult', 'e-active', 'e-ult', 'xiang-active', 'xiang-ult',
])

export function hitGlowKind(clock: ActionClock | undefined, unit: Combatant): 'red' | 'purple' | null {
  const action = clock?.action
  if (!clock || !action || !unit.onField || !reachedAt(clock.progress, releaseAt(action))) return null
  if (action.skillId && GOLD_ONLY_SKILLS.has(action.skillId)) return null
  const lost = action.steps.some(s => s.targetUid === unit.uid && s.kind === 'damage' && ((s.outcome?.dealt ?? 0) > 0 || (s.outcome?.absorbed ?? 0) > 0))
    || action.after.floats.some(f => f.uid === unit.uid && (f.tone === 'damage' || (f.tone === 'shield' && /^-/.test(f.text))))
    || (action.before.units.find(u => u.uid === unit.uid)?.shield ?? 0) > (action.after.units.find(u => u.uid === unit.uid)?.shield ?? 0)
    || (action.before.units.find(u => u.uid === unit.uid)?.hp ?? 0) > (action.after.units.find(u => u.uid === unit.uid)?.hp ?? 0)
  if (lost) return 'red'
  if (action.skillId && RED_ONLY_NO_PURPLE_SKILLS.has(action.skillId)) return null
  const debuff = (action.cues ?? []).some(c => c.targetUid === unit.uid && (c.kind === 'stun' || c.kind === 'silence' || c.kind === 'slow'))
  return debuff ? 'purple' : null
}
