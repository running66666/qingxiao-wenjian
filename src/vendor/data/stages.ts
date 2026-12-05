import type { EnemyDef, ItemDrop, Realm, Reward, StageDef, Strategy, SubCondition } from '../types.ts'

export interface StageChapter {
  name: string
  band: Realm
}

export const STAGE_CHAPTERS: StageChapter[] = [
  { name: '山门初问', band: '炼气' },
  { name: '竹海风波', band: '炼气' },
  { name: '药谷问诊', band: '筑基' },
  { name: '夜影临门', band: '筑基' },
  { name: '山外风雷', band: '金丹' },
  { name: '金丹前路', band: '金丹' },
]

function foe(
  name: string,
  templateId: string,
  rank: number,
  layer: number,
  scale: number,
  position: number,
  onField = true,
  extra: Partial<EnemyDef> = {},
): EnemyDef {
  return { name, templateId, rank, layer, scale, position, onField, ...extra }
}

function prize(n: number, first: boolean): Reward {
  if (n === 1) {
    return first
      ? { stones: 220, cultivation: 110, scrolls: 0, pills: 1, points: 0 }
      : { stones: 90, cultivation: 48, scrolls: 0, pills: 0, points: 0 }
  }
  const stones = first ? 200 + n * 16 : 80 + n * 6
  const cultivation = first ? 100 + n * 8 : 42 + n * 3
  let scrolls = 0
  let pills = 0
  if (first) {
    if (n >= 5 && n % 5 === 0) scrolls += 1
    if (n >= 6 && n % 3 === 0) scrolls += 1
    if (n >= 18) scrolls += 1
    if (n >= 10 && n % 5 === 0) pills += 1
    if (n >= 22 && n % 2 === 0) pills += 1
    if (n === 30) {
      scrolls = 3
      pills = 2
    }
  } else if (n >= 15 && n % 5 === 0) {
    scrolls = 1
    if (n >= 25) pills = 1
  }
  return { stones, cultivation, scrolls, pills, points: 0 }
}

function drop(defId: string, chance: number, qty = 1): ItemDrop {
  return { defId, chance, qty }
}

const MATERIAL_IDS = new Set(['mat-fan', 'mat-ling', 'mat-bao', 'mat-zhen'])

function firstClearLoot(n: number): ItemDrop[] {
  const drops: ItemDrop[] = [drop('mat-fan', n <= 10 ? 80 : 45, n >= 20 ? 2 : 1)]
  if (n >= 4 && n <= 12) {
    drops.push(drop('sword-fan', 35), drop('blade-fan', 35), drop('cloth-fan', 30), drop('leather-fan', 30), drop('bone-fan', 30))
  }
  if (n >= 6) drops.push(drop('crit-fan', n === 10 || n === 5 ? 40 : 18))
  if (n >= 8) drops.push(drop('mat-ling', n % 5 === 0 ? 70 : 35))
  if (n >= 11 && n <= 20) {
    drops.push(
      drop('sword-ling', 28),
      drop('blade-ling', 28),
      drop('chain-ling', 24),
      drop('rune-ling', 24),
      drop('lingyu-ling', 24),
      drop('jade-fan', 24),
      drop('shield-ling', 18),
    )
  }
  if (n >= 15) drops.push(drop('mat-bao', n % 5 === 0 ? 50 : 22), drop('break-ling', 16))
  if (n >= 18) {
    drops.push(drop('blade-bao', 18), drop('sword-bao', 18), drop('iron-bao', 16), drop('heal-bao', 14), drop('heart-bao', 14), drop('gather-ling', 14))
  }
  if (n >= 22) drops.push(drop('mat-zhen', n % 5 === 0 ? 40 : 16), drop('spd-bao', 14))
  if (n >= 26) drops.push(drop('sword-zhen', 12), drop('guard-zhen', 12), drop('qingxiao-zhen', 10))
  if (n === 30) drops.push(drop('seal-zhen', 80), drop('sword-zhen', 40), drop('mat-zhen', 100, 2))
  if (n % 5 === 0 && n !== 30) drops.push(drop(n >= 25 ? 'mat-zhen' : n >= 15 ? 'mat-bao' : n >= 10 ? 'mat-ling' : 'mat-fan', 100, 2))
  return drops
}

