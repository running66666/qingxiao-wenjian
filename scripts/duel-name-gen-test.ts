import { freshSave, grantDisciple, recommendFormation, refreshDaily, setDailyRefreshHook, teamPower } from '../src/vendor/logic/save'
import { CHAPTER2_CLEAR_ID } from '../src/vendor/logic/save'
import { RECOMMENDED_BENCH, RECOMMENDED_FIELD } from '../src/vendor/data'
import {
  applyDuelDailyRefresh,
  beginSeekReveal,
  capPower,
  confirmChallenge,
  confirmRematch,
  dismissEncounter,
  generateEncounter,
  luoxiaPower,
  wulingPower,
} from '../src/vendor/logic/duel-sim'
import {
  WAN,
  ORIGINAL_13,
  commitIdentity,
  drawIdentity,
  emblemForSchool,
  emptyLedger,
  isValidNewMaster,
  isValidNewSchool,
  ledgerFromSim,
  masterPool,
  matchSuffix,
  schoolPool,
  schoolPrefixOf,
} from '../src/vendor/logic/duel-name-gen'

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

setDailyRefreshHook(applyDuelDailyRefresh)

const DAY1 = 1_700_000_000_000
const DAY2 = DAY1 + 24 * 60 * 60 * 1000

function readySave(now: number) {
  let save = { ...freshSave(now), guideStep: 'done' as const, cleared: { [CHAPTER2_CLEAR_ID]: true, shanmen: true } }
  for (const id of [...RECOMMENDED_FIELD, ...RECOMMENDED_BENCH]) save = grantDisciple(save, id)
  save = recommendFormation(save)
  return refreshDaily(save, now)
}

// --- filters & 晚 ---
assert(WAN === '\u665A', '晚必须是 U+665A')
assert(!WAN.includes('\u633D'), '不得写成挽')
const wanqing = ORIGINAL_13.find((row) => row.school === '落霞剑庐')!
assert([...wanqing.master].some((ch) => ch === WAN), '周晚晴的晚为 U+665A')
assert(!wanqing.master.includes('\u633D'), '周晚晴不含挽')
assert(!isValidNewMaster('周' + WAN + '晴'), '原套掌门不得作为新掌门')
assert(!isValidNewMaster('裴昭'), '不得抽裴昭')
assert(!isValidNewMaster('谢如霜'), '谢姓不配如霜')
assert(!isValidNewMaster('谢抱雪'), '谢姓不配抱雪')
assert(!isValidNewMaster('谢霜序'), '谢姓不配含霜之名')
assert(!isValidNewMaster('燕雁'), '燕姓不配雁')
assert(isValidNewMaster('燕谦'), '燕谦可用')
assert(!isValidNewMaster('白既安'), '既安为名件，且为原套掌门')
assert(!isValidNewMaster('温既宁'), '名不得以既开头')
assert(!isValidNewMaster('韦昭'), '拒绝表：韦昭')
assert(!isValidNewMaster('江宁'), '拒绝表：江宁')
assert(!isValidNewSchool('暮山山庄', '暮山', '山庄'), '相邻重字不采用')
assert(!isValidNewSchool('落霞剑斋', '落霞', '剑斋'), '原13前缀不得拼新宗门')
assert(!isValidNewSchool('少林剑阁', '少林', '剑阁'), '名门不采用')
assert(isValidNewSchool('临江剑阁', '临江', '剑阁'), '样例宗门应可通过')

