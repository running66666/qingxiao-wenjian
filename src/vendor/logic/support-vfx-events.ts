import type { BattleState } from '../types.ts'
export type SupportSkillId='su-active'|'tie-active'
export type SupportVisualEvent={id:string;skillId:SupportSkillId;casterUid:string;targetUid:string}
// Observational UI metadata only. Weak keys never enter BattleState, clones, saves,
// hashes, RNG, settlement or audio events. Publish only already-resolved targets.
const published=new WeakMap<BattleState,readonly SupportVisualEvent[]>()
const EMPTY:readonly SupportVisualEvent[]=Object.freeze([])
export function supportVisualEventsFor(state:BattleState){return published.get(state)??EMPTY}
export function publishSupportVisual(state:BattleState,skillId:string,casterUid:string,targetUids:readonly string[]){
  if(skillId!=='su-active'&&skillId!=='tie-active')return
  const caster=state.units.find(u=>u.uid===casterUid)
  if(caster?.templateId!==(skillId==='su-active'?'su-wanqing':'tie-wushuang'))return
  const targets=skillId==='tie-active'?targetUids.filter(uid=>uid===casterUid):targetUids
  const events=targets.map(targetUid=>Object.freeze({id:`${state.beat}:${state.sfxSeq}:${skillId}:${casterUid}:${targetUid}`,skillId,casterUid,targetUid}))
  if(events.length)published.set(state,Object.freeze([...supportVisualEventsFor(state),...events]))
}
