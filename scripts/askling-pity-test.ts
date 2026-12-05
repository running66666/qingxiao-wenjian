import { FIRST_STAGE_ID } from '../src/vendor/logic/guide'
import { freshSave } from '../src/vendor/logic/save'
import { PITY_ZHEN, performAsk, poolQualities, qualityWeights, RAW_QUALITY_WEIGHT } from '../src/vendor/logic/askling'

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

const now = 1_700_000_000_000
const base = freshSave(now)
const ready = {
  ...base,
  guideStep: 'done' as const,
  cleared: { ...base.cleared, [FIRST_STAGE_ID]: true },
  incense: 99,
  askCount: 0,
}

assert(poolQualities(ready).join('') === '灵宝珍', '问灵开放后应为全池灵宝珍')
const w = qualityWeights(poolQualities(ready))
assert(Math.abs(w.灵 - 0.7) < 1e-9 && Math.abs(w.宝 - 0.25) < 1e-9 && Math.abs(w.珍 - 0.05) < 1e-9, '权重 70/25/5')
assert(RAW_QUALITY_WEIGHT.灵 === 70 && RAW_QUALITY_WEIGHT.宝 === 25 && RAW_QUALITY_WEIGHT.珍 === 5, '原始权重')
assert(PITY_ZHEN === 30, '三十抽保底')

// rng always rolls 灵 (0 < 0.70). Last-draw force must not turn these into 珍.
const alwaysLing = () => 0
let save = { ...ready, askCount: 0 }
const singles: string[] = []
for (let i = 0; i < 5; i++) {
  const r = performAsk(save, 1, alwaysLing)
  assert(!r.error, '单抽不应失败: ' + r.error)
  assert(r.results[0], '单抽应有结果')
  singles.push(r.results[0]!.quality)
  save = r.save
}
assert(singles.every((q) => q === '灵'), '连续单抽不得被强制为珍: ' + singles.join(','))
assert(save.askCount === 5, '未出珍时问灵计数应累加')

save = { ...ready, askCount: 0, incense: 99 }
const ten = performAsk(save, 10, alwaysLing)
assert(!ten.error && ten.results.length === 10, '十连应有十个结果')
assert(ten.results.every((row) => row.quality === '灵'), '十连最后一抽不得因本轮未出珍而被强制为珍: ' + ten.results.map((r) => r.quality).join(','))
assert(ten.save.askCount === 10, '十连未出珍计数应为 10')

// 第 30 抽保底
save = { ...ready, askCount: 29, incense: 99 }
const pity = performAsk(save, 1, alwaysLing)
assert(!pity.error && pity.results[0]?.quality === '珍', '第 30 抽应保底为珍')
assert(pity.save.askCount === 0, '出珍后计数清零')

// 十连跨过保底：从 25 计起，第 5 抽（累计 30）为珍，其后按权重（此处恒为灵）
save = { ...ready, askCount: 25, incense: 99 }
const tenPity = performAsk(save, 10, alwaysLing)
assert(tenPity.results.length === 10, '十连长度')
const firstZhen = tenPity.results.findIndex((row) => row.quality === '珍')
assert(firstZhen === 4, '十连中第 5 抽应为保底珍，实为 ' + firstZhen)
assert(tenPity.results.slice(5).every((row) => row.quality === '灵'), '保底之后不得再强制出珍')
assert(tenPity.save.askCount === 5, '保底后继续计数')

// 青嶂犬不进池：performAsk results should never be qingzhang-quan
for (const row of [...singles.map(() => null), ...ten.results, ...pity.results, ...tenPity.results]) {
  if (row && 'id' in row) assert(row.id !== 'qingzhang-quan', '青嶂犬不得进池')
}

console.log('askling-pity-ok')
