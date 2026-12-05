import { ARENAS, arenaOf, RECOMMENDED_BENCH, RECOMMENDED_FIELD, STAGES, templateOf } from '../src/vendor/data'
import { beginGuide, confirmFormation, finishGuide, noteBeastOpened, noteDiscipleOpened } from '../src/vendor/logic/guide'
import { claimGift, collectIdle, currentTrialStage, formationProblem, freshSave, grantDisciple, normalize, placeUnit, recommendFormation, refreshDaily, settleBattle, spendToken, swapFormationSlots, syncGuide, stageUnlocked, trialCap } from '../src/vendor/logic/save'
import { formationBondLines, formationBodies, setupBattle } from '../src/vendor/logic/setup'
import { activeBondLines } from '../src/vendor/logic/bonds'
import { deepClone } from '../src/compat'
import { runToEnd } from '../src/vendor/logic/combat'
import { box, contains } from '../src/engine'
import {
  aliasKeys,
  BATTLE_BTN,
  coachAllowsClick,
  CONFIRM_FORMATION,
  GIFT_BUTTON,
  GIFT_MASK,
  GIFT_PANEL,
  IDLE_CLAIM,
  planCoach,
  TAB_TOP,
} from '../src/coach'
import { arenaLock, coachTarget, formationLock, lateLock } from '../src/vendor/logic/guide'
import { ITEM_DEFS, SLOT_KIND, itemDefOf } from '../src/vendor/data'
import { enhanceCost, itemStatLines } from '../src/vendor/logic/inventory'
import { filterWarehouse, WAREHOUSE_TABS } from '../src/warehouse-layout'
import { DETAIL_SLOTS } from '../src/detail-layout'
import type { ItemInstance } from '../src/vendor/types'
import { TITLE_TYPE, ROUND_TYPE, TIP_TYPE, padBox, RECORD_HIT, battleTitleText } from '../src/vendor/ui/battle-page-layout'
import { SETTLE_SLOTS, settleCardCopy, settleCardHasMidExtra } from '../src/settle-layout'
import { arenaSettleCopy, dailyTokenCap, duelChallengeError } from '../src/screens/duel'
import { emptyPanelState, openSwapPanel, openTacticPanel, tryChangeTactics, tryManualSwap } from '../src/screens/battle-panels'
import { compareStatLines, COMPARE_SLOTS } from '../src/gear-compare'
import { barFillSource } from '../src/battle-bars'
import { setVfxSpecPack } from '../src/vfx/vfx-specs'
import { swordQiParts, petBiteTimeline, VFX_FOUR_TICKS } from '../src/vfx/vfx-four-2s'
import { vfxKey } from '../src/vfx/vfx-href'
import { PresentationPlayer } from '../src/vfx/presentation-player'
import { actionCue, layoutActionCue, setCueMetrics, CUE_STYLE } from '../src/vfx/battle-action-cue'
import { advance } from '../src/vendor/logic/combat'
import * as fs from 'fs'
;(globalThis as any).__qingxiaoReadText = (rel: string) => fs.readFileSync(rel, 'utf8')
import { taggedFloat } from '../src/tagged-floats'
import { KAITI_FAMILY } from '../src/engine'
import { rewardText } from '../src/vendor/logic/text'

import { askUnlocked } from '../src/vendor/logic/askling'
import { autoDispatchSelection, dispatchStatus, startAutoDispatch } from '../src/vendor/logic/dispatch'
import { needsExtraPack, ensureExtraPack, isExtraReady } from '../src/subpack'
import { TRIAL05_R2_BATTLE, TRIAL05_R2_SCROLL, TRIAL05_R2_TAB_TOP, TRIAL05_R2_WINDOW, trial05RowPack } from '../src/trial05-r2'
import { claimDailyIncense, performAsk } from '../src/vendor/logic/askling'

assert(needsExtraPack('beasts') && needsExtraPack('dispatch') && needsExtraPack('master') && needsExtraPack('askling'), '新迁页面应走分包')
assert(!needsExtraPack('home') && !needsExtraPack('formation') && !needsExtraPack('arena') && !needsExtraPack('warehouse') && !needsExtraPack('disciple'), '开场与仓库不依赖分包')

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

const ling = templateOf('ling-qingqiu')
assert(ling.name === '凌清秋', '凌清秋名')
const skillNames = ling.skills.map((s) => s.name)
assert(skillNames.includes('青锋斩') && skillNames.includes('连锋') && skillNames.includes('问剑式'), '凌清秋技能 ' + skillNames.join(','))
const activeSkills = ling.skills.filter((s) => s.slot !== 'passive').slice(0, 3).map((s) => s.name)
assert(activeSkills[0] === '青锋斩' && activeSkills[1] === '连锋' && activeSkills[2] === '问剑式', '详情三技能顺序 ' + activeSkills.join(','))
assert(SLOT_KIND.weapon === '兵器' && SLOT_KIND.armor === '甲胄' && SLOT_KIND.charm === '灵佩' && SLOT_KIND.fabao === '法宝', '装备栏用词')
assert(SLOT_KIND.armor.includes('胄'), '胄字')
assert(WAREHOUSE_TABS.includes('甲胄') && WAREHOUSE_TABS.includes('兵器') && WAREHOUSE_TABS.includes('灵佩'), '仓库分类')
assert(DETAIL_SLOTS.join(',') === 'weapon,armor,charm,fabao', '详情四槽')
const sampleItem: ItemInstance = {
  ...itemDefOf('sword-fan'),
  id: 'it-1',
  defId: 'sword-fan',
  qty: 1,
  level: 0,
}
const sampleMat: ItemInstance = {
  ...itemDefOf('mat-fan'),
  id: 'it-2',
  defId: 'mat-fan',
  qty: 3,
  level: 0,
}
assert(filterWarehouse([sampleItem, sampleMat], '全部').length === 2, '仓库全部')
assert(filterWarehouse([sampleItem, sampleMat], '兵器').every((i) => i.kind === '兵器'), '仓库兵器筛选')
assert(filterWarehouse([sampleItem, sampleMat], '材料').every((i) => i.kind === '材料'), '仓库材料筛选')
assert(itemStatLines(sampleItem).some((line) => line.includes('攻击') || line.includes('气血') || line.includes('强化')), '装备属性行')
const QUALITY_ORDER = ['凡', '灵', '宝', '珍'] as const
const TIER_STATS = ['hp', 'atk', 'def', 'spd', 'crit'] as const
for (const kind of ['兵器', '甲胄', '灵佩', '法宝'] as const) {
  for (let i = 1; i < QUALITY_ORDER.length; i++) {
    const prev = ITEM_DEFS.filter((it) => it.kind === kind && it.quality === QUALITY_ORDER[i - 1])
    const curr = ITEM_DEFS.filter((it) => it.kind === kind && it.quality === QUALITY_ORDER[i])
    if (!curr.length) continue
    for (const key of TIER_STATS) {
      const prevMax = Math.max(0, ...prev.map((it) => it[key]))
      if (prevMax <= 0) continue
      const weak = Math.min(...curr.filter((it) => it[key] > 0).map((it) => it[key]))
      if (!Number.isFinite(weak)) continue
      const floor = Math.ceil(prevMax * 1.2)
      assert(weak >= floor, `装备档差 ${kind} ${QUALITY_ORDER[i - 1]}→${QUALITY_ORDER[i]} ${key} 弱件 ${weak} < ceil(${prevMax}*1.2)=${floor}`)
    }
  }
}
assert(itemDefOf('jade-fan').spd === 4 && itemDefOf('jade-fan').crit === 3, '玉佩凡→灵速度会心至少20%')
assert(itemDefOf('gather-ling').hp === 77 && itemDefOf('gather-ling').spd === 6, '聚气佩灵→宝弱件至少20%')
assert(itemDefOf('seal-zhen').hp === 96, '青霄印宝→珍气血至少20%')
assert(itemDefOf('sword-fan').atk === 12, '凡品短剑攻击12不动')
assert(itemDefOf('blade-fan').atk === 18, '凡品横刀按同类至少50%抬到18')
assert(itemDefOf('sword-ling').atk === 27 && itemDefOf('blade-ling').atk === 29, '灵品兵器剑刀同类至少50%')
assert(itemDefOf('sword-bao').atk === 44 && itemDefOf('blade-bao').atk === 46, '宝品兵器剑刀同类至少50%')
assert(itemDefOf('sword-zhen').atk === 69, '珍品兵器相对宝较强件至少50%')
{
  const fanMax = Math.max(itemDefOf('sword-fan').atk, itemDefOf('blade-fan').atk)
  const lingMin = Math.min(itemDefOf('sword-ling').atk, itemDefOf('blade-ling').atk)
  const lingMax = Math.max(itemDefOf('sword-ling').atk, itemDefOf('blade-ling').atk)
  const baoMin = Math.min(itemDefOf('sword-bao').atk, itemDefOf('blade-bao').atk)
  const baoMax = Math.max(itemDefOf('sword-bao').atk, itemDefOf('blade-bao').atk)
  const zhen = itemDefOf('sword-zhen').atk
  assert(lingMin >= Math.ceil(fanMax * 1.5), '兵器凡→灵较弱件至少50%')
  assert(baoMin >= Math.ceil(lingMax * 1.5), '兵器灵→宝较弱件至少50%')
  assert(zhen >= Math.ceil(baoMax * 1.5), '兵器宝→珍较弱件至少50%')
}