// --- emblem, long suffix first ---
assert(emblemForSchool('临江剑阁') === 'luoxia', '剑阁 → luoxia')
assert(emblemForSchool('芦雪阁') === 'youming', '单字阁 → youming，不得被剑阁抢走')
assert(matchSuffix('青霜剑阁')?.suffix === '剑阁', '较长后缀优先：先剑阁再阁')
assert(emblemForSchool('青霜剑阁') === 'luoxia', '原13青霜剑阁仍走 luoxia')
assert(emblemForSchool('截江刀庄') === 'xuantie', '刀庄 → xuantie')
assert(emblemForSchool('绛云刀盟') === 'xuantie', '刀盟 → xuantie')
assert(emblemForSchool('东篱医舍') === 'biluo', '医舍 → biluo')
assert(emblemForSchool('澄心医馆') === 'biluo', '医馆 → biluo')
assert(emblemForSchool('疏桐医庐') === 'biluo', '医庐 → biluo')
assert(emblemForSchool('虎溪山庄') === 'wuling', '山庄 → wuling')
assert(emblemForSchool('白石山居') === 'wuling', '山居 → wuling')
assert(emblemForSchool('归帆津') === 'wuling', '津 → wuling')
assert(emblemForSchool('寒川浦') === 'wuling', '浦 → wuling')
assert(emblemForSchool('夜潮楼') === 'youming', '楼 → youming')
assert(emblemForSchool('五灵山') === 'wuling', '原13五灵山走现有映射')
assert(emblemForSchool('落霞剑庐') === 'luoxia', '原13落霞走现有映射')
assert(schoolPrefixOf('五灵山') === '五灵', '五灵山前缀')
assert(schoolPrefixOf('幽冥阁') === '幽冥', '幽冥阁前缀')

const pool = schoolPool()
const masters = masterPool()
assert(pool.length > 1000, '宗门池应接近字库容量，实际 ' + pool.length)
assert(masters.length > 1000, '掌门池应足够大，实际 ' + masters.length)
assert(ORIGINAL_13.every((row) => pool.some((item) => item.school === row.school)), '原13套仍在池中')
assert(pool.filter((item) => !item.original).every((item) => !['落霞', '玄铁', '碧落', '幽冥', '五灵', '青霜', '赤霞', '澄心', '夜潮', '白鹭', '寒潭', '绛云', '疏桐'].includes(item.prefix)), '新宗门不用原13前缀')
for (const row of pool) {
  if (row.original) continue
  assert(isValidNewSchool(row.school, row.prefix, row.suffix), '池内新宗门应合规: ' + row.school)
  assert(row.emblem === emblemForSchool(row.school), '池内图样稳定: ' + row.school)
}
for (const name of masters) {
  assert(isValidNewMaster(name), '池内掌门应合规: ' + name)
  assert(!name.includes('\u633D'), '掌门不得含挽: ' + name)
  for (const ch of name) {
    if (ch === '晚' || ch === WAN) assert(ch === WAN, '晚码位错误: ' + name)
  }
}

// --- same day ten unique ---
const save0 = readySave(DAY1)
const P = teamPower(save0)
let cur = save0
const day1: { school: string; master: string; prefix: string; emblem: string; score: number; reward: string }[] = []
for (let i = 0; i < 10; i++) {
  const sought = beginSeekReveal(cur, P, DAY1)
  assert(sought.reveal, '第' + (i + 1) + '次寻访应亮出')
  const reveal = sought.reveal!
  day1.push({
    school: reveal.school,
    master: reveal.master,
    prefix: schoolPrefixOf(reveal.school),
    emblem: reveal.emblem,
    score: reveal.displayScore,
    reward: JSON.stringify(reveal.reward),
  })
  assert(reveal.emblem === emblemForSchool(reveal.school), '图样须按后缀/原套稳定对应: ' + reveal.school)
  const fought = confirmChallenge(sought.save, DAY1)
  assert(fought.save, '请战应成功 ' + fought.error)
  cur = dismissEncounter(fought.save!, DAY1)
}
assert(new Set(day1.map((row) => row.school)).size === 10, '同天宗门全名不重复')
assert(new Set(day1.map((row) => row.prefix)).size === 10, '同天宗门前缀不重复')
assert(new Set(day1.map((row) => row.master)).size === 10, '同天掌门全名不重复')
assert(cur.duelSim!.usedSchoolNames?.length === 10, '已用宗门应写入存档')
assert(cur.duelSim!.usedMasterNames?.length === 10, '已用掌门应写入存档')
assert(cur.duelSim!.usedNamePairs?.length === 10, '已用组合应写入存档')