function lootFor(n: number, first: boolean): ItemDrop[] {
  const firstDrops = firstClearLoot(n)
  if (first) return firstDrops
  const drops: ItemDrop[] = [drop('mat-fan', n <= 12 ? 70 : 40, 1)]
  if (n >= 8) drops.push(drop('mat-ling', n % 5 === 0 ? 55 : 28))
  if (n >= 15) drops.push(drop('mat-bao', n % 5 === 0 ? 40 : 16))
  if (n >= 22) drops.push(drop('mat-zhen', n % 5 === 0 ? 28 : 10))
  for (const item of firstDrops) {
    if (MATERIAL_IDS.has(item.defId)) continue
    drops.push(drop(item.defId, item.chance, item.qty))
  }
  return drops
}

function stage(
  index: number,
  chapter: StageChapter,
  id: string,
  name: string,
  intro: string,
  enemies: EnemyDef[],
): StageDef {
  return {
    id,
    name,
    intro,
    chapter: chapter.name,
    band: chapter.band,
    reward: prize(index, true),
    repeat: prize(index, false),
    drops: lootFor(index, true),
    repeatDrops: lootFor(index, false),
    enemies,
  }
}

const c1 = STAGE_CHAPTERS[0]!
const c2 = STAGE_CHAPTERS[1]!
const c3 = STAGE_CHAPTERS[2]!
const c4 = STAGE_CHAPTERS[3]!
const c5 = STAGE_CHAPTERS[4]!
const c6 = STAGE_CHAPTERS[5]!