assert(itemDefOf('mat-fan').hp === 0 && itemDefOf('mat-ling').name === '灵纹砂', '材料数值不动')
{
  const MAT = new Set(['mat-fan', 'mat-ling', 'mat-bao', 'mat-zhen'])
  const byId = (id: string) => {
    const stage = STAGES.find((s) => s.id === id)
    assert(stage, '找不到关卡 ' + id)
    return stage
  }
  const shanmen = byId('shanmen')
  const xiqu = byId('xiqu')
  const shiban = byId('shiban')
  const yunyan = byId('yunyan')
  assert(!shanmen.repeatDrops.some((d) => d.defId === 'sword-fan'), '第1关重刷不再必掉粗炼短剑')
  assert(!xiqu.repeatDrops.some((d) => d.defId === 'cloth-fan'), '第2关重刷不再必掉布衣')
  const firstSword = shiban.drops.find((d) => d.defId === 'sword-fan')
  const repeatSword = shiban.repeatDrops.find((d) => d.defId === 'sword-fan')
  assert(firstSword?.chance === 35 && repeatSword?.chance === 35, '第4关粗炼短剑重刷与首通同概率')
  assert(
    shiban.repeatDrops.filter((d) => !MAT.has(d.defId)).every((d) => d.chance < 100),
    '第4关重刷装备不再100%必掉',
  )
  assert(
    yunyan.drops.some((d) => d.defId === 'mat-fan' && d.chance === 100 && d.qty === 2),
    '第5关首通仍必给2份凡品材料',
  )
  assert(
    !yunyan.repeatDrops.some((d) => d.chance === 100),
    '第5关重刷材料与装备都按概率，不再100%',
  )
  assert(
    STAGES.every((stage) => stage.repeatDrops.filter((d) => !MAT.has(d.defId)).every((d) => d.chance < 100)),
    '所有关卡重刷装备与法宝都不再100%必掉',
  )
}


assert(enhanceCost(sampleItem) && enhanceCost(sampleItem)!.stones > 0, '强化消耗')
assert(templateOf('pojun-jinni').name === '破军金猊', '破军金猊')
assert(templateOf('chiyan-luan').name === '赤焰鸾', '赤焰鸾')
assert(templateOf('qingwu-linglu').name === '青梧灵鹿', '青梧灵鹿')
assert(templateOf('xuan-shui-jiao').name === '玄水蛟', '玄水蛟')
assert(templateOf('zhenyue-xuangui').name === '镇岳玄龟', '镇岳玄龟')
assert(templateOf('pojun-jinni').name.includes('\u730A'), '猊字')
assert(templateOf('chiyan-luan').name.includes('\u9E3E'), '鸾字')

let save = freshSave(1_700_000_000_000)
assert(save.guideStep === 'welcome', '初始引导')
save = beginGuide(save)
save = claimGift(save)
save = collectIdle(save, 1_700_000_000_000).save
save = syncGuide(save, 1_700_000_000_000)
assert(save.guideStep === 'disciple', '领取后应去看弟子 ' + save.guideStep)
save = noteDiscipleOpened(save, 'ling-qingqiu')
assert(save.guideStep === 'formation', '应进入布阵引导 ' + save.guideStep)
save = confirmFormation(save)
assert(save.guideStep === 'trial', '应进入试剑引导')

assert(typeof (globalThis as any).structuredClone !== 'function', '本测应在没有 structuredClone 的环境下跑')
const sample = { a: 1, b: [2, { c: '青霄' }] }
const cloned = deepClone(sample)
assert(cloned.a === 1 && cloned.b[1].c === '青霄', 'deepClone 应复制普通对象')
assert(cloned !== sample && cloned.b !== sample.b && cloned.b[1] !== sample.b[1], 'deepClone 应是深拷贝')
const bodies = formationBodies(save)
const lines = formationBondLines(save)
const active = activeBondLines(bodies)
assert(Array.isArray(lines), 'formationBondLines 应返回数组')
assert(JSON.stringify(lines) === JSON.stringify(active), 'formationBondLines 与 activeBondLines 应一致')
assert(Array.isArray(bodies) && bodies.length > 0, '开场阵容应有人在场')

function mid(r: { x: number; y: number; w: number; h: number }) {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 }
}

function assertClick(plan: ReturnType<typeof planCoach>, x: number, y: number, allowed: boolean, msg: string) {
  const got = coachAllowsClick(plan, x, y)
  assert(got === allowed, `${msg}：期望${allowed ? '可点' : '拦住'}，实际${got ? '可点' : '拦住'} (${x.toFixed(1)},${y.toFixed(1)})`)
}

// --- 引导遮罩点击规则（与网页一致） ---
let claimSave = freshSave(1_700_000_000_000)
claimSave = beginGuide(claimSave)
assert(claimSave.guideStep === 'claim', '开始后进入领取')
assert(formationLock(claimSave) === '请先看过弟子', '领取阶段布阵应上锁')
assert(arenaLock(claimSave) === '请先确认布阵', '领取阶段试剑应上锁')
assert(lateLock(claimSave) === '通过第一场试剑后开放', '领取阶段仓库派遣掌门殿应上锁')

const giftTarget = coachTarget(claimSave, { name: 'home' }, false)
assert(giftTarget?.key === 'gift-claim', '领取薄礼目标')
assert(giftTarget && !giftTarget.tab, '薄礼目标不是底栏页签')
const giftPlan = planCoach(GIFT_PANEL, giftTarget!, true)
assert(contains(giftPlan.hole, mid(GIFT_PANEL).x, mid(GIFT_PANEL).y), '挖洞应包住薄礼面板')
assert(contains(giftPlan.hole, mid(GIFT_BUTTON).x, mid(GIFT_BUTTON).y), '挖洞应包住收入库房按钮')
assertClick(giftPlan, mid(GIFT_BUTTON).x, mid(GIFT_BUTTON).y, true, '收入库房')
assertClick(giftPlan, mid(GIFT_PANEL).x, mid(GIFT_PANEL).y, true, '薄礼面板挖洞')
assertClick(giftPlan, 66, 110, false, '仓库入口')
assertClick(giftPlan, 654, 110, false, '设置入口')
assertClick(giftPlan, 154, 1095, false, '派遣入口')
assertClick(giftPlan, 612, 1096, false, '掌门殿入口')
assertClick(giftPlan, 248, 1223, true, '底栏弟子（目标不是页签时仍可点）')
assertClick(giftPlan, 360, 1223, true, '底栏灵宠')
assertClick(giftPlan, 136, 1223, true, '底栏宗门')
assertClick(giftPlan, 472, 1223, true, '底栏布阵（遮罩放行，规则层拦截）')
assertClick(giftPlan, 584, 1223, true, '底栏试剑（遮罩放行，规则层拦截）')
assert(GIFT_MASK.h === TAB_TOP, '立宗薄礼拦点应停在底栏上方')

claimSave = claimGift(claimSave)
const idleTarget = coachTarget(claimSave, { name: 'home' }, false)
assert(idleTarget?.key === 'idle-claim', '领取挂机目标')
const idlePlan = planCoach(IDLE_CLAIM, idleTarget!, true)
assertClick(idlePlan, mid(IDLE_CLAIM).x, mid(IDLE_CLAIM).y, true, '领挂机')
assertClick(idlePlan, 66, 110, false, '挂机引导时仓库不可点')
assertClick(idlePlan, 248, 1223, true, '挂机引导时底栏弟子可点')

