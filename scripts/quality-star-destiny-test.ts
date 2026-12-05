import assert from 'node:assert/strict'
import { BEASTS, OFFICIAL_BEASTS, STARTER_BEAST_ID, templateOf } from '../src/vendor/data'
import {
  grantOwnedBeast,
  STAR_COST,
  STAR_MARK,
  STAR_MAX,
  STAR_PERFECT,
  blueStarCount,
  canUpgradeStar,
  clampStar,
  destinyDetail,
  goldStarCount,
  starLabel,
  starMarkDetail,
  starMarkUnlocked,
  starMultiplier,
  upgradeStar,
} from '../src/vendor/logic/askling'
import { freshSave } from '../src/vendor/logic/save'
import { allyBeastQualityMul, ALLY_BEAST_QUALITY_MUL, beastStats } from '../src/vendor/logic/stats'
import { spawnUnit } from '../src/vendor/logic/setup'

export const BEAST_ROLE: Record<string, '输出' | '防御' | '治疗'> = {
  'qingwu-linglu': '治疗',
  'hantan-li': '治疗',
  'qingzhang-quan': '防御',
  'rongyan-niu': '防御',
  'zhenshan-shishi': '防御',
  'guchun-xiong': '防御',
  'chaosheng-ao': '防御',
  'zheyan-xiang': '防御',
  'zhenyue-xuangui': '防御',
}

function roleOf(id: string): '输出' | '防御' | '治疗' {
  return BEAST_ROLE[id] ?? '输出'
}

function eq(cond: unknown, msg: string) {
  assert.ok(cond, msg)
}

eq(STAR_MARK === 5, '星纹应在五星开放')
eq(STAR_PERFECT === 5, '圆满仍在五星')
eq(STAR_MAX === 10, '蓝星上限为五蓝星（总 10）')
eq(JSON.stringify([STAR_COST[6], STAR_COST[7], STAR_COST[8], STAR_COST[9], STAR_COST[10]]), JSON.stringify([320, 480, 640, 800, 960]))
eq(clampStar(11) === 10 && clampStar(0) === 1, 'clampStar 1–10')
eq(starMultiplier(5) === 1.24, '五星 1.24')
eq(Math.abs(starMultiplier(10) - 1.54) < 1e-9, '五蓝星 1.54')
eq(goldStarCount(5) === 5 && blueStarCount(5) === 0, '五金星')
eq(goldStarCount(7) === 3 && blueStarCount(7) === 2, '两蓝三金')
eq(goldStarCount(10) === 0 && blueStarCount(10) === 5, '五蓝星')
eq(starLabel(7) === '蓝二星', starLabel(7))
eq(!starMarkUnlocked(4) && starMarkUnlocked(5) && starMarkUnlocked(8), '星纹五星解锁')

const gui = templateOf('zhenyue-xuangui')
eq(starMarkDetail(gui, 4)?.desc.startsWith('星纹（五星，未解锁）'), '未满五星星纹文案')
eq(starMarkDetail(gui, 5)?.desc.startsWith('星纹已解锁'), '五星星纹已解锁')

const jinni = templateOf('pojun-jinni')
const d1 = destinyDetail(jinni, 1)
eq(d1 && d1.name === '破军啸' && d1.locked?.includes('圆满（五星，未解锁）'), '本命未圆满带锁定说明')
const d5 = destinyDetail(jinni, 5)
eq(d5 && !d5.locked && d5.desc.includes('圆满后'), '五星本命含圆满强化')
eq(destinyDetail(templateOf('hantan-li'), 5) === null, '灵品没有本命')
eq(destinyDetail(templateOf('shijin-diao'), 5) === null, '宝品没有本命')
eq(destinyDetail(templateOf(STARTER_BEAST_ID), 5) === null, '青嶂犬没有本命')

let save = grantOwnedBeast(freshSave(1), 'rongyan-niu', 1)
save = { ...save, essences: { 灵: 10000, 宝: 0, 珍: 0 } }
eq(canUpgradeStar(save, STARTER_BEAST_ID).ok === false, '青嶂犬不参与升星')
eq(canUpgradeStar(save, 'rongyan-niu').cost === 20, '1→2 耗 20')
for (let s = 1; s < 10; s++) {
  save = { ...save, beasts: { ...save.beasts, 'rongyan-niu': { ...save.beasts['rongyan-niu']!, star: s } }, essences: { 灵: 10000, 宝: 0, 珍: 0 } }
  const gate = canUpgradeStar(save, 'rongyan-niu')
  eq(gate.ok && gate.cost === STAR_COST[s + 1], `升到 ${starLabel(s + 1)} 消耗 ${STAR_COST[s + 1]}`)
  const next = upgradeStar(save, 'rongyan-niu')
  eq(!next.error && next.save.beasts['rongyan-niu']!.star === s + 1, `成功升到 ${s + 1}`)
  if (s + 1 === 5) eq(next.note?.includes('星纹与圆满'), next.note)
}
save = { ...save, beasts: { ...save.beasts, 'rongyan-niu': { ...save.beasts['rongyan-niu']!, star: 10 } } }
eq(canUpgradeStar(save, 'rongyan-niu').reason === '已至五蓝星。', '满蓝星不可再升')