export const STAGES: StageDef[] = [
  stage(1, c1, 'shanmen', '山门试剑', '几个过路的散修在山脚讨教，正好拿来试阵。', [
    foe('刀客熊山', 'huo-lieshan', 0, 1, 0.7, 0),
    foe('火狐', 'chiyan-luan', 0, 1, 0.68, 1),
    foe('游侠秦朗', 'ling-qingqiu', 0, 1, 0.7, 3),
    foe('采药女小禾', 'su-wanqing', 0, 1, 0.68, 4),
  ]),
  stage(2, c1, 'xiqu', '溪曲访剑', '山脚溪边又来了几个过路的剑客，想和山门比一招。', [
    foe('溪边剑客', 'shen-wuya', 0, 2, 0.76, 0),
    foe('溪边火鸾', 'chiyan-luan', 0, 2, 0.74, 1),
    foe('行路刀客', 'huo-lieshan', 0, 2, 0.76, 3),
    foe('采药童', 'bai-lu', 0, 2, 0.74, 4),
  ]),
  stage(3, c1, 'linjian', '林间闻风', '山道林荫里有人拦路，说是来寻名师，出手却不客气。', [
    foe('拦路刀卫', 'tie-wushuang', 0, 3, 0.8, 0),
    foe('林间火狐', 'chiyan-luan', 0, 3, 0.78, 1),
    foe('寻师剑徒', 'ling-qingqiu', 0, 3, 0.82, 3),
    foe('暗哨', 'ye-wuhen', 0, 3, 0.8, 4),
    foe('随行刀客', 'huo-lieshan', 0, 2, 0.76, 5),
  ]),
  stage(4, c1, 'shiban', '石阪较技', '青石阪上摆开了场子，散修围观，指名要试青霄的阵法。', [
    foe('阪上刀客', 'huo-lieshan', 0, 4, 0.84, 0),
    foe('守坪龟', 'zhenyue-xuangui', 0, 3, 0.82, 1),
    foe('围观剑修', 'shen-wuya', 0, 4, 0.84, 2),
    foe('比试剑客', 'ling-qingqiu', 0, 4, 0.86, 3),
    foe('看场暗哨', 'ye-wuhen', 0, 3, 0.8, 4),
  ]),
  stage(5, c1, 'yunyan', '云岩守关', '云岩隘口有一伙修士占道，比前面的更齐整，是炼气这一段的硬仗。', [
    foe('隘口刀卫', 'tie-wushuang', 0, 5, 0.9, 0),
    foe('守关刀客', 'huo-lieshan', 0, 5, 0.88, 1),
    foe('隘口金猊', 'pojun-jinni', 0, 5, 0.88, 2),
    foe('守关剑首', 'ling-qingqiu', 0, 5, 0.9, 3),
    foe('随行医修', 'su-wanqing', 0, 5, 0.86, 4),
    foe('崖后暗哨', 'ye-wuhen', 0, 5, 0.88, 5),
  ]),
  stage(6, c2, 'zhuhai', '竹海伏击', '竹海深处有一伙刀盗，前后都埋了人。', [
    foe('竹盗刀手', 'huo-lieshan', 0, 6, 0.88, 0),
    foe('竹盗头目', 'tie-wushuang', 0, 6, 0.9, 1),
    foe('守山火鸾', 'chiyan-luan', 0, 6, 0.86, 2),
    foe('竹盗剑徒', 'shen-wuya', 0, 6, 0.88, 3),
    foe('水寨蛟童', 'xuan-shui-jiao', 0, 6, 0.86, 4),
    foe('竹盗暗哨', 'ye-wuhen', 0, 6, 0.88, 5),
  ]),
  stage(7, c2, 'zhuying', '竹影追寇', '竹盗余党沿溪逃窜，还在林深处设了绊马索。', [
    foe('逃寇刀手', 'huo-lieshan', 0, 7, 0.9, 0),
    foe('林中水蛟', 'xuan-shui-jiao', 0, 7, 0.9, 1),
    foe('绊索暗桩', 'ye-wuhen', 0, 7, 0.92, 2, true, { strategy: '后排优先' as Strategy }),
    foe('余党剑徒', 'shen-wuya', 0, 7, 0.9, 3),
    foe('随行药人', 'bai-lu', 0, 6, 0.86, 4),
    foe('断后刀卫', 'tie-wushuang', 0, 7, 0.9, 5),
  ]),
  stage(8, c2, 'jianquan', '涧泉争渡', '山涧渡口被一帮水修占了，要过对岸只能先过这一阵。', [
    foe('渡口刀卫', 'tie-wushuang', 0, 8, 0.92, 0),
    foe('守渡水蛟', 'xuan-shui-jiao', 0, 8, 0.94, 1),
    foe('泉边刀客', 'huo-lieshan', 0, 7, 0.9, 2),
    foe('水修剑客', 'ling-qingqiu', 0, 8, 0.94, 3),
    foe('渡口医修', 'su-wanqing', 0, 8, 0.9, 4),
    foe('对岸暗香', 'liu-anxiang', 0, 7, 0.9, 5),
  ]),
  stage(9, c2, 'muyuan', '暮猿啼谷', '谷中猿啼不断，有人借着暮色埋伏在两侧崖上。', [
    foe('谷口刀卫', 'huo-lieshan', 0, 8, 0.94, 0),
    foe('崖下玄龟', 'zhenyue-xuangui', 0, 8, 0.94, 1),
    foe('暮色刺客', 'ye-wuhen', 0, 9, 0.96, 2, true, { strategy: '后排优先' as Strategy, sub: '受控满两回合' as SubCondition }),
    foe('谷中剑修', 'shen-wuya', 0, 8, 0.94, 3),
    foe('崖上香使', 'liu-anxiang', 0, 8, 0.94, 4),
    foe('随行火鸾', 'chiyan-luan', 0, 8, 0.92, 5),
  ]),
  stage(10, c2, 'qingtan', '清潭试锋', '清潭边有炼气高峰的客修约战，想在入筑基前再较一次。', [
    foe('潭边刀卫', 'tie-wushuang', 0, 9, 1, 0),
    foe('守潭金猊', 'pojun-jinni', 0, 9, 0.98, 1),
    foe('清潭火鸾', 'chiyan-luan', 0, 9, 0.98, 2),
    foe('客修剑首', 'ling-qingqiu', 0, 9, 1.02, 3),
    foe('随行医修', 'su-wanqing', 0, 9, 0.96, 4),
    foe('潭后影客', 'ye-wuhen', 0, 9, 0.98, 5),
    foe('替补刀客', 'huo-lieshan', 0, 8, 0.92, 6, false),
  ]),
  stage(11, c3, 'jichu', '筑基初遇', '山外来了筑基境的行商护卫，口气很大，阵法也厚了。', [
    foe('商队刀卫', 'tie-wushuang', 1, 1, 0.88, 0),
    foe('护货刀客', 'huo-lieshan', 1, 1, 0.86, 1),
    foe('行商剑客', 'shen-wuya', 1, 1, 0.88, 2),
    foe('护卫头领', 'ling-qingqiu', 1, 1, 0.9, 3),
    foe('随队医修', 'bai-lu', 1, 1, 0.86, 4),
    foe('押运金猊', 'pojun-jinni', 1, 1, 0.88, 5),
  ]),
  stage(12, c3, 'yaogu', '药谷来试', '百草医谷的人上门切磋，治疗拖得很长。', [
    foe('护谷刀卫', 'tie-wushuang', 1, 2, 0.9, 0),
    foe('护谷剑修', 'shen-wuya', 1, 2, 0.88, 1),
    foe('护谷刀卫乙', 'huo-lieshan', 1, 2, 0.88, 2),
    foe('剑客林疏', 'ling-qingqiu', 1, 3, 0.92, 3),
    foe('药童苏蘅', 'su-wanqing', 1, 2, 0.9, 4),
    foe('药童白芍', 'bai-lu', 1, 2, 0.88, 5),
  ]),
  stage(13, c3, 'yaolu', '药露迷径', '谷中药雾弥漫，医修并不急着分胜负，只把人耗在路上。', [
    foe('雾中刀卫', 'tie-wushuang', 1, 3, 0.92, 0),
    foe('药谷刀客', 'huo-lieshan', 1, 3, 0.92, 1),
    foe('雾中水蛟', 'xuan-shui-jiao', 1, 3, 0.9, 2),
    foe('谷中游医', 'su-wanqing', 1, 3, 0.94, 3),
    foe('药雾童子', 'bai-lu', 1, 3, 0.92, 4),
    foe('守径剑修', 'shen-wuya', 1, 3, 0.9, 5),
  ]),
  stage(14, c3, 'caolu', '草庐问诊', '一间草庐里坐着谷外游医，说是来送药，开场却先试剑。', [
    foe('庐外刀卫', 'huo-lieshan', 1, 4, 0.94, 0),
    foe('守庐玄龟', 'zhenyue-xuangui', 1, 4, 0.94, 1),
    foe('庐边暗哨', 'ye-wuhen', 1, 4, 0.92, 2),
    foe('游医先生', 'su-wanqing', 1, 4, 0.96, 3),
    foe('送药童子', 'bai-lu', 1, 4, 0.94, 4),
    foe('陪诊剑客', 'ling-qingqiu', 1, 4, 0.94, 5),
  ]),
  stage(15, c3, 'gukou', '谷口会阵', '药谷谷口排开完整阵法，筑基中段这一仗不能硬闯。', [
    foe('谷口刀卫', 'tie-wushuang', 1, 5, 0.98, 0),
    foe('谷口金猊', 'pojun-jinni', 1, 5, 0.96, 1),
    foe('谷口刀客', 'huo-lieshan', 1, 5, 0.96, 2),
    foe('会阵剑首', 'ling-qingqiu', 1, 5, 1, 3),
    foe('谷口主诊', 'su-wanqing', 1, 5, 0.98, 4),
    foe('谷口药童', 'bai-lu', 1, 5, 0.96, 5),
  ]),
  stage(16, c4, 'yewu', '夜雾临溪', '溪上起了夜雾，对岸人影绰绰，步法却不见于尘。', [
    foe('雾岸刀卫', 'tie-wushuang', 1, 6, 0.96, 0),
    foe('溪中水蛟', 'xuan-shui-jiao', 1, 6, 0.96, 1),
    foe('雾中香使', 'liu-anxiang', 1, 6, 0.98, 2),
    foe('对岸影客', 'ye-wuhen', 1, 6, 0.98, 3, true, { strategy: '后排优先' as Strategy }),
    foe('随行剑修', 'shen-wuya', 1, 6, 0.96, 4),
    foe('雾后刀客', 'huo-lieshan', 1, 6, 0.94, 5),
  ]),
  stage(17, c4, 'anqiao', '暗桥伏香', '山门旧桥上有人遗下香囊，走近才发现前后都是影卫。', [
    foe('桥头铁面', 'tie-wushuang', 1, 7, 0.98, 0),
    foe('桥下水影', 'xuan-shui-jiao', 1, 7, 0.98, 1),
    foe('遗香使', 'liu-anxiang', 1, 7, 1, 2),
    foe('桥上刺客', 'ye-wuhen', 1, 7, 1, 3, true, { strategy: '后排优先' as Strategy, sub: '受控满两回合' as SubCondition }),
    foe('暗香副使', 'liu-anxiang', 1, 7, 0.98, 4),
    foe('桥尾刀影', 'huo-lieshan', 1, 7, 0.96, 5),
  ]),
  stage(18, c4, 'yexi', '夜探无影', '夜里有人摸上山门，身法邪，香也邪。', [
    foe('影卫铁面', 'tie-wushuang', 1, 7, 1, 0),
    foe('水影', 'xuan-shui-jiao', 1, 8, 0.98, 1),
    foe('香影', 'liu-anxiang', 1, 8, 1, 2),
    foe('夜刺客', 'ye-wuhen', 1, 8, 1.04, 3, true, { strategy: '后排优先' as Strategy, sub: '受控满两回合' as SubCondition }),
    foe('暗香使', 'liu-anxiang', 1, 8, 1, 4),
    foe('刀影', 'huo-lieshan', 1, 7, 0.98, 5),
    foe('暗桩', 'ye-wuhen', 1, 7, 0.96, 6, false, { sub: '气血低于三成' as SubCondition }),
  ]),
  stage(19, c4, 'yingbi', '影壁残香', '夜探之后，残香未散，还有人贴着影壁不肯走。', [
    foe('壁下刀卫', 'tie-wushuang', 1, 8, 1, 0),
    foe('残香水蛟', 'xuan-shui-jiao', 1, 8, 1, 1),
    foe('壁后香使', 'liu-anxiang', 1, 8, 1.02, 2),
    foe('不肯走的影', 'ye-wuhen', 1, 8, 1.02, 3, true, { strategy: '后排优先' as Strategy }),
    foe('壁间剑客', 'shen-wuya', 1, 8, 1, 4),
    foe('断后刀影', 'huo-lieshan', 1, 8, 0.98, 5),
  ]),
  stage(20, c4, 'xianyue', '弦月封门', '弦月当空，一队筑基高峰的影修把山门封了半宿。', [
    foe('封门铁卫', 'tie-wushuang', 1, 9, 1.04, 0),
    foe('月下水蛟', 'xuan-shui-jiao', 1, 9, 1.02, 1),
    foe('弦月香使', 'liu-anxiang', 1, 9, 1.04, 2),
    foe('封门刺客', 'ye-wuhen', 1, 9, 1.06, 3, true, { strategy: '后排优先' as Strategy, sub: '受控满两回合' as SubCondition }),
    foe('月下剑修', 'shen-wuya', 1, 9, 1.02, 4),
    foe('封门刀卫', 'huo-lieshan', 1, 9, 1.02, 5),
    foe('替补影卫', 'ye-wuhen', 1, 8, 0.96, 6, false),
    foe('替补医修', 'bai-lu', 1, 8, 0.96, 7, false),
  ]),
  stage(21, c5, 'shanwai', '山外风起', '山外突然来了金丹境的斥候，说只是路过，阵势却不像路过。', [
    foe('斥候刀卫', 'tie-wushuang', 2, 1, 0.9, 0),
    foe('斥候玄龟', 'zhenyue-xuangui', 2, 1, 0.88, 1),
    foe('斥候火鸾', 'chiyan-luan', 2, 1, 0.9, 2),
    foe('斥候剑修', 'ling-qingqiu', 2, 1, 0.92, 3),
    foe('随行医修', 'su-wanqing', 2, 1, 0.88, 4),
    foe('斥候金猊', 'pojun-jinni', 2, 1, 0.9, 5),
  ]),
  stage(22, c5, 'fengmen', '风门过客', '风门岭上过客不停，这一伙金丹修士却停下来要过几招。', [
    foe('岭上刀卫', 'huo-lieshan', 2, 2, 0.92, 0),
    foe('风门玄龟', 'zhenyue-xuangui', 2, 2, 0.92, 1),
    foe('过客剑修', 'shen-wuya', 2, 2, 0.94, 2),
    foe('停步剑首', 'ling-qingqiu', 2, 2, 0.94, 3),
    foe('随行药修', 'bai-lu', 2, 2, 0.9, 4),
    foe('岭上金猊', 'pojun-jinni', 2, 2, 0.92, 5),
  ]),
  stage(23, c5, 'chitang', '赤塘落鸾', '赤塘上空有火鸾盘旋，塘边刀卫也不让人靠近。', [
    foe('塘边刀卫', 'tie-wushuang', 2, 3, 0.94, 0),
    foe('赤塘火鸾', 'chiyan-luan', 2, 3, 0.96, 1),
    foe('塘中金猊', 'pojun-jinni', 2, 3, 0.94, 2),
    foe('守塘剑客', 'ling-qingqiu', 2, 3, 0.96, 3),
    foe('塘边医修', 'su-wanqing', 2, 3, 0.92, 4),
    foe('对岸刀客', 'huo-lieshan', 2, 3, 0.94, 5),
  ]),
  stage(24, c5, 'tieqiao', '铁桥横江', '江上铁桥只容一阵通过，对岸刀甲成列，要硬闯就得先破桥头。', [
    foe('桥头刀卫', 'tie-wushuang', 2, 4, 0.96, 0),
    foe('镇桥玄龟', 'zhenyue-xuangui', 2, 4, 0.96, 1),
    foe('桥上金猊', 'pojun-jinni', 2, 4, 0.96, 2),
    foe('对岸剑首', 'ling-qingqiu', 2, 4, 0.98, 3),
    foe('桥尾医修', 'su-wanqing', 2, 4, 0.94, 4),
    foe('江上水蛟', 'xuan-shui-jiao', 2, 4, 0.94, 5),
    foe('替补刀甲', 'huo-lieshan', 2, 3, 0.9, 6, false),
  ]),
  stage(25, c5, 'leipo', '雷坡对垒', '雷坡上金丹中段的队伍摆开对垒，这一仗要认真养成再上。', [
    foe('坡前刀卫', 'tie-wushuang', 2, 5, 1, 0),
    foe('镇坡玄龟', 'zhenyue-xuangui', 2, 5, 0.98, 1),
    foe('雷坡火鸾', 'chiyan-luan', 2, 5, 1, 2),
    foe('对垒剑首', 'ling-qingqiu', 2, 5, 1.02, 3),
    foe('坡后医修', 'su-wanqing', 2, 5, 0.98, 4),
    foe('破阵金猊', 'pojun-jinni', 2, 5, 1, 5),
    foe('替补影客', 'ye-wuhen', 2, 4, 0.94, 6, false),
    foe('替补灵鹿', 'qingwu-linglu', 2, 4, 0.94, 7, false),
  ]),
  stage(26, c6, 'wuyun', '乌云压岭', '乌云压在青霄后山，岭上有人结阵练手，并不回避来者。', [
    foe('岭上刀卫', 'tie-wushuang', 2, 6, 1.02, 0),
    foe('云中玄龟', 'zhenyue-xuangui', 2, 6, 1, 1),
    foe('压岭火鸾', 'chiyan-luan', 2, 6, 1.02, 2),
    foe('练阵剑修', 'shen-wuya', 2, 6, 1.02, 3),
    foe('岭上医修', 'bai-lu', 2, 6, 0.98, 4),
    foe('云中金猊', 'pojun-jinni', 2, 6, 1.02, 5),
    foe('替补刺客', 'ye-wuhen', 2, 5, 0.96, 6, false),
  ]),
  stage(27, c6, 'hanquan', '寒泉问心', '寒泉边有金丹剑修坐关，见有人来，便起身问这一剑。', [
    foe('泉边刀卫', 'huo-lieshan', 2, 7, 1.02, 0),
    foe('守泉玄龟', 'zhenyue-xuangui', 2, 7, 1.02, 1),
    foe('寒泉金猊', 'pojun-jinni', 2, 7, 1.04, 2),
    foe('问心剑修', 'ling-qingqiu', 2, 7, 1.04, 3),
    foe('旁观医修', 'su-wanqing', 2, 7, 1, 4),
    foe('泉后剑客', 'shen-wuya', 2, 7, 1.02, 5),
    foe('替补火鸾', 'chiyan-luan', 2, 6, 0.98, 6, false),
  ]),
  stage(28, c6, 'shiku', '石窟伏甲', '后山石窟里藏着一队甲士和灵兽，出口只有一条窄道。', [
    foe('窟口刀甲', 'tie-wushuang', 2, 8, 1.04, 0),
    foe('镇窟玄龟', 'zhenyue-xuangui', 2, 8, 1.04, 1),
    foe('窟中金猊', 'pojun-jinni', 2, 8, 1.04, 2),
    foe('伏甲剑首', 'ling-qingqiu', 2, 8, 1.06, 3),
    foe('窟中医修', 'su-wanqing', 2, 8, 1.02, 4),
    foe('窄道影客', 'ye-wuhen', 2, 8, 1.04, 5, true, { strategy: '后排优先' as Strategy }),
    foe('替补刀卫', 'huo-lieshan', 2, 7, 0.98, 6, false),
    foe('替补灵鹿', 'qingwu-linglu', 2, 7, 0.98, 7, false),
  ]),
  stage(29, c6, 'xingyuan', '星垣夜阵', '星垣台下夜阵已成，金丹境的人在此候山门最后一试。', [
    foe('台下刀卫', 'tie-wushuang', 2, 8, 1.06, 0),
    foe('星垣玄龟', 'zhenyue-xuangui', 2, 8, 1.04, 1),
    foe('夜阵火鸾', 'chiyan-luan', 2, 9, 1.06, 2),
    foe('候阵剑首', 'ling-qingqiu', 2, 9, 1.06, 3),
    foe('台下医修', 'su-wanqing', 2, 8, 1.04, 4),
    foe('夜阵影客', 'ye-wuhen', 2, 9, 1.06, 5),
    foe('替补金猊', 'pojun-jinni', 2, 8, 1, 6, false),
    foe('替补水蛟', 'xuan-shui-jiao', 2, 8, 1, 7, false),
  ]),
  stage(30, c6, 'jindan', '金丹前哨', '金丹境的前哨停在山外，六人成阵，还有替补。', [
    foe('前哨刀卫', 'tie-wushuang', 2, 9, 1.06, 0),
    foe('前哨玄龟', 'zhenyue-xuangui', 2, 9, 1.04, 1),
    foe('前哨火鸾', 'chiyan-luan', 2, 9, 1.06, 2),
    foe('前哨剑首', 'ling-qingqiu', 2, 9, 1.08, 3),
    foe('前哨医修', 'su-wanqing', 2, 9, 1.04, 4),
    foe('前哨影客', 'ye-wuhen', 2, 9, 1.06, 5),
    foe('前哨金猊', 'pojun-jinni', 2, 8, 1.02, 6, false),
    foe('前哨灵鹿', 'qingwu-linglu', 2, 8, 1.02, 7, false),
  ]),
]