claimSave = collectIdle(claimSave, 1_700_000_000_000).save
claimSave = syncGuide(claimSave, 1_700_000_000_000)
assert(claimSave.guideStep === 'disciple', '领取完毕应看弟子')
const homeDisciple = coachTarget(claimSave, { name: 'home' }, true)
assert(homeDisciple?.key === 'home-disciples', '首页应指向弟子页签')
assert(aliasKeys('home-disciples').includes('tab-disciples'), 'home-disciples 应映射到 tab-disciples')
const tabDiscipleBox = box(196, 1195, 104, 56)
const homeDisciplePlan = planCoach(tabDiscipleBox, homeDisciple!, true)
assert(Math.abs((homeDisciplePlan.pointer.x + homeDisciplePlan.pointer.w / 2) - mid(tabDiscipleBox).x) < 0.51, '弟子步箭头尖应对准弟子页签水平中心')
assertClick(homeDisciplePlan, mid(tabDiscipleBox).x, mid(tabDiscipleBox).y, true, '弟子页签挖洞')
assertClick(homeDisciplePlan, 360, 400, false, '弟子引导时首页中部不可点')
assert(homeDisciple && !homeDisciple.tab, '首页弟子引导允许底栏')
assertClick(homeDisciplePlan, 136, 1223, true, '弟子引导在首页时宗门可点')

const listTarget = coachTarget(claimSave, { name: 'disciples' }, true)
assert(listTarget?.key === 'disciple-ling-qingqiu', '名册应指向凌清秋')
const lingRow = box(56, 238, 608, 203)
const lingPlan = planCoach(lingRow, listTarget!, true)
assertClick(lingPlan, mid(lingRow).x, mid(lingRow).y, true, '打开凌清秋')
assertClick(lingPlan, 360, 80, false, '名册标题不可点')
assertClick(lingPlan, 136, 1223, true, '名册引导时底栏宗门可点')

claimSave = noteDiscipleOpened(claimSave, 'ling-qingqiu')
assert(formationLock(claimSave) == null, '看过弟子后布阵应解锁')
assert(arenaLock(claimSave) === '请先确认布阵', '未确认阵容前试剑仍锁')
const formHome = coachTarget(claimSave, { name: 'home' }, true)
assert(formHome?.key === 'home-formation', '首页应指向布阵')
const tabFormBox = box(420, 1195, 104, 56)
const formHomePlan = planCoach(tabFormBox, formHome!, true)
assert(Math.abs((formHomePlan.pointer.x + formHomePlan.pointer.w / 2) - mid(tabFormBox).x) < 0.51, '布阵步箭头尖应对准布阵页签水平中心')
assertClick(formHomePlan, mid(tabFormBox).x, mid(tabFormBox).y, true, '布阵页签')
assertClick(formHomePlan, 248, 1223, true, '布阵引导在首页时弟子页签仍可点')

const formPage = coachTarget(claimSave, { name: 'formation' }, true)
assert(formPage?.key === 'confirm-formation', '布阵页应指向确认按钮')
const confirmAtTop = CONFIRM_FORMATION // 页坐标，scrollY=0 时在缘法板下方、当前屏外
assert(confirmAtTop.y >= 1684, `确认钮须在缘法板（底 1684）之下，实际 y=${confirmAtTop.y}`)
const confirmPlan = planCoach(confirmAtTop, formPage!, true)
assert(confirmPlan.scrollDelta > 800, `确认阵容应自动上滚，实际 delta=${confirmPlan.scrollDelta}`)
assert(confirmPlan.targetBox.y + confirmPlan.targetBox.h + 10 < TAB_TOP, '上滚后确认按钮应露出在底栏之上')
assert(confirmPlan.plaque.y + confirmPlan.plaque.h <= confirmPlan.targetBox.y + 1, '提示条应在确认钮上方的空木地上')
assertClick(confirmPlan, mid(confirmPlan.targetBox).x, mid(confirmPlan.targetBox).y, true, '确认这套开场阵容')
assertClick(confirmPlan, 360, 200, false, '布阵页上部被遮罩拦住')
assertClick(confirmPlan, 248, 1223, true, '确认阵容时底栏弟子可点')

claimSave = confirmFormation(claimSave)
assert(arenaLock(claimSave) == null, '确认阵容后试剑解锁')
const trialHome = coachTarget(claimSave, { name: 'home' }, true)
assert(trialHome?.key === 'home-arena', '首页应指向试剑')
const tabArena = box(532, 1195, 104, 56)
const trialOnDisciples = coachTarget(claimSave, { name: 'disciples' }, true)
assert(trialOnDisciples?.key === 'tab-arena' && trialOnDisciples.tab, '在其他页时目标是试剑页签')
const tabOnlyPlan = planCoach(tabArena, trialOnDisciples!, true)
assert(Math.abs((tabOnlyPlan.pointer.x + tabOnlyPlan.pointer.w / 2) - mid(tabArena).x) < 0.51, '试剑页签步箭头尖应对准试剑页签水平中心')
assert(tabOnlyPlan.allowTabs === false, '目标是底栏页签时不再放行其他页签')
assert(tabOnlyPlan.scrollDelta === 0, '页签目标不应带动页面滚动')
assert(contains(tabOnlyPlan.hole, mid(tabArena).x, mid(tabArena).y), '页签挖洞应仍对准页签')
assertClick(tabOnlyPlan, mid(tabArena).x, mid(tabArena).y, true, '试剑页签挖洞')
assertClick(tabOnlyPlan, 248, 1223, false, '目标为试剑页签时弟子页签不可点')
assertClick(tabOnlyPlan, 360, 400, false, '目标为试剑页签时页面中部不可点')

const trialArena = coachTarget(claimSave, { name: 'arena' }, true)
assert(trialArena?.key === 'stage-shanmen', '试剑页应指向出战')
const shanmenPlan = planCoach(BATTLE_BTN, trialArena!, true)
assertClick(shanmenPlan, mid(BATTLE_BTN).x, mid(BATTLE_BTN).y, true, '山门试剑出战')
assertClick(shanmenPlan, 360, 600, false, '关卡列表被遮罩拦住')
assertClick(shanmenPlan, 248, 1223, true, '出战引导时底栏弟子可点')

const battle = setupBattle(save, 'stage', 'shanmen', 12345)
const end = runToEnd(battle)
assert(end.result === 'win' || end.result === 'lose', '战斗应结束')
const settled = settleBattle(save, 'stage', 'shanmen', end.result === 'win', 12345)
if (end.result === 'win') assert(settled.save.guideStep === 'beast', '打完山门试剑应进入灵宠引导，而不是直接 done')
assert(lateLock(settled.save) != null || end.result !== 'win', '灵宠/问灵引导未完时派遣掌门仍锁')


assert(templateOf('qingwu-linglu').name === '青梧灵鹿' && templateOf('zhenyue-xuangui').name === '镇岳玄龟', '五只灵宠名齐全')
assert(!askUnlocked(save), '第一场试剑后问灵仍未开，需过云岩守关')
assert(lateLock(save) === '通过第一场试剑后开放', '未开战前派遣掌门仍锁')
assert(dispatchStatus(save, 'shanmen-xunye', 1_700_000_000_000) === 'idle', '开局派遣为空闲')
const autoPlan = autoDispatchSelection(save, 'shanmen-xunye', 1_700_000_000_000)
assert(Boolean(autoPlan.members?.length) || Boolean(autoPlan.error), '一键派遣应给出人选或原因')
const lockedAsk = performAsk(save, 1)
assert(lockedAsk.error && lockedAsk.results.length === 0, '未解锁问灵不可抽取')
const lockedIncense = claimDailyIncense(save)
// 日领香本身不要求云岩，但问灵页入口要。这里只确认函数可调用。
assert(lockedIncense.save != null, '日领香函数可调用')