eq(ALLY_BEAST_QUALITY_MUL.凡 === 1 && ALLY_BEAST_QUALITY_MUL.灵 === 1, '凡/灵倍率 1（已够高不下调）')
eq(ALLY_BEAST_QUALITY_MUL.宝 === 1.24 && ALLY_BEAST_QUALITY_MUL.珍 === 1.8, '宝 1.24 珍 1.8')

const progress = { stage: '幼兽' as const, level: 1, star: 1 }
const groups: Record<string, { id: string; quality: string; atk: number; hp: number; def: number }[]> = { 输出: [], 防御: [], 治疗: [] }
for (const beast of BEASTS) {
  const stats = beastStats(beast, progress)
  groups[roleOf(beast.id)]!.push({
    id: beast.id,
    quality: beast.quality ?? '凡',
    atk: stats.atk,
    hp: stats.hp,
    def: stats.def,
  })
}

const ORDER = ['凡', '灵', '宝', '珍'] as const
function checkGap(role: string, key: 'atk' | 'hp' | 'def') {
  const rows = groups[role]!
  for (let i = 1; i < ORDER.length; i++) {
    const prev = ORDER[i - 1]
    const next = ORDER[i]
    const a = rows.filter((r) => r.quality === prev)
    const b = rows.filter((r) => r.quality === next)
    if (!a.length || !b.length) continue
    const prevMax = Math.max(...a.map((r) => r[key]))
    const nextMin = Math.min(...b.map((r) => r[key]))
    const floor = prevMax * 1.2
    eq(nextMin + 1e-9 >= floor, `${role} ${key} ${prev}→${next} 最弱 ${nextMin} < 最强 ${prevMax}×1.2=${floor}`)
  }
}
checkGap('输出', 'atk')
checkGap('防御', 'hp')
checkGap('防御', 'def')
checkGap('治疗', 'atk')

const deer = beastStats(templateOf('qingwu-linglu'), progress)
const carp = beastStats(templateOf('hantan-li'), progress)
eq(deer.atk >= carp.atk * 1.2, `珍鹿攻击 ${deer.atk} < 灵鲤 ${carp.atk}×1.2`)

const ally = spawnUnit({
  uid: 'a', templateId: 'pojun-jinni', side: 'ally', position: 0, onField: true,
  stats: { hp: 1, atk: 1, def: 1, spd: 1, crit: 1 },
})
const foe = spawnUnit({
  uid: 'f', templateId: 'pojun-jinni', side: 'foe', position: 0, onField: true,
  stats: { hp: 1, atk: 1, def: 1, spd: 1, crit: 1 },
})
const base = templateOf('pojun-jinni').skills.find((s) => s.slot === 'basic')!.ratio
eq(Math.abs(ally.skills.find((s) => s.slot === 'basic')!.ratio - base * 1.8) < 1e-9, '己方珍品技能倍率含品质')
eq(Math.abs(foe.skills.find((s) => s.slot === 'basic')!.ratio - base) < 1e-9, '敌人不吃己方品质倍率')
eq(allyBeastQualityMul(templateOf('pojun-jinni')) === 1.8, '珍倍率')
eq(allyBeastQualityMul(templateOf('hantan-li')) === 1, '灵倍率 1')
eq(allyBeastQualityMul(templateOf('qingzhang-quan')) === 1, '青嶂犬凡品基线')

// 官方针不应被改组
eq(OFFICIAL_BEASTS.every((b) => b.id !== STARTER_BEAST_ID), '青嶂犬仍不在官池')
console.log('quality-star-destiny-ok', {
  mul: ALLY_BEAST_QUALITY_MUL,
  deerAtk: deer.atk,
  carpAtk: carp.atk,
  roles: Object.fromEntries(['输出', '防御', '治疗'].map((r) => [r, groups[r]!.map((x) => `${x.quality}:${x.id}`)])),
})
