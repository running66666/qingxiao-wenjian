import type { BattleState, Combatant, RuntimeSkill } from '../types.ts'
export type JinniSkillId='jinni-active'|'jinni-ult'
export type ObservedSlot=Readonly<{side:Combatant['side'];position:number}>
export type JinniVisualEvent=Readonly<{id:string;skillId:JinniSkillId;casterUid:string;targetUid:string;casterSlot:ObservedSlot;targetSlot:ObservedSlot}>
const published=new WeakMap<BattleState,readonly JinniVisualEvent[]>()
const EMPTY:readonly JinniVisualEvent[]=Object.freeze([])
export const jinniVisualEventsFor=(state:BattleState)=>published.get(state)??EMPTY
/** Called only after the REAL target loop's alive check, before original mutations. No selection, RNG, state/log writes or guessed targets. */
export function observeJinniTarget(state:BattleState,actor:Combatant,skill:RuntimeSkill,target:Combatant){
 if(actor.templateId!=='pojun-jinni'||actor.kind!=='beast'||(skill.id!=='jinni-active'&&skill.id!=='jinni-ult'))return
 if(!actor.onField||!actor.alive||!target.onField||!target.alive||target.side===actor.side)return
 const slot=(u:Combatant):ObservedSlot=>Object.freeze({side:u.side,position:u.position})
 const old=jinniVisualEventsFor(state)
 const event=Object.freeze({id:`${state.beat}:jinni:${old.length}`,skillId:skill.id,casterUid:actor.uid,targetUid:target.uid,casterSlot:slot(actor),targetSlot:slot(target)})
 published.set(state,Object.freeze([...old,event]))
}