if (end.result === 'win') {
  assert(Boolean(settled.save.beasts['qingzhang-quan']), '首通山门试剑后应有开局青嶂犬')
  const a1 = coachTarget(settled.save, { name: 'home' }, true)
  assert(a1?.key === 'home-beasts' && a1.text === '灵宠已收入名册，去看看青嶂犬。', 'A1 文案须一字不差')
  const tabBeast = box(308, 1195, 104, 56)
  const a1Plan = planCoach(tabBeast, a1!, true)
  assert(Math.abs(a1Plan.plaque.w - 398 * (720 / 430)) < 0.51, 'A1 提示条须用完整等比宽匾，不能缩到页签那么窄')
  assert(a1Plan.plaque.x >= 6 && a1Plan.plaque.x + a1Plan.plaque.w <= 720 - 6, 'A1 提示条距屏边至少 6px')
  const a2 = coachTarget(settled.save, { name: 'beasts' }, true)
  assert(a2?.key === 'beast-qingzhang-quan' && a2.text === '打开青嶂犬的详情，看看这只开场灵宠。', 'A2 应只指向青嶂犬名册行')
  assert(coachTarget(settled.save, { name: 'beast', id: 'qingzhang-quan' }, true) === null, '打开青嶂犬详情后须撤掉引导层')
  const afterDetail = noteBeastOpened(settled.save, 'qingzhang-quan')
  assert(afterDetail.guideStep === 'askling', '打开青嶂犬详情后进入问灵引导')
  assert(coachTarget(afterDetail, { name: 'beast', id: 'qingzhang-quan' }, true) === null, '问灵步仍停在详情时不得整屏压暗')
  const b1 = coachTarget(afterDetail, { name: 'beasts' }, true)
  assert(b1?.key === 'beast-askling' && b1.text === '山门问灵已开放，去看看问灵台。', 'B1 文案须一字不差')
  const askBtn = box(220, 206, 280, 80)
  const b1Plan = planCoach(askBtn, b1!, true)
  assert(Math.abs(b1Plan.plaque.w - 398 * (720 / 430)) < 0.51, 'B1 提示条须用完整等比宽匾')
  assert(b1Plan.plaque.x >= 6 && b1Plan.plaque.x + b1Plan.plaque.w <= 720 - 6, 'B1 提示条距屏边至少 6px')
  const overlapsAsk = b1Plan.plaque.y < askBtn.y + askBtn.h && b1Plan.plaque.y + b1Plan.plaque.h > askBtn.y
  assert(!overlapsAsk, 'B1 提示条不得挡住前往问灵台')
  const b2 = coachTarget(afterDetail, { name: 'askling' }, true)
  assert(b2?.key === 'askling-daily' && b2.text === '先领取今日问灵香。', 'B2 应指向日领香')
  const doneSave = finishGuide(afterDetail)
  assert(doneSave.guideStep === 'done' && lateLock(doneSave) == null, '弹过山门已开后引导才结束，派遣掌门才开放')
  const freeSave = { ...doneSave, field: doneSave.field.map(() => null), bench: doneSave.bench.map(() => null) }
  const started = startAutoDispatch(freeSave, 'shanmen-xunye', 1_700_000_000_000)
  assert(!started.error && started.save.dispatchJobs.some((j) => j.taskId === 'shanmen-xunye'), '通关后应能一键派遣山门巡夜 ' + (started.error || ''))
  assert(dispatchStatus(started.save, 'shanmen-xunye', 1_700_000_000_000) === 'running', '派出后应为进行中')
  const readySave = { ...started.save, dispatchJobs: started.save.dispatchJobs.map((j) => j.taskId === 'shanmen-xunye' ? { ...j, endsAt: 0 } : j) }
  assert(dispatchStatus(readySave, 'shanmen-xunye', 1_700_000_000_000) === 'ready', '到期后可领取')
}


assert(TITLE_TYPE.cover.x === padBox(72, 29, 249, 88).x && TITLE_TYPE.cover.w === padBox(72, 29, 249, 88).w, '标题盖住范围')
assert(ROUND_TYPE.cover.x === padBox(543, 49, 676, 80).x && ROUND_TYPE.cover.h === padBox(543, 49, 676, 80).h, '回合盖住范围')
assert(TIP_TYPE.cover.y === padBox(191, 1213, 531, 1249, 6).y && TIP_TYPE.cover.w === padBox(191, 1213, 531, 1249, 6).w, '战报提示盖住范围')
assert(TITLE_TYPE.cover.x < TITLE_TYPE.startX && TITLE_TYPE.startX < TITLE_TYPE.cover.x + TITLE_TYPE.cover.w, '活字标题落在盖住范围内')
assert(ROUND_TYPE.startX >= ROUND_TYPE.cover.x && ROUND_TYPE.startX <= ROUND_TYPE.cover.x + ROUND_TYPE.cover.w, '活字回合落在盖住范围内')
assert(TIP_TYPE.baseline >= TIP_TYPE.cover.y && TIP_TYPE.baseline <= TIP_TYPE.cover.y + TIP_TYPE.cover.h + 8, '活字提示落在盖住范围内')
const recMidX = RECORD_HIT.x + RECORD_HIT.w / 2
assert(!(recMidX >= TIP_TYPE.cover.x && recMidX <= TIP_TYPE.cover.x + TIP_TYPE.cover.w), '盖提示不应盖住底图战报热区')
assert(SETTLE_SLOTS.drops.length === 2, '结算只有两个掉落格')
assert(SETTLE_SLOTS.xiweiLabel.y === 540 && SETTLE_SLOTS.lingshiLabel.y === 643, '修为灵石格子')
const midExtra = settleCardHasMidExtra({ cultivation: 12, stones: 40, scrolls: 1, pills: 1, incense: 1 }, [{ name: '玄铁屑', qty: 1, quality: '凡', defId: 'mat-fan' }])
assert(!midExtra, '有灵兽丹和功法残卷时卡面不应出现这些词')
const settleCopy = settleCardCopy({ cultivation: 12, stones: 40, scrolls: 1, pills: 1 }, [{ name: '玄铁屑', qty: 1, quality: '凡', defId: 'mat-fan' }, { name: '第二件', qty: 2, quality: '灵' }, { name: '第三件', qty: 1, quality: '宝' }])
assert(settleCopy.drops.length === 2 && settleCopy.drops[0].name === '玄铁屑' && settleCopy.drops[0].quantity === '×1' && settleCopy.drops[0].quality === '凡', '掉落按格子只展示前两件')
assert(settleCopy.xiweiValue === '+12' && settleCopy.lingshiValue === '+40', '修为灵石仍显示')

{
  const start = freshSave(1_700_000_000_000)
  const shanmenWin = settleBattle(start, 'stage', 'shanmen', true, 4242)
  assert(Boolean(shanmenWin.save.beasts['qingzhang-quan']), '结算首通山门试剑后应发放青嶂犬')
  assert(!(shanmenWin.granted || []).includes('qingzhang-quan'), '青嶂犬不走章节赠送名单')
  const xiquWin = settleBattle(shanmenWin.save, 'stage', 'xiqu', true, 4243)
  assert(!xiquWin.save.beasts['zhanjin-xi'], '溪曲访剑首通不再赠送斩金犀')
  assert(!(xiquWin.granted || []).includes('zhanjin-xi'), '溪曲结算名单不应再出现斩金犀')
  const qingtanBase = {
    ...shanmenWin.save,
    cleared: { ...shanmenWin.save.cleared, xiqu: true, linjian: true, shiban: true, yunyan: true, zhuhai: true, zhuying: true, jianquan: true, muyuan: true },
  }
  const qingtanWin = settleBattle(qingtanBase, 'stage', 'qingtan', true, 4244)
  assert(!qingtanWin.save.beasts['zhenshan-shishi'] && !qingtanWin.save.beasts['chensha-e'], '清潭试锋首通不再赠送镇山石狮或沉沙鳄')
  const leipoWin = settleBattle({ ...qingtanWin.save, cleared: { ...qingtanWin.save.cleared, gukou: true, yexi: true, xianyue: true, fengmen: true } }, 'stage', 'leipo', true, 4245)
  assert(!leipoWin.save.beasts['zheyan-xiang'], '雷坡对垒首通不再赠送赭岩象')
  const loaded = normalize({
    ...start,
    guideStep: 'done' as const,
    cleared: { shanmen: true, xiqu: true, qingtan: true, leipo: true, jindan: true },
    beasts: {},
  }, 1_700_000_000_000)
  assert(Boolean(loaded.beasts['qingzhang-quan']), '读档仍应补发开局青嶂犬')
  assert(
    !loaded.beasts['zhanjin-xi'] && !loaded.beasts['zhenshan-shishi'] && !loaded.beasts['zheyan-xiang'] && !loaded.beasts['zhenyue-xuangui'],
    '已通关的章节不再补发赠送灵宠',
  )
  const kept = normalize({
    ...start,
    guideStep: 'done' as const,
    cleared: { shanmen: true, yexi: true },
    beasts: { 'guchun-xiong': { stage: '幼兽', level: 1, star: 1 } },
  }, 1_700_000_000_000)
  assert(Boolean(kept.beasts['guchun-xiong']) && Boolean(kept.beasts['qingzhang-quan']), '旧存档已领的赠宠不倒扣，并仍补发青嶂犬')
}



