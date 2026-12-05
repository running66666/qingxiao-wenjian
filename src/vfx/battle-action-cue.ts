import type { TraceAction, TraceCueKind } from '../vendor/logic/presentation-trace'
import type { ActionClock } from './presentation-timing'
import { releaseAt, reachedAt, stepAt } from './presentation-timing'
import { VFX_FOUR_CLEAR, VFX_FOUR_HIT } from './vfx-four-2s'
export const ACTOR_GLOW_ENVELOPE = [.85,1,1,1,1,1,1,.92,.62,.34,.14,0] as const
export const CUE_STYLE = { start:190, right:620, baseline:1244.5, fill:'#e0be76', strokeFill:'#aa8237', activeSize:34, activeTracking:10, ultimateSize:42, ultimateTracking:6, stroke:1.6, ultimateStroke:1.8 } as const
// Single-slot arbitration only. All simultaneous semantic facts stay in trace; no stacking or made-up sequence.
const WORDS: Record<TraceCueKind,string> = { critical:'会心',combo:'连击',shatter:'破盾',armorBreak:'破甲',burn:'灼烧',stun:'定身',silence:'封绝',slow:'迟滞',cleanse:'净化',taunt:'嘲讽',attackUp:'鼓舞',heal:'治疗',shield:'护盾' }
const PRIORITY: TraceCueKind[] = ['silence','cleanse','stun','heal','shield','shatter','critical','combo','armorBreak','burn','slow','taunt','attackUp']
export function traceCueAt(action:TraceAction, group:number) {
  const step=action.steps.find(s=>s.group===group && s.kind!=='feedback')??action.steps.find(s=>s.group===group)
  return step?stepAt(action,step):releaseAt(action)
}
export function actionCue(clock:ActionClock|undefined):{text:string;ultimate:boolean;source:string;simultaneous:string[]}|null {
  const a=clock?.action
  if(!clock||!a||reachedAt(clock.progress,VFX_FOUR_CLEAR)||!a.casterUid)return null
  const actor=a.before.units.find(u=>u.uid===a.casterUid)??a.after.units.find(u=>u.uid===a.casterUid)
  const skill=actor?.skills.find(s=>s.id===a.skillId)
  if(a.kind==='counter'||a.kind==='followup')return {text:a.kind==='counter'?'反击':'追击',ultimate:false,source:a.kind,simultaneous:[]}
  const hitAt=(a.approved?.length||a.batch5?.length||a.jinni?.length)?releaseAt(a):VFX_FOUR_HIT
  if(!reachedAt(clock.progress,hitAt)){
    return actor&&skill&&(skill.slot==='active'||skill.slot==='ultimate')?{text:`${actor.name}·${skill.name}`,ultimate:skill.slot==='ultimate',source:'cast',simultaneous:[]}:null
  }
  const eligible=(a.cues??[]).filter(c=>reachedAt(clock.progress,traceCueAt(a,c.group)))
  // 一剑千里 has no extra mechanism word; keep the real skill name until clear. No invented copy.
  if(!eligible.length){
    return actor&&skill&&skill.id==='shen-ult'?{text:`${actor.name}·${skill.name}`,ultimate:true,source:'cast',simultaneous:[]}:null
  }
  const latest=Math.max(...eligible.map(c=>traceCueAt(a,c.group)))
  const current=eligible.filter(c=>Math.abs(traceCueAt(a,c.group)-latest)<1e-10)
  const kind=PRIORITY.find(k=>current.some(c=>c.kind===k))!
  return {text:WORDS[kind],ultimate:false,source:kind,simultaneous:[...new Set(current.map(c=>c.kind))]}
}

type CueMetrics = { unitsPerEm: number; missing: number[]; glyphs: Record<string, number[]> }
let metrics: CueMetrics | null = null
export function setCueMetrics(next: CueMetrics | null) { metrics = next }
export function isCueMetricsReady() { return Boolean(metrics) }
export type CueGlyph = { ch: string; x: number }
export function cueBounds(text: string, size: number, tracking: number, stroke: number) {
  const table = metrics
  if (!table) return { left: 0, right: 0, top: 0, bottom: 0, glyphs: [] as CueGlyph[], missing: Array.from(text) }
  let x = 0, left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  const glyphs: CueGlyph[] = [], missing: string[] = []
  for (const ch of text) {
    const found = table.glyphs[String(ch.codePointAt(0))], m = found ?? table.missing, s = size / table.unitsPerEm
    if (!found) missing.push(ch)
    glyphs.push({ ch, x }); left = Math.min(left, x + m[1]! * s); right = Math.max(right, x + m[3]! * s)
    top = Math.min(top, -m[4]! * s); bottom = Math.max(bottom, -m[2]! * s); x += m[0]! * s + tracking
  }
  return { left: (Number.isFinite(left) ? left : 0) - stroke / 2, right: (Number.isFinite(right) ? right : 0) + stroke / 2, top: (Number.isFinite(top) ? top : 0) - stroke / 2, bottom: (Number.isFinite(bottom) ? bottom : 0) + stroke / 2, glyphs, missing }
}
export function layoutActionCue(text: string, ultimate = false) {
  if (!metrics) return null
  let size: number = ultimate ? CUE_STYLE.ultimateSize : CUE_STYLE.activeSize
  let tracking: number = ultimate ? CUE_STYLE.ultimateTracking : CUE_STYLE.activeTracking
  const stroke = ultimate ? CUE_STYLE.ultimateStroke : CUE_STYLE.stroke
  const limit = CUE_STYLE.right - CUE_STYLE.start
  const fits = (t: string) => cueBounds(t, size, tracking, stroke).right <= limit
  while (tracking > 0 && !fits(text)) tracking--
  while (size > 28 && !fits(text)) size--
  let shown = text
  if (!fits(shown)) {
    const chars = Array.from(text)
    while (chars.length && !fits(chars.join('') + '…')) chars.pop()
    shown = chars.length ? chars.join('') + '…' : ''
  }
  const bounds = cueBounds(shown, size, tracking, stroke)
  return { requested: text, shown, size, tracking, stroke, ...bounds, truncated: shown !== text }
}