// --- cancel / rematch keep the same set ---
const mid = readySave(DAY1)
const first = beginSeekReveal(mid, P, DAY1)
assert(first.reveal, '取消测试需先亮出')
const snap = {
  school: first.reveal!.school,
  master: first.reveal!.master,
  emblem: first.reveal!.emblem,
  score: first.reveal!.displayScore,
  reward: JSON.stringify(first.reveal!.reward),
  intro: first.reveal!.intro,
  power: first.reveal!.actualPower,
}
const again = beginSeekReveal(first.save, P, DAY1)
assert(again.reveal!.school === snap.school && again.reveal!.master === snap.master, '取消后再寻访名字不重随')
assert(again.reveal!.emblem === snap.emblem, '取消后再寻访图样不重随')
assert(again.reveal!.displayScore === snap.score, '取消后再寻访显示分不重随')
assert(JSON.stringify(again.reveal!.reward) === snap.reward, '取消后再寻访奖励不重随')
assert(again.reveal!.actualPower === snap.power, '取消后再寻访战力不重随')
const fought = confirmChallenge(again.save, DAY1).save!
const rematch = confirmRematch(fought, DAY1).save!
assert(rematch.duelSim!.reveal!.school === snap.school, '再战名字不重随')
assert(rematch.duelSim!.reveal!.emblem === snap.emblem, '再战图样不重随')
assert(rematch.duelSim!.reveal!.displayScore === snap.score, '再战显示分不重随')
assert(JSON.stringify(rematch.duelSim!.reveal!.reward) === snap.reward, '再战奖励不重随')

// --- cross day no reused full names ---
const day2base = refreshDaily(cur, DAY2)
assert(day2base.duelSim!.orderDate !== day2base.duelSim!.dayNameDate || day2base.duelSim!.dayPrefixes?.length === 0, '跨日后当天前缀名单应清空，已用全名仍保留')
assert((day2base.duelSim!.usedSchoolNames ?? []).length === 10, '跨日保留已用宗门')
let day2save = day2base
const day2: { school: string; master: string }[] = []
for (let i = 0; i < 10; i++) {
  const sought = beginSeekReveal(day2save, P, DAY2)
  assert(sought.reveal, '第二天寻访应亮出')
  day2.push({ school: sought.reveal!.school, master: sought.reveal!.master })
  const fought2 = confirmChallenge(sought.save, DAY2)
  day2save = dismissEncounter(fought2.save!, DAY2)
}
const day1Schools = new Set(day1.map((row) => row.school))
const day1Masters = new Set(day1.map((row) => row.master))
for (const row of day2) {
  assert(!day1Schools.has(row.school), '跨天不得再用已用宗门全名: ' + row.school)
  assert(!day1Masters.has(row.master), '跨天不得再用已用掌门全名: ' + row.master)
}
assert(new Set(day2.map((row) => row.school)).size === 10, '第二天宗门仍不重复')
assert(new Set(day2.map((row) => row.master)).size === 10, '第二天掌门仍不重复')

// --- floor/cap must not pin 落霞 / 五灵 ---
const luoxia = luoxiaPower()
const wuling = wulingPower()
const marked = emptyLedger('pin')
for (const row of ORIGINAL_13) {
  marked.usedSchools.push(row.school)
  marked.usedMasters.push(row.master)
  marked.usedPairs.push({ school: row.school, master: row.master })
}
const floorSet = generateEncounter({
  playerPower: Math.round(luoxia * 0.4),
  playerPoints: 0,
  tier: 'muchLower',
  seed: 3,
  ledger: marked,
  today: 'pin',
})
assert(floorSet.school !== '落霞剑庐' && floorSet.master !== '周' + WAN + '晴', '保底不得钉死落霞剑庐·周晚晴，实际 ' + floorSet.school + '·' + floorSet.master)
assert(floorSet.actualPower >= Math.round(luoxia * 0.8), '保底只沿用量级')
const capSet = generateEncounter({
  playerPower: Math.round(wuling * 2),
  playerPoints: 2000,
  tier: 'higher',
  seed: 9,
  ledger: marked,
  today: 'pin',
})
assert(capSet.school !== '五灵山' && capSet.master !== '裴照', '封顶不得钉死五灵山·裴照，实际 ' + capSet.school + '·' + capSet.master)
assert(capSet.actualPower <= capPower() + 1, '封顶只沿用量级')

