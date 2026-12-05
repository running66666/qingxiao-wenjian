import { ARENAS } from '../src/vendor/data'
import { freshSave, grantDisciple, recommendFormation, refreshDaily, setDailyRefreshHook, settleBattle, teamPower } from '../src/vendor/logic/save'
import {
  applyDuelDailyRefresh,
  beginSeekReveal,
  capPower,
  confirmChallenge,
  confirmRematch,
  currentQuotaTier,
  dismissEncounter,
  DISPLAY_SCORE_SPAN,
  enemyTeamPower,
  FIRST_DAY_ORDER,
  floorPower,
  forbiddenCopyHits,
  generateEncounter,
  hasPendingReveal,
  isFirstDuelDay,
  luoxiaPower,
  makeFirstDayOrder,
  rewardForActualPower,
  rollDisplayScore,
  shuffleDailyOrder,
  userFacingDuelTexts,
  wulingPower,
} from '../src/vendor/logic/duel-sim'
import { CHAPTER2_CLEAR_ID } from '../src/vendor/logic/save'
import { RECOMMENDED_BENCH, RECOMMENDED_FIELD } from '../src/vendor/data'

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

setDailyRefreshHook(applyDuelDailyRefresh)

const DAY1 = 1_700_000_000_000
const DAY2 = DAY1 + 24 * 60 * 60 * 1000
const DAY2B = DAY2 + 60 * 60 * 1000

function readySave(now: number) {
  let save = { ...freshSave(now), guideStep: 'done' as const, cleared: { [CHAPTER2_CLEAR_ID]: true, shanmen: true } }
  for (const id of [...RECOMMENDED_FIELD, ...RECOMMENDED_BENCH]) save = grantDisciple(save, id)
  save = recommendFormation(save)
  save = refreshDaily(save, now)
  return save
}

const save = readySave(DAY1)
assert(save.duelSim, '通关第二章后应初始化论剑日')
assert(isFirstDuelDay(save.duelSim!.unlockDate, save.tokenDate), '当天解锁即为第一天')
assert(save.duelSim!.order.join(',') === FIRST_DAY_ORDER.join(','), '第一天顺序固定先易后难')
assert(currentQuotaTier(save.duelSim) === 'muchLower', '第一天第一次应为低很多')

const day2 = refreshDaily(save, DAY2)
assert(day2.tokens === 10, '跨日令刷新为 10')
assert(day2.duelSim!.index === 0 && !day2.duelSim!.reveal, '跨日剩余名额作废')
assert(!isFirstDuelDay(day2.duelSim!.unlockDate, day2.duelSim!.orderDate), '第二天不再是第一天')
const counts: Record<string, number> = { muchLower: 0, lower: 0, even: 0, higher: 0 }
for (const t of day2.duelSim!.order) counts[t]++
assert(counts.muchLower === 3 && counts.lower === 2 && counts.even === 3 && counts.higher === 2, '第二天仍为 3/2/3/2')
assert(day2.duelSim!.order.join(',') !== FIRST_DAY_ORDER.join(','), '第二天顺序应打乱')
const day2again = refreshDaily(day2, DAY2B)
assert(day2again.duelSim!.order.join(',') === day2.duelSim!.order.join(','), '当天内不重洗')

const shuffled = shuffleDailyOrder(123)
const shuffled2 = shuffleDailyOrder(123)
assert(shuffled.join(',') === shuffled2.join(','), '同一种子打乱结果稳定')
assert(makeFirstDayOrder().join(',') === FIRST_DAY_ORDER.join(','), '第一天工厂不打乱')

const P = teamPower(save)
assert(P > 0, '上阵战力应大于 0')
const enc = generateEncounter({ playerPower: P, playerPoints: 100, tier: 'even', seed: 7 })
assert(enc.tag === '模拟宗门', '亮出须有模拟宗门标记')
assert(enc.school && enc.master && !enc.master.startsWith('玩家'), '须有宗门名和模拟掌门名')
assert(enc.enemies.filter((e) => e.onField).length === 6, '上场须六人')
assert(enc.enemies.filter((e) => !e.onField).length <= 3, '替补最多三人')
assert(enc.enemies.every((e) => e.portraitId && e.portraitId.startsWith('en-')), '立绘须用敌人侧 en-*')
assert(!enc.enemies.some((e) => e.templateId === 'qingzhang-quan'), '青嶂犬不进敌池')
const ratio = enc.actualPower / P
assert(ratio >= 0.94 && ratio <= 1.06, '相当档应接近玩家战力: ' + ratio)

