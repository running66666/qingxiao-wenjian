import type { BattleState, Combatant, RuntimeSkill } from '../types.ts'
export type ApprovedSkillId =
  | 'ling-active' | 'ling-ult'
  | 'wei-active' | 'lu-active'
  | 'huo-active' | 'huo-ult' | 'bai-active' | 'bai-ult'
  | 'ye-active' | 'ye-ult' | 'liu-active' | 'liu-ult'
  | 'gu-active' | 'gu-ult' | 'xie-frost-active' | 'xie-frost-ult'
  | 'qi-active' | 'qi-ult' | 'wei-ult'
  | 'wen-active' | 'wen-ult'
  | 'ji-active' | 'ji-ult' | 'lu-ult'
  | 'yan-active' | 'yan-ult' | 'deer-active' | 'deer-ult'
  | 'jiao-active' | 'jiao-ult' | 'luan-active' | 'luan-ult'
  | 'gui-active' | 'gui-ult' | 'diao-active' | 'diao-ult'
  | 'xi-active' | 'xi-ult' | 'xie-active' | 'xie-ult'
  | 'mang-active' | 'mang-ult'
  | 'yuan-active' | 'yuan-ult' | 'xiong-active' | 'xiong-ult'
  | 'li-active' | 'li-ult' | 'ao-active' | 'ao-ult'
  | 'shuang-active' | 'shuang-ult' | 'fen-active' | 'fen-ult'
  | 'niu-active' | 'niu-ult'
  | 'ya-active' | 'ya-ult' | 'shishi-active' | 'shishi-ult'
  | 'e-active' | 'e-ult' | 'xiang-active' | 'xiang-ult'
  | 'quan-active' | 'quan-ult'