const floorNames = new Set<string>()
const capNames = new Set<string>()
for (let s = 1; s <= 24; s++) {
  const a = generateEncounter({ playerPower: Math.round(luoxia * 0.4), playerPoints: 0, tier: 'muchLower', seed: s * 19 })
  const b = generateEncounter({ playerPower: Math.round(wuling * 2), playerPoints: 2000, tier: 'higher', seed: s * 23 })
  floorNames.add(a.school + '·' + a.master)
  capNames.add(b.school + '·' + b.master)
}
assert(floorNames.size > 1, '保底名字应从尚未用过的池中抽，不应只有一套')
assert(capNames.size > 1, '封顶名字应从尚未用过的池中抽，不应只有一套')

// --- exhaustion fallback order ---
const allSchools = schoolPool()
const allMasters = masterPool()
let exhausted = emptyLedger('ex')
exhausted = {
  ...exhausted,
  usedSchools: allSchools.map((row) => row.school),
  usedMasters: [],
  usedPairs: allSchools.slice(0, 20).map((row, i) => ({ school: row.school, master: '标记掌门' + i })),
  dayDate: 'ex',
}
const reuse = drawIdentity(exhausted, 77, 'ex')
assert(exhausted.usedSchools.includes(reuse.identity.school), '宗门用尽后应复用旧宗门')
assert(!exhausted.usedMasters.includes(reuse.identity.master), '宗门用尽后应配从未用过的掌门')
assert(allMasters.includes(reuse.identity.master) || isValidNewMaster(reuse.identity.master) || ORIGINAL_13.some((row) => row.master === reuse.identity.master), '回退掌门仍须是池内名字')

let bothGone = commitIdentity(reuse.ledger, reuse.identity, 'ex')
bothGone = {
  ...bothGone,
  usedMasters: uniqueKeep(bothGone.usedMasters.concat(allMasters)),
  dayMasters: [],
  dayPrefixes: [],
  daySchools: [],
}
const earliest = bothGone.usedPairs[0]!
const cycled = drawIdentity(bothGone, 88, 'ex')
assert(cycled.identity.school === earliest.school && cycled.identity.master === earliest.master, '掌门也用尽后应从最早组合循环，实际 ' + cycled.identity.school + '·' + cycled.identity.master)
const second = drawIdentity(cycled.ledger, 89, 'ex')
assert(second.identity.school !== cycled.identity.school || second.identity.master !== cycled.identity.master, '循环时应转向下一组最早组合')

function uniqueKeep(list: string[]) {
  const seen = new Set<string>()
  return list.filter((item) => (seen.has(item) ? false : (seen.add(item), true)))
}

// drawIdentity must not throw when ledger is empty or huge
for (let i = 0; i < 5; i++) {
  const drawn = drawIdentity(emptyLedger('ok'), 100 + i, 'ok')
  assert(drawn.identity.school && drawn.identity.master, '空名单也能抽')
  assert(!drawn.identity.master.includes('\u633D'), '抽到的掌门不含挽')
}

console.log('duel-name-gen-ok', {
  schools: pool.length,
  masters: masters.length,
  day1: day1.map((row) => row.school + '·' + row.master),
  day2: day2.map((row) => row.school + '·' + row.master),
  floor: [...floorNames].slice(0, 4),
  cap: [...capNames].slice(0, 4),
  reuse: reuse.identity.school + '·' + reuse.identity.master,
  cycled: cycled.identity.school + '·' + cycled.identity.master,
})