assert(battleTitleText('arena') === '论剑台', '论剑战斗标题应为论剑台')
assert(battleTitleText('stage') === '试剑', '试剑战斗标题不变')
assert(ARENAS.length === 5, '论剑榜五家对手')
assert(ARENAS[0]!.school === '落霞剑庐' && ARENAS[0]!.master === '周晚晴', '落霞剑庐')
assert(arenaOf('xuantie').school === '玄铁山庄' && arenaOf('biluo').school === '碧落医舍', '玄铁与碧落')
assert(arenaOf('youming').school === '幽冥阁' && arenaOf('wuling').school === '五灵山', '幽冥与五灵')
assert(dailyTokenCap() === 10, '论剑令每日十枚')
assert((freshSave(1_700_000_000_000).tokens) === 10 && freshSave(1_700_000_000_000).points === 0, '开局论剑令与积分')
const guideSave = freshSave(1_700_000_000_000)
assert(duelChallengeError(guideSave, 'luoxia', 1_700_000_000_000) === '请先完成开局引导', '引导未完不能挑战论剑')
const readyDuel = { ...guideSave, guideStep: 'done' as const }
assert(duelChallengeError(readyDuel, 'luoxia', 1_700_000_000_000) === '通关第二章即可挑战', '未通关第二章不能挑战论剑')
const filled = {
  ...readyDuel,
  cleared: { ...readyDuel.cleared, qingtan: 1 },
  field: ['a','b','c','d','e','f'],
  bench: ['g','h','i'],
}
const filledErr = duelChallengeError(filled, 'luoxia', 1_700_000_000_000)
assert(filledErr !== '请先完成开局引导' && filledErr !== '通关第二章即可挑战' && filledErr !== '今日论剑令已用尽，明日再来。', '通关第二章且令还在时应先过阵容校验: '+filledErr)
const noToken = { ...readyDuel, cleared: { ...readyDuel.cleared, qingtan: 1 }, tokens: 0, tokenDate: readyDuel.tokenDate }
assert(duelChallengeError(noToken, 'luoxia', 1_700_000_000_000) === '今日论剑令已用尽，明日再来。', '通关第二章后无令不可挑战')
const spent = spendToken({ ...readyDuel, tokens: 10 }, 1_700_000_000_000)
assert(spent && spent.tokens === 9, '挑战应扣一枚论剑令')
const emptyAfterRefresh = refreshDaily({ ...readyDuel, tokens: 0, tokenDate: '2000-01-01' }, 1_700_000_000_000)
assert(emptyAfterRefresh.tokens === 10, '跨日应回复十枚论剑令')
const problem = formationProblem(readyDuel, 'arena', 'luoxia')
assert(problem === '上场需布满六人', '论剑阵容规则')
const arenaWin = settleBattle(spent!, 'arena', 'luoxia', true, 42)
assert(arenaWin.reward && arenaWin.reward.points === 24, '落霞胜利论剑积分')
assert(arenaWin.save.points === 24, '积分写入存档')
assert(arenaWin.save.arenaWins.luoxia === 1, '胜场记入论剑榜')
assert(arenaWin.save.stones === spent!.stones + 170, '灵石发放')
assert(rewardText(arenaWin.reward!).includes('论剑积分') && rewardText(arenaWin.reward!).includes('灵石'), '奖赏文案含积分与灵石')
assert(!rewardText(arenaWin.reward!).includes('灵气'), '不写灵气')
const arenaLose = settleBattle(spent!, 'arena', 'luoxia', false, 43)
assert(!arenaLose.reward && arenaLose.save.points === spent!.points, '落败不发奖')
const copyWin = arenaSettleCopy(true, '落霞剑庐', '周晚晴', arenaWin.reward)
assert(copyWin.title === '论剑胜利' && copyWin.subtitle === '落霞剑庐 · 周晚晴', '论剑结算标题')
assert(copyWin.tokenLine === '已用去一枚论剑令。', '结算提示用令')
assert(copyWin.rewardLine.includes('论剑积分') && !copyWin.rewardLine.includes('灵气'), '结算奖赏行')
const copyLose = arenaSettleCopy(false, '落霞剑庐', '周晚晴', null)
assert(copyLose.rewardLine === '此战没有奖赏。' && copyLose.tokenLine === '已用去一枚论剑令。', '落败仍提示用令')
const wulingReward = arenaOf('wuling').reward
assert(wulingReward.pills === 1 && wulingReward.points === 68, '五灵山奖赏含灵兽丹与积分')


const compareItem = { ...sampleItem, atk: 22, level: 0, hp: 0, def: 0, spd: 0, crit: 0 }
const cmpLines = compareStatLines(compareItem as ItemInstance)
assert(cmpLines.some((line) => line.includes('攻击+')) && cmpLines.some((line) => line.includes('强化') && line.includes('/6')), '对照页属性行')
assert(COMPARE_SLOTS.headerRight && true, '对照选中格')
assert(KAITI_FAMILY === 'Qingxiao Kaiti', '楷体族名')
const panel = emptyPanelState()
assert(panel.panel === 'none', '战斗面板默认关闭')
openSwapPanel(panel)
assert(panel.panel === 'sub', '打开换人面板')
const midSave = settled.save
const midBattle = setupBattle(midSave, 'stage', 'shanmen', 99)
assert(midBattle.manualLeft === 2 && midBattle.tacticLeft >= 1, '开场换人与改战术次数')
const fieldAlly = midBattle.units.find((u) => u.side === 'ally' && u.onField)
const benchAlly = midBattle.units.find((u) => u.side === 'ally' && !u.onField && u.alive)
if (fieldAlly && benchAlly) {
  const denied = tryManualSwap(midBattle, fieldAlly.uid, benchAlly.uid)
  // shanmen may have no bench
  if (denied.ok) {
    assert(denied.next.manualLeft === midBattle.manualLeft - 1, '换人后次数减一')
    assert(denied.next !== midBattle, '换人应产生新状态')
  }
} else {
  const fail = tryManualSwap(midBattle, 'no-out', 'no-in')
  assert(!fail.ok && fail.error === '这次换人没有生效', '无效人选不能换人')
}
const noPick = tryManualSwap(midBattle, null, null)
assert(!noPick.ok, '未选人不能换')
openTacticPanel(panel, midBattle)
assert(panel.panel === 'tactic' && panel.draftUid, '打开改战术面板')
const same = tryChangeTactics(midBattle, panel.draft)
// unchanged draft might still apply (changeTactics sets fields even if same values?) 
// changeTactics always sets changed=true if units found. So it likely succeeds once.
if (same.ok) assert(same.next.tacticLeft === midBattle.tacticLeft - 1, '改战术次数减一')
const twice = tryChangeTactics(same.ok ? same.next : midBattle, panel.draft)
assert(!twice.ok, '本场只能改一次战术')


const hpFull = barFillSource('hp', 200, 23, 1)
assert(hpFull !== null && hpFull.sx >= 0 && hpFull.sy >= 0 && hpFull.sx + hpFull.sw <= 200 + 1e-6 && hpFull.sy + hpFull.sh <= 23 + 1e-6, '血条满槽取样不超出压缩图')
const hpHalf = barFillSource('hp', 200, 23, 0.5)
assert(hpHalf !== null && Math.abs(hpHalf.sw * 2 - (hpFull?.sw ?? 0)) < 1e-4, '血条一半宽度按比例')
const shFull = barFillSource('shield', 200, 28, 1)
assert(shFull !== null && shFull.sx + shFull.sw <= 200 + 1e-6 && shFull.sy + shFull.sh <= 28 + 1e-6, '盾条满槽取样不超出压缩图')
assert(barFillSource('hp', 200, 23, 0) === null, '空血不取样')
assert(taggedFloat({ uid: 'u', text: '-36', tone: 'damage' }).text === '伤害 -36', '掉血飘字')
assert(taggedFloat({ uid: 'u', text: '盾20', tone: 'shield' }).text === '护盾 +20', '加盾飘字')
assert(taggedFloat({ uid: 'u', text: '+12', tone: 'heal' }).text === '治疗 +12', '治疗飘字')
assert(taggedFloat({ uid: 'u', text: '破盾', tone: 'text' }).text === '破盾', '破盾提示')