export type ObservedSlot = Readonly<{ side: Combatant['side']; position: number }>
export type ApprovedVisualEvent = Readonly<{
  id: string
  skillId: ApprovedSkillId
  casterUid: string
  targetUid: string
  casterSlot: ObservedSlot
  targetSlot: ObservedSlot
}>
export const APPROVED_ACTOR: Record<ApprovedSkillId, string> = {
  'ling-active': 'ling-qingqiu', 'ling-ult': 'ling-qingqiu',
  'wei-active': 'wei-hongzhuang', 'lu-active': 'lu-wusheng',
  'huo-active': 'huo-lieshan', 'huo-ult': 'huo-lieshan',
  'bai-active': 'bai-lu', 'bai-ult': 'bai-lu',
  'ye-active': 'ye-wuhen', 'ye-ult': 'ye-wuhen',
  'liu-active': 'liu-anxiang', 'liu-ult': 'liu-anxiang',
  'gu-active': 'gu-changkong', 'gu-ult': 'gu-changkong',
  'xie-frost-active': 'xie-shuangbai', 'xie-frost-ult': 'xie-shuangbai',
  'qi-active': 'qi-zhanguan', 'qi-ult': 'qi-zhanguan', 'wei-ult': 'wei-hongzhuang',
  'wen-active': 'wen-jian', 'wen-ult': 'wen-jian',
  'ji-active': 'ji-qingluo', 'ji-ult': 'ji-qingluo', 'lu-ult': 'lu-wusheng',
  'yan-active': 'yan-chuanyang', 'yan-ult': 'yan-chuanyang',
  'deer-active': 'qingwu-linglu', 'deer-ult': 'qingwu-linglu',
  'jiao-active': 'xuan-shui-jiao', 'jiao-ult': 'xuan-shui-jiao',
  'luan-active': 'chiyan-luan', 'luan-ult': 'chiyan-luan',
  'gui-active': 'zhenyue-xuangui', 'gui-ult': 'zhenyue-xuangui',
  'diao-active': 'shijin-diao', 'diao-ult': 'shijin-diao',
  'xi-active': 'zhanjin-xi', 'xi-ult': 'zhanjin-xi',
  'xie-active': 'jinxian-xie', 'xie-ult': 'jinxian-xie',
  'mang-active': 'cangteng-mang', 'mang-ult': 'cangteng-mang',
  'yuan-active': 'cuiyu-yuan', 'yuan-ult': 'cuiyu-yuan',
  'xiong-active': 'guchun-xiong', 'xiong-ult': 'guchun-xiong',
  'li-active': 'hantan-li', 'li-ult': 'hantan-li',
  'ao-active': 'chaosheng-ao', 'ao-ult': 'chaosheng-ao',
  'shuang-active': 'shuangpo-hu', 'shuang-ult': 'shuangpo-hu',
  'fen-active': 'fentian-hu', 'fen-ult': 'fentian-hu',
  'niu-active': 'rongyan-niu', 'niu-ult': 'rongyan-niu',
  'ya-active': 'danhuo-ya', 'ya-ult': 'danhuo-ya',
  'shishi-active': 'zhenshan-shishi', 'shishi-ult': 'zhenshan-shishi',
  'e-active': 'chensha-e', 'e-ult': 'chensha-e',
  'xiang-active': 'zheyan-xiang', 'xiang-ult': 'zheyan-xiang',
  'quan-active': 'qingzhang-quan', 'quan-ult': 'qingzhang-quan',
}
export const APPROVED_SUPPORT_IDS = new Set<ApprovedSkillId>([
  'wei-active', 'bai-active', 'bai-ult', 'gu-active', 'wei-ult', 'wen-active', 'wen-ult',
  'deer-active', 'deer-ult', 'gui-active', 'gui-ult',
  'xiong-active', 'xiong-ult', 'li-active', 'li-ult', 'ao-active', 'ao-ult',
  'shishi-active', 'shishi-ult', 'quan-active', 'quan-ult',
])
export const APPROVED_HIT_MS: Record<ApprovedSkillId, number> = {
  'ling-active': 166, 'ling-ult': 249,
  'wei-active': 166, 'lu-active': 166,
  'huo-active': 500, 'huo-ult': 667, 'bai-active': 333, 'bai-ult': 333,
  'ye-active': 500, 'ye-ult': 667, 'liu-active': 500, 'liu-ult': 667,
  'gu-active': 333, 'gu-ult': 667, 'xie-frost-active': 500, 'xie-frost-ult': 667,
  'qi-active': 500, 'qi-ult': 667, 'wei-ult': 500,
  'wen-active': 500, 'wen-ult': 667,
  'ji-active': 500, 'ji-ult': 667, 'lu-ult': 667,
  'yan-active': 500, 'yan-ult': 500,
  'deer-active': 500, 'deer-ult': 667,
  'jiao-active': 500, 'jiao-ult': 667,
  'luan-active': 500, 'luan-ult': 667,
  'gui-active': 500, 'gui-ult': 667,
  'diao-active': 500, 'diao-ult': 667,
  'xi-active': 500, 'xi-ult': 667,
  'xie-active': 500, 'xie-ult': 667,
  'mang-active': 500, 'mang-ult': 667,
  'yuan-active': 667, 'yuan-ult': 500,
  'xiong-active': 500, 'xiong-ult': 667,
  'li-active': 500, 'li-ult': 667,
  'ao-active': 500, 'ao-ult': 667,
  'shuang-active': 500, 'shuang-ult': 667,
  'fen-active': 500, 'fen-ult': 667,
  'niu-active': 500, 'niu-ult': 667,
  'ya-active': 500, 'ya-ult': 667,
  'shishi-active': 500, 'shishi-ult': 667,
  'e-active': 500, 'e-ult': 667,
  'xiang-active': 500, 'xiang-ult': 667,
  'quan-active': 500, 'quan-ult': 667,
}
const published = new WeakMap<BattleState, readonly ApprovedVisualEvent[]>()
const EMPTY: readonly ApprovedVisualEvent[] = Object.freeze([])
export const approvedVisualEventsFor = (state: BattleState) => published.get(state) ?? EMPTY
export function isApprovedSkillId(id: string): id is ApprovedSkillId {
  return Object.prototype.hasOwnProperty.call(APPROVED_ACTOR, id)
}
function slot(u: Combatant): ObservedSlot { return Object.freeze({ side: u.side, position: u.position }) }
function append(state: BattleState, actor: Combatant, skillId: ApprovedSkillId, target: Combatant) {
  const old = approvedVisualEventsFor(state)
  if (old.some(e => e.skillId === skillId && e.casterUid === actor.uid && e.targetUid === target.uid)) return
  const event = Object.freeze({
    id: `${state.beat}:approved:${old.length}`,
    skillId, casterUid: actor.uid, targetUid: target.uid,
    casterSlot: slot(actor), targetSlot: slot(target),
  })
  published.set(state, Object.freeze([...old, event]))
}
/** After the real target-loop alive check, before mutations. No second selection/RNG. */
export function observeApprovedTarget(state: BattleState, actor: Combatant, skill: RuntimeSkill, target: Combatant) {
  if (!isApprovedSkillId(skill.id) || APPROVED_SUPPORT_IDS.has(skill.id)) return
  if (actor.templateId !== APPROVED_ACTOR[skill.id]) return
  if (!actor.onField || !actor.alive || !target.onField || !target.alive || target.side === actor.side) return
  append(state, actor, skill.id, target)
}
/** After the real heal/shield target list is resolved, before mutations. */
export function publishApprovedSupport(state: BattleState, actor: Combatant, skill: RuntimeSkill, targets: readonly Combatant[]) {
  if (!isApprovedSkillId(skill.id) || !APPROVED_SUPPORT_IDS.has(skill.id)) return
  if (actor.templateId !== APPROVED_ACTOR[skill.id] || !actor.onField || !actor.alive) return
  for (const target of targets) {
    if (!target?.onField || !target.alive || target.side !== actor.side) continue
    append(state, actor, skill.id, target)
  }
}
