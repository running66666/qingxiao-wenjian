import { TEMPLATES, templateOf } from '../../data.ts'
import { isDispatched } from '../../logic/dispatch.ts'
import { currentTrialStage, formationCap, isOwned, trialBattleCap } from '../../logic/save.ts'
import { formationBondLines } from '../../logic/setup.ts'
import { STRATEGIES, SUB_CONDITIONS } from '../../types.ts'
import type { SaveData, Tactic } from '../../types.ts'
import specJson from './formation-r5-spec.json'
import r3Spec from './formation-bond-r3-spec.json'
import font from '../battle-cue-font-metrics.json'
export type Box=[number,number,number,number]
export type Pick={area:'field'|'bench';index:number}
export type TypePiece={role:string;text:string;x:number;baseline_y:number;size:number;tracking:number;color:number[];stroke:number;stroke_fill:number[];offset_y:number;digit_offset_y:number}
const styles={...specJson.records,...r3Spec.records} as Record<string,Omit<TypePiece,'text'>>
export const FORMATION_SLOTS=[...specJson.slots.field_wells,...specJson.slots.bench_wells]
export function nativeRound(n:number){const f=Math.floor(n);return n-f===.5?(f%2===0?f:f+1):Math.round(n)}
export function formationWidth(text:string,size:number,tracking=0){const glyphs=font.glyphs as Record<string,number[]>;return nativeRound(Array.from(text).reduce((sum,c)=>sum+(glyphs[String(c.codePointAt(0))]?.[0]??font.missing[0]!)*size/font.unitsPerEm,0)+Math.max(0,Array.from(text).length-1)*tracking)}
export function formationWrap(text:string,size:number,tracking:number,width:number){
 const chars=Array.from(text),lines:string[]=[];let i=0
 while(i<chars.length){let j=i+1,period:number|undefined,comma:number|undefined
  while(j<=chars.length&&formationWidth(chars.slice(i,j).join(''),size,tracking)<=width){if(chars[j-1]==='。')period=j;else if('，。、；： '.includes(chars[j-1]!))comma=j;j++}
  if(j<=chars.length){j=period??comma??(j>i+1?j-1:j);if(j<chars.length&&'，。、；： '.includes(chars[j]!))j++}else j=chars.length
  lines.push(chars.slice(i,j).join('').trimEnd());i=j
 }return lines.filter(Boolean)
}
export const FORMATION_BOND_R3=r3Spec
const SHIFT=r3Spec.aux_shift
const DESIGN_W=720
const PREVIEW_S=DESIGN_W/430
const PLAQUE_ASPECT=127/640
const TAB_TOP=1165
const CABINET_SRC_H=1240
const CABINET_GAP=8
const CABINET_DST_H=TAB_TOP-CABINET_GAP
const COACH_HOLE_PAD=6*PREVIEW_S
/** 确认步只停在顶部选人页：确认钮落在底栏之上，不把整页滚到缘法大板。 */
export function confirmFormationGuideScroll(){
 const tipH=394*PREVIEW_S*PLAQUE_ASPECT
 const gap=32*PREVIEW_S
 const btnBot=TAB_TOP-COACH_HOLE_PAD-COACH_HOLE_PAD-1
 const btnTop=btnBot-80
 const plaqueTop=btnTop-gap-tipH
 return Math.max(0,Math.round(CABINET_DST_H-plaqueTop))
}
export function confirmFormationPageBox():Box{
 const scroll=confirmFormationGuideScroll()
 const btnBot=TAB_TOP-COACH_HOLE_PAD-COACH_HOLE_PAD-1
 const btnTop=btnBot-80
 const unscaled=CABINET_SRC_H-CABINET_DST_H
 const y0=Math.round(btnTop+scroll+unscaled)
 return [220,y0,500,y0+80]
}
const HELP_TEXT=r3Spec.help_text
const HINT_LINES=['空位：先点站位，再点下方未上阵的人。','已上阵：点开后可选下阵、更换或战术。','点另一个站位可换位置。超出上限无法再放入。']
const HINT_BASELINES=[1776,1804,1832] as number[]
const TACTIC_HINT_LINES=r3Spec.tactic_hint_lines as string[]
export function layoutFormationBondBoard(lines:string[]){
 const size=22,tracking=1,width=r3Spec.board.max_width,leading=r3Spec.board.leading,gap=r3Spec.board.paragraph_gap,first=r3Spec.board.first_baseline_local,bottom=r3Spec.board.text_well_local[3]
 const out:{text:string;baseline_local:number}[]=[];let y=first,overflow=false
 for(let p=0;p<lines.length;p++){
  const rows=formationWrap(lines[p]!,size,tracking,width)
  for(const row of rows){if(y>=bottom){overflow=true;break}out.push({text:row,baseline_local:y});y+=leading}
  if(overflow)break
  if(p<lines.length-1)y+=gap
 }
 return {lines:out,overflow}
}
export type ArtPiece={key:string;file:string;box:Box;native?:[number,number];inset?:number;dark?:boolean;base?:string}
export type PortraitPiece={key:string;id:string;box:Box}
export type FormationAction={key:string;label:string;box:Box;disabled?:boolean;pressed?:boolean;kind:'slot'|'tray'|'recommend'|'confirm'|'up'|'down'|'strategy'|'sub';pick?:Pick;id?:string;index?:number;value?:string}
export function formationModel(save:SaveData,pick:Pick){
 const types:TypePiece[]=[],art:ArtPiece[]=[],portraits:PortraitPiece[]=[],actions:FormationAction[]=[]
 const text=(role:string,value:string,options:{box?:Box;y?:number;x?:number;dy?:number}={})=>{
  const s=styles[role]!;const box=options.box;const t:TypePiece={...s,role,text:value,x:options.x??(box?nativeRound((box[0]+box[2]-formationWidth(value,s.size,s.tracking))/2):s.x),baseline_y:(options.y??s.baseline_y)+(options.dy??0)};types.push(t);return t
 }
 const piece=(key:string,file:string,box:Box,other:Partial<ArtPiece>={})=>art.push({key,file,box,...other})
 const action=(a:FormationAction)=>{actions.push(a)}
 const centered=(role:string,value:string,box:Box,baseline:number)=>text(role,value,{box,y:baseline})
 const wrapped=(role:string,value:string,box:Box,leading:number,left=false,yStart?:number)=>{
  const s=styles[role]!,lines=formationWrap(value,s.size,s.tracking,box[2]-box[0]);const y=yStart??nativeRound((box[1]+box[3]-(leading*(lines.length-1)+s.size))/2+s.size*.8)
  lines.forEach((line,i)=>text(role,line,{...(left?{x:box[0]}:{box}),y:y+i*leading}));return lines
 }
 text('chip','敌方方向 ↑');text('bond-title','当前缘法')
 const stage=currentTrialStage(save),pageCap=formationCap(save),battleCap=trialBattleCap(save,stage)
 const canDeployXs=[90,308,526] as const
 for(const slot of FORMATION_SLOTS){
  const area=slot.area as Pick['area'],well=slot.well as Box,label=specJson.slots.label_boxes[slot.id as keyof typeof specJson.slots.label_boxes] as Box,id=save[area][slot.index]??null
  text('label-'+slot.id,slot.label)
  if(id){portraits.push({key:slot.id,id,box:well});centered('unit-name-field-0',templateOf(id).name,[well[0],well[3]-36,well[2],well[3]-4],nativeRound(well[3]-36+32*.7))}
  else {
   centered(area==='field'?'empty-field-4':'empty-bench-0','空位',well,nativeRound(well[1]+(well[3]-well[1])*.55))
   const deployable=area==='field'?slot.index<pageCap.field:slot.index<pageCap.bench
   if(deployable){
    const y=area==='field'?(slot.index<3?372:719):1010
    const color=area==='field'?[32,24,18,255]:[240,212,162,255]
    const stroke=area==='field'?0.2:0.8
    const stroke_fill=area==='field'?[32,24,18,255]:[186,148,88,255]
    types.push({role:area==='field'?'can-deploy-field':'can-deploy-bench',text:'（可上阵）',x:canDeployXs[slot.index%3]!,baseline_y:y,size:22,tracking:2,color,stroke,stroke_fill,offset_y:0,digit_offset_y:0})
   }
  }
  const col=slot.index%3
  const destY=area==='field'?well[1]-38:885, destX=area==='field'?well[0]-35:51+col*218
  const hit:Box=area==='field'?[destX,destY,destX+209,label[3]]:[destX,destY,destX+189,label[3]]
  action({key:slot.id,label:`${slot.label}，${id?templateOf(id).name:'空位'}`,box:hit,kind:'slot',pick:{area,index:slot.index},pressed:pick.area===area&&pick.index===slot.index})
 }
 const selectedId=save[pick.area][pick.index]??null,col=pick.index%3
 const selected=FORMATION_SLOTS.find(s=>s.area===pick.area&&s.index===pick.index)!
 const selectedWell=selected.well as Box
 const origin=pick.area==='field'?[selectedWell[0]-55,selectedWell[1]-58]:[31+col*218,865]
 piece('selection',`components/select-frame-${pick.area}.png`,[origin[0]!,origin[1]!,origin[0]!+(pick.area==='field'?249:229),origin[1]!+(pick.area==='field'?325:224)])
 const bondLines=formationBondLines(save),bondCount=bondLines.length
 const bondValue=bondCount?`${bondCount} 条`:'此阵还没有缘法'
 const status=text('bond-current',bondValue,{x:nativeRound(364-formationWidth(bondValue,24,4)/2),y:1205})
 status.size=24
 status.tracking=4
 let bondBoardOverflow=false
 if(save.guideStep!=='formation'){
  const hint='下滑查看详情'
  const hintT=text('tactic-hint:0',hint,{x:nativeRound(364-formationWidth(hint,18,2)/2),y:1233})
  hintT.size=18
  hintT.tracking=2
  const boardBox=r3Spec.board.box as Box
  piece('current-bonds-board',r3Spec.board.file,boardBox,{base:r3Spec.board.base})
  text('bond-board-title','当前缘法',{box:boardBox,y:boardBox[1]+r3Spec.board.title_baseline_local})
  const boardType=layoutFormationBondBoard(bondLines)
  for(const line of boardType.lines)text('bond-board-body',line.text,{x:boardBox[0]+r3Spec.board.body_left_local,y:boardBox[1]+line.baseline_local})
  bondBoardOverflow=boardType.overflow
 }
 const capLine=battleCap.bench===0?`下一场「${stage.name}」最多上场 ${battleCap.field} 人，不设替补。可少带，空位也能出战，至少一人上场即可。`:`下一场「${stage.name}」最多上场 ${battleCap.field} 人、替补 ${battleCap.bench} 人。可少带，空位也能出战，至少一人上场即可。`
 let extra=0
 if(save.guideStep==='formation'){
  const box=confirmFormationPageBox()
  const mid=Math.round((box[1]+box[3])/2+8)
  piece('confirm','components/button-primary-empty.png',box);centered('btn-recommend','确认这套开场阵容',box,mid);action({key:'confirm-formation',kind:'confirm',label:'确认这套开场阵容',box});extra=Math.max(extra,box[3]+24+28-HINT_BASELINES[0]!)
 }
 const warnings:string[]=[]
 if(save.field.filter(Boolean).length>battleCap.field)warnings.push('上场人数已超过本关上限，请先撤下多余的人，否则无法出战这一场。')
 if(save.bench.filter(Boolean).length>battleCap.bench)warnings.push(battleCap.bench===0?'本关不设替补，请先撤下替补席上的人。':'替补人数已超过本关上限，请先撤下多余的人。')
 for(const line of warnings){const lines=wrapped('hint:0',line,[128,1690+extra,672,1786+extra],28,true,1712+extra);extra+=lines.length*28+16}
 HINT_LINES.forEach((line,i)=>text('hint:0',line,{x:128,y:HINT_BASELINES[i]!+extra}))
 const helpY=1868+extra
 const helpLines=formationWrap(HELP_TEXT,22,1,568)
 piece('help-0','components/plaque-bond-help-empty.png',[40,helpY,680,helpY+127])
 const helpTop=nativeRound((helpY+10+helpY+117-(28*(helpLines.length-1)+22))/2+22*.8)
 helpLines.forEach((v,j)=>centered('bond-howto:0',v,[76,helpY+10,644,helpY+117],helpTop+j*28))
 const helpEnd=helpY+145
 const tactic=selectedId?(save.tactics[selectedId]??{priority:[...templateOf(selectedId).priority],strategy:templateOf(selectedId).strategy,sub:templateOf(selectedId).sub}):null
 const waitY=helpEnd,placed=new Set([...save.field,...save.bench].filter(Boolean)),waiting=TEMPLATES.filter(t=>isOwned(save,t.id)&&!placed.has(t.id)),rows=Math.ceil(waiting.length/3),waitHeight=waiting.length?48+rows*308+Math.max(0,rows-1)*16+20:112
 piece('waiting',waiting.length?'components/card-waiting-empty.png':'components/waiting-empty-panel.png',[40,waitY,680,waitY+waitHeight],waiting.length?{native:[640,376],inset:47}:{})
 centered('h2-waiting','未上阵',[40,waitY+28,680,waitY+64],waitY+53)
 if(!waiting.length)centered('waiting-empty','人人都已入阵。',[60,waitY+49,660,waitY+113],waitY+84)
 for(const [i,t] of waiting.entries()){
  const x=44+(i%3)*216,y=waitY+48+Math.floor(i/3)*324,box:Box=[x,y,x+200,y+308],busy=isDispatched(save,t.id)
  piece('tray-'+t.id,'components/tray-card-empty.png',box);portraits.push({key:'tray-'+t.id,id:t.id,box:[x+16,y+16,x+184,y+240]});centered('tray-name',t.name,[x+8,y+244,x+192,y+272],y+262);centered('tray-sect',busy?'派遣中':t.kind==='disciple'?t.sect??'':`${t.root}行`,[x+8,y+270,x+192,y+300],y+286)
  action({key:'tray-'+t.id,kind:'tray',id:t.id,label:`${t.name}，${busy?'派遣中':t.kind==='disciple'?t.sect:`${t.root}行`}`,box,disabled:busy})
 }
 const tail=waitY+waitHeight+20,height=tail<=2145?2145:Math.ceil(tail/8)*8
 return {height,pick,selectedId,tactic,types,art,portraits,actions,cap:pageCap,capLine,bondLines,bondValue,bondCount,bondBoardOverflow,warnings,waiting:waiting.map(t=>t.id),waitY,waitHeight}
}
const TACTIC_CARD_Y=251
export function tacticEditorModel(save:SaveData,selectedId:string,tacticY=TACTIC_CARD_Y){
 const types:TypePiece[]=[],art:ArtPiece[]=[],actions:FormationAction[]=[]
 const text=(role:string,value:string,options:{box?:Box;y?:number;x?:number;dy?:number}={})=>{
  const s=styles[role]!;const box=options.box;const t:TypePiece={...s,role,text:value,x:options.x??(box?nativeRound((box[0]+box[2]-formationWidth(value,s.size,s.tracking))/2):s.x),baseline_y:(options.y??s.baseline_y)+(options.dy??0)};types.push(t);return t
 }
 const piece=(key:string,file:string,box:Box,other:Partial<ArtPiece>={})=>art.push({key,file,box,...other})
 const action=(a:FormationAction)=>{actions.push(a)}
 const centered=(role:string,value:string,box:Box,baseline:number)=>text(role,value,{box,y:baseline})
 const wrapped=(role:string,value:string,box:Box,leading:number,left=false,yStart?:number)=>{
  const s=styles[role]!,lines=formationWrap(value,s.size,s.tracking,box[2]-box[0]);const y=yStart??nativeRound((box[1]+box[3]-(leading*(lines.length-1)+s.size))/2+s.size*.8)
  lines.forEach((line,i)=>text(role,line,{...(left?{x:box[0]}:{box}),y:y+i*leading}));return lines
 }
 const tactic=save.tactics[selectedId]??{priority:[...templateOf(selectedId).priority],strategy:templateOf(selectedId).strategy,sub:templateOf(selectedId).sub}
 const d=tacticY-1808,t=templateOf(selectedId),skills=tactic.priority.map(id=>t.skills.find(s=>s.id===id)).filter(s=>s&&s.slot!=='passive')
 piece('tactic','components/card-tactic-editor-empty.png',[40,tacticY,680,tacticY+778]);centered('tactic-title',`${t.name}的战术`,[68,tacticY+22,652,tacticY+62],1858+d)
 TACTIC_HINT_LINES.forEach((line,i)=>text('tactic-hint:0',line,{x:128,y:1892+d+i*24}))
 text('h3-order','出手顺序',{dy:d})
 skills.forEach((skill,i)=>{
  text('skill-0',`${i+1}. ${skill!.name}`,{x:120,y:2014+d+i*68})
  for(const kind of ['up','down'] as const){const disabled=kind==='up'?i===0:i===skills.length-1,x=kind==='up'?370:516,box:Box=[x,1976+d+i*68,x+136,2036+d+i*68];piece(`${kind}-${i}`,disabled?'components/button-back-disabled.png':'components/button-back-empty.png',box);centered(disabled?'btn-up-0':'btn-down-0',kind==='up'?'上移':'下移',box,2012+d+i*68);action({key:`${kind}-${i}`,kind,index:i,label:`${kind==='up'?'上移':'下移'}${skill!.name}`,box,disabled})}
 })
 text('h3-strategy','索敌',{dy:d});text('h3-sub','自动换人',{dy:d})
 for(const [kind,values,y] of [['strategy',STRATEGIES,2214],['sub',SUB_CONDITIONS,2386]] as const)values.forEach((value,i)=>{
  const x=152+(i%2)*216,top=y+d+Math.floor(i/2)*70,box:Box=[x,top,x+200,top+60],pressed=tactic[kind]===value
  const file=kind==='strategy'?'components/chip-enemy-dir-empty.png':'components/button-small-empty.png'
  piece(`${kind}-${i}`,file,box);if(pressed)piece(`${kind}-${i}-on`,'components/choice-on-frame.png',box)
  centered(kind==='strategy'?'strategy-残血优先':'sub-气血低于三成',value,box,top+36);action({key:`${kind}-${i}`,kind,value,label:value,box,pressed})
 })
 wrapped('tactic-foot:0','倒下的人若还有替补，会自动补上，不占手动换人次数。',[68,2526+d,652,2568+d],24,true,2542+d)
 return {types,art,actions,tactic,selectedId,name:t.name,card:[40,tacticY,680,tacticY+778] as Box}
}
export function movedTactic(tactic:Tactic,index:number,direction:-1|1):Tactic|null {const priority=[...tactic.priority],target=index+direction;if(target<0||target>=priority.length)return null;const [id]=priority.splice(index,1);if(!id)return null;priority.splice(target,0,id);return {...tactic,priority}}