setVfxSpecPack({
  tables: JSON.parse(fs.readFileSync('extra-vfx/spec/vfx-four-2s-tables.json', 'utf8')),
  anchors: JSON.parse(fs.readFileSync('extra-vfx/spec/vfx-four-2s-anchors.json', 'utf8')),
  approved: JSON.parse(fs.readFileSync('extra-vfx/spec/approved-vfx-spec.json', 'utf8')),
  batch5: JSON.parse(fs.readFileSync('extra-vfx/spec/batch5-vfx-spec.json', 'utf8')),
  jinni: JSON.parse(fs.readFileSync('extra-vfx/spec/jinni-vfx-spec.json', 'utf8')),
  manifest: JSON.parse(fs.readFileSync('extra-vfx/manifest.json', 'utf8')),
})
assert(swordQiParts(2).some((part) => part.role === 'hit' || part.role === 'swing'), '普攻刀光有取样帧')
assert(petBiteTimeline().length === VFX_FOUR_TICKS, '灵宠出手时间轴')
assert(vfxKey('/art/approved/battle-vfx/four-normalized-2s-r1/sword-qi/qi-body-512.png') === 'vfx:four-normalized-2s-r1/sword-qi/qi-body-512.png', '特效资源键')
const vfxBattle = setupBattle(settled.save, 'stage', 'shanmen', 99)
const vfxNext = advance(vfxBattle)
const player = new PresentationPlayer(vfxBattle)
player.load(vfxNext, 0, 1)
assert(player.busy, '战斗演出时钟应播放本段动作')
player.tick(500, player.epoch)
const frame = player.frame()
assert(frame.clock.progress > 0 && frame.clock.progress < 1, '演出时钟推进')
assert(actionCue(frame.clock) === null || typeof actionCue(frame.clock)?.text === 'string', '出手提示可解析')

