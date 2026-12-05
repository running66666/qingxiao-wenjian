import { vfxJinniSpec } from './vfx-specs'
import type { BattleState } from '../vendor/types'
import type { JinniVisualEvent, ObservedSlot } from '../vendor/logic/jinni-vfx-events'
import { CARD_SLOTS } from '../vendor/ui/battle-page-layout'
export const JINNI_BASE='/art/approved/battle-vfx/jinni-batch4-r1/'
function spec(){return vfxJinniSpec()}
export type JinniPart={uid:string;role:'cast'|'hit';slotId:string;asset:string;x:number;y:number;size:number;opacity:number}
function actualSlot(battle:BattleState,uid:string,observed:ObservedSlot){
 // A killed unit may still receive its already-resolved hit. A reserve/moved/replacement must never impersonate that UID/well.
 const unit=battle.units.find(u=>u.uid===uid&&u.onField&&u.side===observed.side&&u.position===observed.position)
 return unit?CARD_SLOTS.find(s=>s.side===observed.side&&s.position===observed.position):undefined
}
export function jinniParts(events:readonly JinniVisualEvent[],tick:number,battle:BattleState):JinniPart[]{
 const current=spec()
 if(!current||tick<0||tick>=current.clearTick||!events.length)return []
 const first=events[0]!,row=(first.skillId==='jinni-active'?current.tables.liejia:current.tables.pojun)[tick]
 if(!row)return []
 const parts:JinniPart[]=[],asset=(key:string)=>((current.assets as Record<string,string>)[key])
 const add=(uid:string,observed:ObservedSlot,role:JinniPart['role'],key:unknown,d:unknown,alpha:unknown)=>{
  if(typeof key!=='string'||typeof d!=='number'||typeof alpha!=='number'||d<=0||alpha<=0)return
  const slot=actualSlot(battle,uid,observed),file=asset(key);if(!slot||!file)return
  const scale=slot.w/current.designCardWidth,offset=role==='hit'?current.targetOffset:key==='cast_gather'?current.gatherOffset:current.ringOffset
  parts.push({uid,role,slotId:slot.id,asset:file+'-512.png',x:slot.portrait.x+slot.portrait.w/2+offset[0]!*scale,y:slot.portrait.y+slot.portrait.h/2+offset[1]!*scale,size:d*scale,opacity:alpha/255})
 }
 add(first.casterUid,first.casterSlot,'cast',row[2],row[3],row[4])
 const seen=new Set<string>()
 for(const e of events){if(e.skillId!==first.skillId||e.casterUid!==first.casterUid||seen.has(e.targetUid))continue;seen.add(e.targetUid);add(e.targetUid,e.targetSlot,'hit',row[5],row[6],row[7])}
 return parts
}