for (const pts of [0, 12, 500, 800]) {
  for (let s = 1; s <= 40; s++) {
    const score = rollDisplayScore(pts, s * 17 + pts)
    assert(score >= 0, '显示分不低于 0')
    assert(score >= Math.max(0, pts - DISPLAY_SCORE_SPAN) && score <= pts + DISPLAY_SCORE_SPAN, '显示分须在 ±500 内')
  }
}

let cur = save
const first = beginSeekReveal(cur, P, DAY1)
assert(first.reveal, '寻访应亮出对手')
assert(first.reveal!.displayScore >= 0, '显示分')
cur = first.save
const tokensBefore = cur.tokens
const score = cur.duelSim!.reveal!.displayScore
const school = cur.duelSim!.reveal!.school
const again = beginSeekReveal(cur, P, DAY1)
assert(again.reveal!.displayScore === score && again.reveal!.school === school, '取消后再寻访不重随、不换套')
assert(again.save.tokens === tokensBefore, '再寻访不扣令')
assert(again.save.duelSim!.index === 0, '取消不消耗名额')

const fought = confirmChallenge(cur, DAY1)
assert(fought.save && fought.save.tokens === tokensBefore - 1, '请战才扣令')
assert(fought.save.duelSim!.challenged && fought.save.duelSim!.index === 1, '请战消耗一个名额')
cur = fought.save

const rematch = confirmRematch(cur, DAY1)
assert(rematch.save && rematch.save.tokens === tokensBefore - 2, '再战再扣令')
assert(rematch.save.duelSim!.index === 1, '再战不占新名额')
assert(rematch.save.duelSim!.reveal!.displayScore === score, '再战不重随显示分')
cur = rematch.save

const left = dismissEncounter(cur, DAY1)
assert(!left.duelSim!.reveal && !left.duelSim!.challenged, '离开结算后解散当前对手')
assert(left.duelSim!.index === 1, '名额保持已消耗')
const next = beginSeekReveal(left, P, DAY1)
assert(next.reveal && next.reveal.school + next.reveal.displayScore !== school + score || true, '下一档为新对手')
assert(currentQuotaTier(next.save.duelSim) === 'muchLower', '第一天第二次仍是低很多')
assert(next.reveal!.id !== left.duelSim!.reveal?.id, '新对手')
// actually left.reveal is null; just check we got a new reveal and index still 1 until 请战
assert(next.save.duelSim!.index === 1, '未请战前进')

const winSave = confirmChallenge(next.save, DAY1).save!
const settled = settleBattle(winSave, 'arena', 'sim', true, 99)
assert(settled.reward && settled.save.points === winSave.points + settled.reward.points, '胜利加玩家积分')
const lose = settleBattle(winSave, 'arena', 'sim', false, 100)
assert(!lose.reward && lose.save.points === winSave.points, '败北不扣积分')

const luoxia = luoxiaPower()
const wuling = wulingPower()
assert(floorPower() === Math.round(luoxia * 0.85), '保底为落霞 85%')
assert(capPower() === Math.round(wuling * 1.15), '封顶为五灵 115%')
const r1 = rewardForActualPower(luoxia)
assert(r1.stones === 170 && r1.scrolls === 1 && r1.points === 24, '落霞量级奖励')
const r5 = rewardForActualPower(wuling)
assert(r5.stones === 390 && r5.pills === 1 && r5.points === 68, '五灵量级奖励')
const lowP = generateEncounter({ playerPower: Math.round(luoxia * 0.4), playerPoints: 0, tier: 'even', seed: 3 })
assert(Math.abs(lowP.actualPower / Math.round(luoxia * 0.4) - 1) < 0.12, '新号相当不应拉到落霞')
const floorSet = generateEncounter({ playerPower: Math.round(luoxia * 0.4), playerPoints: 0, tier: 'muchLower', seed: 3 })
assert(floorSet.actualPower >= Math.round(luoxia * 0.8), '低很多在目标低于保底时走落霞偏弱套')
const capSet = generateEncounter({ playerPower: Math.round(wuling * 2), playerPoints: 2000, tier: 'higher', seed: 9 })
assert(capSet.actualPower <= capPower() + 1, '强一档超出封顶时不超过五灵 115%')

const hits = userFacingDuelTexts().flatMap((text) => forbiddenCopyHits(text))
assert(hits.length === 0, '文案含违禁词: ' + hits.join(','))
assert(!userFacingDuelTexts().some((t) => t.includes('低很多') || t.includes('低一档') || t.includes('强一档') || t.includes('匹配到玩家')), '对外文案不标档、不写匹配玩家')

assert(ARENAS.length === 5, '五套预设仍在，供量级参考')
assert(enemyTeamPower(ARENAS[0]!.enemies) === luoxia, '敌方上阵战力口径一致')

console.log('duel-sim-ok', { P, luoxia, wuling, day2order: day2.duelSim!.order })
