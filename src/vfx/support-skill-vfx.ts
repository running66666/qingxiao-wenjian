import { vfxAnchors } from './vfx-specs'
import { ACTION_WINDOW_MS } from './presentation-timing'
import { VFX_FOUR_BASE, VFX_FOUR_TICKS, vfxFourTick } from './vfx-four-2s'
import { vfxTables } from './vfx-specs'
import { CARD_SLOTS } from '../vendor/ui/battle-page-layout'
import type { CardSlot } from '../vendor/ui/battle-page-layout'
import type { BattleState } from '../vendor/types'
import type { SupportVisualEvent } from '../vendor/logic/support-vfx-events'
export const SUPPORT_VFX_VERSION='heal-shield-normalized-2s-r1'
export const SUPPORT_FRAME_MS=ACTION_WINDOW_MS/VFX_FOUR_TICKS
export const SUPPORT_TICKS=VFX_FOUR_TICKS
export const SUPPORT_DURATION_MS=ACTION_WINDOW_MS
export const SUPPORT_BASE=VFX_FOUR_BASE+'support/'
export const SUPPORT_FRAME_URLS=['huichun-cast','huichun-heal-contact','huichun-heal-peak','huichun-heal-scatter','tiebi-cast','tiebi-shield-arc'].map(n=>SUPPORT_BASE+n+'-512.png')
export function supportTick(elapsed:number,speed:number){return vfxFourTick(elapsed,speed)}
export type SupportPart={uid:string;role:'cast'|'heal'|'shield';asset:string;x:number;y:number;size:number;opacity:number;slotId:string}
function slotFor(battle:BattleState,uid:string){const unit=battle.units.find(u=>u.uid===uid&&u.onField);return unit?CARD_SLOTS.find(s=>s.side===unit.side&&s.position===unit.position):undefined}
// Approved anchors are chest/shoulder offsets relative to the portrait-well centre,
// NOT the fixture's A1/A2/A3 coordinates. Keep shield opening upright on either side.
function anchor(slot:CardSlot,profile:'SU'|'LING'|'TIE'){
 const anchors=vfxAnchors(); if(!anchors) return {x:slot.portrait.x+slot.portrait.w/2,y:slot.portrait.y+slot.portrait.h/2,scale:slot.w/150}
 const ref=anchors[profile],scale=slot.w/150
 return {x:slot.portrait.x+slot.portrait.w/2+(ref.center[0]!-(ref.well[0]!+ref.well[2]!)/2)*scale,
 y:slot.portrait.y+slot.portrait.h/2+(ref.center[1]!-(ref.well[1]!+ref.well[3]!)/2)*scale,scale}
}
export function supportParts(event:SupportVisualEvent,tick:number,battle:BattleState):SupportPart[]{
 if(tick<0||tick>=SUPPORT_TICKS)return []
 const caster=slotFor(battle,event.casterUid),target=slotFor(battle,event.targetUid)
 if(!caster||!target)return []
 const parts:SupportPart[]=[]
 const add=(uid:string,role:SupportPart['role'],asset:string,d:number,a:number,slot:CardSlot,profile:'SU'|'LING'|'TIE')=>{
  if(d<=0||a<=0)return
  const p=anchor(slot,profile);parts.push({uid,role,asset,x:p.x,y:p.y,size:d*p.scale,opacity:a/255,slotId:slot.id})
 }
 const tables=vfxTables(); if(!tables) return parts
 if(event.skillId==='su-active'){
  const t=tables.huichun[tick]!
  add(event.casterUid,'cast','huichun-cast',t.cast_d,t.cast_a,caster,'SU')
  if(t.heal)add(event.targetUid,'heal',`huichun-heal-${t.heal}`,t.heal_d,t.heal_a,target,'LING')
 }else if(event.targetUid===event.casterUid){
  const t=tables.tiebi[tick]!
  add(event.casterUid,'cast','tiebi-cast',t.cast_d,t.cast_a,caster,'TIE')
  if(t.shield)add(event.casterUid,'shield','tiebi-shield-arc',t.sh_d,t.sh_a,caster,'TIE')
 }
 return parts
}