void ensureExtraPack().then((ok) => {
  assert(ok && isExtraReady(), '无微信分包接口时应直接使用磁盘 extra-ui')
  
const trial05BattleBottom = TRIAL05_R2_BATTLE.y + TRIAL05_R2_BATTLE.h
assert(trial05BattleBottom <= TRIAL05_R2_TAB_TOP + 0.01, '出战牌须完整落在页签上方')
assert(TRIAL05_R2_SCROLL.h > 400, '关卡列表须有中间滚动区')
assert(TRIAL05_R2_WINDOW.w > 500 && TRIAL05_R2_WINDOW.h > 200, '山门初问风景窗尺寸')
const packed = trial05RowPack(5, 0)
assert(packed.rows[3]!.y + packed.rows[3]!.h <= TRIAL05_R2_SCROLL.h + 1, '首屏应容纳前四关')
assert(packed.rows[4]!.y + packed.rows[4]!.h > TRIAL05_R2_SCROLL.h, '第5关须滚动才完全可见')
assert(fs.existsSync('extra-reveal/manifest.json') && fs.existsSync('extra-ui/img/trial05/bg.jpg'), '完整包应含 trial05-r2 与揭晓分包')


const cueMetricsPath = 'extra-font/spec/battle-cue-font-metrics.json'
const cueTipPath = 'extra-font/spec/typography-tip.json'
assert(fs.existsSync(cueMetricsPath) && fs.existsSync(cueTipPath), '出手提示度量与样式锁应在 extra-font')
const cueHash = require('crypto').createHash('sha256').update(fs.readFileSync(cueMetricsPath)).digest('hex')
const tipHash = require('crypto').createHash('sha256').update(fs.readFileSync(cueTipPath)).digest('hex')
assert(fs.statSync(cueMetricsPath).size === 226538 && cueHash === 'eaf09e465af5b7efb28e9d245487857f82be1c65cd49804103086d18f02c4e7b', '度量 JSON 哈希')
assert(tipHash === 'a2ac3b18460894fcb98c9a0d70439cb4d8786e030166f958d856ec273f5ffddf', '样式锁哈希')
const fontHash = require('crypto').createHash('sha256').update(fs.readFileSync('extra-font/gkai00mp.ttf')).digest('hex')
assert(fontHash === '61519fb9bdda4a1a3aa02a12cbb76c2ef897ce879775d7ea2265d0a65fe54d16', '包内楷体仍是已批同一份')
assert(fs.existsSync('extra-font/ARPHICPL.TXT'), '分发字体须保留 ARPHICPL.TXT')
setCueMetrics(JSON.parse(fs.readFileSync(cueMetricsPath, 'utf8')))
const laid = layoutActionCue('苏晚青·回春', false)
assert(laid && laid.shown === '苏晚青·回春' && laid.size === CUE_STYLE.activeSize, '出手提示应按度量排活字，不得用烤字人名')
assert(fs.existsSync('extra-ui/img/enhance/enhance-bg-default-armor-on.jpg'), '强化页已批背景应进分包')
assert(fs.existsSync('extra-vfx/audio/sfx_chuanlin_hit1.mp3') && fs.existsSync('extra-vfx/audio/sfx_chuanlin_hit2.mp3'), '穿林双击应是两条独立短文件')
assert(fs.existsSync('extra-vfx/audio/sfx_enhance_success.mp3'), '应补强化成功音效')
assert(!fs.existsSync('extra-vfx/audio/sfx_pet_bite.mp3') && !fs.existsSync('extra-vfx/audio/sfx_bite.mp3'), '不要新增未授权撕咬专声')
const vfxAudio = JSON.parse(fs.readFileSync('extra-vfx/audio.json', 'utf8'))
assert(Object.keys(vfxAudio).length >= 70, '技能音效应打进 extra-vfx')


assert(fs.readFileSync('src/screens/arena.ts','utf8').includes("title: '第一章 · 山门初问'"), '六章入口章名须为「第一章 · 山门初问」')
assert(fs.readFileSync('src/screens/arena.ts','utf8').includes('锚点 · 雷坡对垒'), '第五章须排锚点 · 雷坡对垒')
assert(!fs.readFileSync('src/screens/arena.ts','utf8').includes("engine.text('论剑台'"), '六章入口不要加论剑台按钮')
assert(!fs.readFileSync('src/screens/arena.ts','utf8').includes("engine.text('尚未开启'"), '不要用尚未开启长条代替锁')
const storeSrc = fs.readFileSync('src/store.ts','utf8')
assert(storeSrc.includes('closeStageList()'), '引导结束后点试剑页签应回到六章入口')
assert(storeSrc.includes("this.page.name !== 'battle'"), '从结算返回时不要清掉当前关卡章')
assert(storeSrc.includes('snapFormationTop()'), '点布阵页签应回到题区与前排')
assert(fs.readFileSync('src/screens/formation.ts','utf8').includes('export function snapFormationTop'), '布阵进入应对准首屏')
assert(fs.readFileSync('src/trial05-r2.ts','utf8').includes('y + 24'), '山门列表须留出第5关完整露出的滚动余量')
assert(fs.readFileSync('src/screens/arena.ts','utf8').includes('last.row.h + 80'), '六章入口须能滚到完整第6章')
const rosterSrc = fs.readFileSync('src/screens/roster.ts','utf8')
assert(!rosterSrc.includes("engine.drawAsset('disciple-list-header-type')"), '弟子题与说明须用楷体活字，不用烤字层')
assert(rosterSrc.includes('tracking: 10'), '弟子标题须按字距 10 排')
assert(rosterSrc.includes('badgeBox.y + badgeBox.h + 20'), '门派牌须在名字与炼气行之间，不能压字')
assert(rosterSrc.includes('战力 ${'), '战力格式须为「战力 n」')
const masterSrc = fs.readFileSync('src/screens/master.ts','utf8')
assert(masterSrc.includes('wrapPaperLines'), '掌门说明须按纸面规则折行')
assert(masterSrc.includes('size: 28, tracking: 0, leading: 40'), '掌门正文字号须为 28、行距 40')
const arenaSrc = fs.readFileSync('src/screens/arena.ts','utf8')
assert(arenaSrc.includes('engine.setScroll(max)'), '关卡列表选中不变时只更新滚动上限')
assert(!/selectedId === lastKeptSelected[\s\S]{0,200}setScroll\([^\n]+,[^\n]+\)/.test(arenaSrc), '选中不变时不要传入滚动位置以免每帧滚到底')
const battleSrc = fs.readFileSync('src/screens/battle.ts','utf8')
assert(battleSrc.includes("engine.text('战报'"), '战斗页须重画可见的战报入口')
assert(battleSrc.includes('layoutBattleTip'), '底部提示须按 typography-tip 收字距/缩到 28 后省略，禁止 fillText maxWidth 横向压缩')
assert(battleSrc.includes('slot.y + 20'), '人物名字须写在卡面最上方')
assert(!battleSrc.includes('slot.y + slot.h + 16'), '不要把名字画在框底下')
const saveLogic = fs.readFileSync('src/vendor/logic/save.ts','utf8')
assert(saveLogic.includes('!save.cleared[id]'), 'nonce 撞车时仍须记下已打赢却未记已通的关卡')
// 打赢林间闻风后应记已通并解锁石阪较技
let trial = freshSave(1_700_000_000_000)
for (const id of ['shanmen', 'xiqu']) {
  const r = settleBattle(trial, 'stage', id, true, 100 + id.length)
  trial = r.save
  assert(trial.cleared[id], '应记下 ' + id + ' 已通')
}
assert(stageUnlocked(trial, 'linjian'), '第三关应在前两关已通后开启')
const lin = settleBattle(trial, 'stage', 'linjian', true, 100)
assert(lin.save.cleared.linjian, '打赢林间闻风后必须记入 cleared.linjian')
assert(lin.first, '林间闻风应为首次通关')
assert(stageUnlocked(lin.save, 'shiban'), '打赢后应开启石阪较技')
const collide = settleBattle(lin.save, 'stage', 'shiban', true, 100)
assert(collide.save.cleared.shiban, '即使 nonce 与上一场相同，打赢的新关也要记已通')
const loseStay = settleBattle(trial, 'stage', 'linjian', false, 200)
assert(!loseStay.save.cleared.linjian, '败北不得推进')
assert(fs.readFileSync('src/trial05-r2.ts','utf8').includes('y: 1016'), '山门关卡滚动区不被页脚木纹盖住')
assert(fs.readFileSync('src/screens/arena.ts','utf8').includes('第${localIndex}关'), '关名写成第N关')
assert(fs.readFileSync('src/screens/warehouse.ts','utf8').includes("if (picking && slot)"), '仓库题匾已烤则不要再写仓库')
assert(!/engine\.text\('返回', WAREHOUSE_BACK/.test(fs.readFileSync('src/screens/warehouse.ts','utf8')), '仓库返回不要叠活字')
assert(!/engine\.text\('返回', BACK/.test(fs.readFileSync('src/screens/duel.ts','utf8')), '论剑返回不要叠活字')
assert(fs.readFileSync('src/screens/battle.ts','utf8').includes('box(16, 22, 140, 71)'), '结算返回尺寸应对齐品质锁')
assert(battleTitleText('stage') === '试剑' && battleTitleText('arena') === '论剑台', '试剑战斗标题写试剑，不要写成试剑台')
assert(fs.readFileSync('src/screens/settings.ts','utf8').includes('input-slot') && !fs.readFileSync('src/chrome.ts','utf8').includes('showModal'), '改名须用已批输入槽，不要系统白框')
assert(fs.readFileSync('src/screens/home.ts','utf8').includes('drawDimToTabs'), '立宗薄礼遮罩须盖到页签以上')
assert(fs.readFileSync('src/screens/battle-panels.ts','utf8').includes('tactic-dim'), '改战术须先盖满遮罩')
assert(fs.readFileSync('src/screens/dispatch.ts','utf8').includes('contentH - TABBAR.y'), '派遣须滚到木框底并避开页签，不要把页脚拉到 160')


assert(fs.existsSync('assets/audio/sfx_saber_hit.mp3'), '刀击专声应在主包')
const saberHash = require('crypto').createHash('sha256').update(fs.readFileSync('assets/audio/sfx_saber_hit.mp3')).digest('hex')
assert(fs.statSync('assets/audio/sfx_saber_hit.mp3').size === 6904 && saberHash === '505d15a2f7882f7aa885e79b47369aaa3c7f1cbf7d5e3bf0447491599520a9b7', '刀击须是已采用的 delivery-v2 正式文件')
const mainManifest = JSON.parse(fs.readFileSync('assets/manifest.json', 'utf8'))
assert(mainManifest.__audio?.sfx_saber_hit?.src === 'assets/audio/sfx_saber_hit.mp3', '刀击须写入主包 __audio')
const extraUi = JSON.parse(fs.readFileSync('extra-ui/manifest.json', 'utf8'))
assert(extraUi['chapter-title-plaque-empty']?.w === 305 && extraUi['chapter-title-plaque-empty']?.h === 51, '空章名匾应按可见壳 305×51 接入 extra-ui')
assert(extraUi['icon-lock-gold']?.w === 58 && extraUi['icon-lock-gold']?.h === 86, '金锁应按可见壳 58×86 接入 extra-ui')
assert(fs.existsSync('extra-ui/img/trial-chapters/chapter-title-plaque-empty.png') && fs.existsSync('extra-ui/img/trial-chapters/icon-lock-gold.png'), 'r1.1 空匾与金锁应在 extra-ui')
const arenaSrc15 = fs.readFileSync('src/screens/arena.ts', 'utf8')
assert(arenaSrc15.includes("drawAsset('chapter-title-plaque-empty'") && arenaSrc15.includes("drawAsset('icon-lock-gold'"), '六章入口须先画空匾再写活字，锁在最上')
assert(arenaSrc15.includes('drawTightMiddotText') && arenaSrc15.includes('drawChapterType'), '章名与锚点间隔点须按墨界收点排')
assert(arenaSrc15.includes('fontFamily: KAITI_FAMILY') && arenaSrc15.includes('typ.nameSize'), '山门关名须用楷体并按 type-spec 字号')
const dispatchSrc = fs.readFileSync('src/screens/dispatch.ts', 'utf8')
assert(!dispatchSrc.includes('需${task.slots}名·空闲') && !dispatchSrc.includes('阵/替'), '派遣不足说明不要用调试句')
assert(dispatchSrc.includes('须派出 ${task.slots} 人') && dispatchSrc.includes('暂无空闲'), '派遣不足须回 r9 汇总句')
assert(dispatchSrc.includes('contentH - FOOTER_H') && dispatchSrc.includes('FOOTER_H = 30'), '派遣页脚须按 30 高木框收住，不要拉长')
const warehouseSrc = fs.readFileSync('src/screens/warehouse.ts', 'utf8')
assert(warehouseSrc.includes('168 / 255') && warehouseSrc.includes('rgba(14, 10, 8'), '仓库详情须用满屏 #0E0A08 透明度 168 暗罩')
assert(warehouseSrc.includes('用于强化装备，不能直接装备。'), '仓库说明须完整写出用于强化装备，不要切掉用')
assert(!warehouseSrc.includes('wrapText(body, 110'), '仓库说明不要在 x=110 居中以免左侧切字')
const battleSrc15 = fs.readFileSync('src/screens/battle.ts', 'utf8')
assert(battleSrc15.includes('qualityOnly') && battleSrc15.includes("fontFamily: KAITI_FAMILY"), '结算活字须用楷体，品质行不得带入数量')
assert(!battleSrc15.includes('void ensureVfxPack()'), '开战不要再空等特效分包')
const appSrc = fs.readFileSync('src/app.ts', 'utf8')
assert(appSrc.includes('isVfxPackReady()') && appSrc.includes('drawVfxGate') && appSrc.includes('retryVfxPack'), '开战前须等 extra-vfx 载入成功，失败可重试')
const vfxSrc = fs.readFileSync('src/vfx/draw-vfx.ts', 'utf8')
assert(vfxSrc.includes('function drawWellGlow') && vfxSrc.includes('slot.portrait.x, slot.portrait.y, slot.portrait.w, slot.portrait.h'), '出手柔金须按井框画')
assert(vfxSrc.includes('if (opacity) drawWellGlow(engine, `vfx:actor-cue-2s-r1/glow-${slot.id}.png`'), 'actor-cue 不得再走整页 drawPageGlow')
assert(vfxSrc.includes('if (hit) drawPageGlow(engine, `vfx:hit-glow-red-purple-r1b/hit-glow-${hit}/glow-${slot.id}.png`, 1)'), '受击红紫光仍走整页 drawPageGlow')
const audioSrcFile = fs.readFileSync('src/audio.ts', 'utf8')
assert(audioSrcFile.includes('flushPendingSfx') && audioSrcFile.includes('pendingSfx'), '专声未注册时不得静默丢掉')
const project = JSON.parse(fs.readFileSync('project.config.json', 'utf8'))
assert(project.appid === '', '工程 AppID 必须仍是空字符串')
assert(!fs.existsSync('assets/audio/sfx_pet_bite.mp3'), '不要把撕咬专声打进主包')


const fontSrc = fs.readFileSync('src/font.ts', 'utf8')
assert(fontSrc.includes('wx.loadFont') && !fontSrc.includes('loadFontFace'), '楷体主路径须是 wx.loadFont，不要用 loadFontFace')
assert(fontSrc.includes("loadFont(PACK_FONT)") || fontSrc.includes("wx.loadFont(path)") || fontSrc.includes('registerFont(PACK_FONT)'), '须在分包成功后再 loadFont 包内路径')
assert(fontSrc.includes('waitFontPack') && fontSrc.includes('loadSubpackage'), '须等 extra-font 分包成功后再读字体')
assert(fontSrc.includes('USER_DATA_PATH') && fontSrc.includes('copyFile'), 'loadFont 包内路径失败后才拷到 USER_DATA_PATH 再试')
assert(!fontSrc.includes('wxfile://') && !fontSrc.includes('http://'), '不要写死 wxfile 或 http 字体路径')
assert(fontSrc.includes('scheduleRetry') && fontSrc.includes('RETRY_BASE_MS') && fontSrc.includes('errMsg'), '字体加载失败须记下原因并退避重试')
assert(fs.readFileSync('game.js','utf8').includes('__qxP') && fs.readFileSync('game.js','utf8').includes('extra-font'), '主包 game.js 须在载入 main 前预加载 extra-font 和 extra-battle')
const appSrc16 = fs.readFileSync('src/app.ts', 'utf8')
const engineAt = appSrc16.indexOf('const engine = new Engine()')
const dirtyAt = appSrc16.indexOf('setFontDirty(() => { engine.dirty = true })')
const kaitiAt = appSrc16.indexOf('ensureKaiti()')
assert(engineAt >= 0 && dirtyAt > engineAt && kaitiAt > dirtyAt, '须先接 setFontDirty 再 ensureKaiti，且都在创建 Engine 之后')
const engineSrc16 = fs.readFileSync('src/engine.ts', 'utf8')
assert(engineSrc16.includes('kaitiFace') && engineSrc16.includes('name === KAITI_FAMILY'), '画布里的 Qingxiao Kaiti 须映射到 loadFont 返回的真名')
const formSrc = fs.readFileSync('src/screens/formation.ts', 'utf8')
const formModel = fs.readFileSync('src/vendor/ui/approved-pages/formation-model.ts', 'utf8')
assert(!formSrc.includes("kind === 'withdraw'") && !formSrc.includes("kind === \"withdraw\""), '布阵页不要再画撤下热区')
assert(!formModel.includes("text('btn-withdraw','撤下')") && !formModel.includes("kind:'withdraw'"), '布阵模型不要再生成撤下按钮，空柜也不出现')
assert(formSrc.includes('swapSlots') && formSrc.includes('下阵') && formSrc.includes('更换') && formSrc.includes('战术'), '已上阵人物点开后可选下阵、更换或战术，并点另一站位换位')
assert(formModel.includes('点开后可选下阵、更换或战术') && formModel.includes('点另一个站位可换位置'), '布阵提示须与新互动一致')
assert(formSrc.includes("action.kind === 'confirm'") && formSrc.includes("action.kind === 'recommend'"), '推荐阵容与确认这套开场阵容须保留')
const formSeed = recommendFormation(freshSave(1_700_000_000_000))
const formA = formSeed.field[0]
const formB = formSeed.field[1]
assert(formA && formB, '推荐阵容应至少两人上场，才能测换位')
const formSwapped = swapFormationSlots(formSeed, { area: 'field', index: 0 }, { area: 'field', index: 1 })
assert(!formSwapped.error && formSwapped.save.field[0] === formB && formSwapped.save.field[1] === formA, '点另一站位应互换位置')
let formAt = formSwapped.save
let emptyAt = formAt.field.findIndex((id) => !id)
if (emptyAt < 0) {
  const cleared = placeUnit(formAt, 'field', 2, null)
  assert(!cleared.error, '应能先空出一个站位')
  formAt = cleared.save
  emptyAt = 2
}
const mover = formAt.field[0]
const formMoved = swapFormationSlots(formAt, { area: 'field', index: 0 }, { area: 'field', index: emptyAt })
assert(!formMoved.error && formMoved.save.field[emptyAt] === mover && !formMoved.save.field[0], '换到空位应是移动')
const stay = formMoved.save.field[1]
const formDown = placeUnit(formMoved.save, 'field', emptyAt, null)
assert(!formDown.error && !formDown.save.field[emptyAt] && formDown.save.field[1] === stay, '再点已上阵人物应可下阵')
const formSwap = placeUnit(formDown.save, 'field', 1, mover)
assert(!formSwap.error && formSwap.save.field[1] === mover && !formSwap.save.field.includes(stay), '点下方未上阵的人应更换该站位')

const startLine = freshSave(1_700_000_000_000)
const startCap = trialCap(currentTrialStage(startLine))
assert(startLine.field.filter(Boolean).length === startCap.field && startLine.bench.every((id) => !id), '开局默认阵容仍按本关试剑上限')
const thirdEarly = placeUnit(startLine, 'bench', 2, startLine.field[0]!)
assert(Boolean(thirdEarly.error) && (thirdEarly.error!.includes('不设替补') || thirdEarly.error!.includes('最多')), '未通关第二章不能提前放入第三替补席: ' + thirdEarly.error)
const recEarly = recommendFormation(startLine)
assert(recEarly.field.filter(Boolean).length === startCap.field && recEarly.bench.filter(Boolean).length === startCap.bench, '未通关第二章时推荐不得超过下一场试剑上限')

let unlocked = { ...startLine, guideStep: 'done' as const, cleared: { ...startLine.cleared, qingtan: 1 } }
const thirdOk = placeUnit(unlocked, 'bench', 2, unlocked.field[0]!)
assert(!thirdOk.error && thirdOk.save.bench[2] === unlocked.field[0], '通关第二章后应能放入第三替补席')
let fullSave = unlocked
for (const id of [...RECOMMENDED_FIELD, ...RECOMMENDED_BENCH]) fullSave = grantDisciple(fullSave, id)
const fullRec = recommendFormation(fullSave)
assert(fullRec.field.filter(Boolean).length === 6, '通关第二章后推荐应布满六人上场')
assert(fullRec.bench.filter(Boolean).length === 3, '通关第二章后推荐应布满三名替补')
assert(formationProblem(fullRec, 'arena') === null, '通关第二章且布满六加三后论剑可出战')
assert(duelChallengeError({ ...fullRec, guideStep: 'done' as const, cleared: { ...fullRec.cleared, qingtan: 1 } }, 'luoxia', 1_700_000_000_000) === null, '通关第二章且阵容与令齐全时应可挑战')
assert(formationProblem(fullRec, 'stage', 'jindan') == null, '通关第二章后试剑允许带满三替补，不再被该关敌人替补数截断: ' + formationProblem(fullRec, 'stage', 'jindan'))

console.log('smoke-ok', {
    result: end.result,
    rounds: end.round,
    logs: end.log.length,
    guide: settled.save.guideStep,
    granted: settled.granted,
    giftHole: giftPlan.hole,
    confirmDelta: Math.round(confirmPlan.scrollDelta),
    extra: isExtraReady(),
  })
})
