import assert from 'node:assert/strict'
import { BEASTS, DISCIPLES, templateOf } from '../src/vendor/data.ts'
import { skillDescForAllyDisplay } from '../src/vendor/logic/skill-desc.ts'
import { allyBeastQualityMul } from '../src/vendor/logic/stats.ts'

function eq(cond: unknown, msg: string) {
  assert.ok(cond, msg)
}

function scaled(ratio: number, quality: number) {
  return Math.round(ratio * quality * 100)
}

const xiong = templateOf('guchun-xiong')
eq(allyBeastQualityMul(xiong) === 1.24, '古椿熊宝倍率')
const xiongBasic = xiong.skills.find((s) => s.slot === 'basic')!
const xiongActive = xiong.skills.find((s) => s.slot === 'active')!
const xiongUlt = xiong.skills.find((s) => s.slot === 'ultimate')!
const xiongPass = xiong.skills.find((s) => s.slot === 'passive')!
eq(xiongBasic.desc === '以树皮厚掌拍出一击，造成攻击 72% 的伤害。', '古椿熊普攻原文')
eq(
  skillDescForAllyDisplay(xiongBasic, xiong) === '以树皮厚掌拍出一击，造成攻击 89% 的伤害。',
  `古椿熊普攻改写：${skillDescForAllyDisplay(xiongBasic, xiong)}`,
)
eq(skillDescForAllyDisplay(xiongActive, xiong) === xiongActive.desc, '古椿熊护盾主动不改（shieldRatio 不乘品质）')
eq(skillDescForAllyDisplay(xiongUlt, xiong) === xiongUlt.desc, '古椿熊护盾绝技不改')
eq(skillDescForAllyDisplay(xiongPass, xiong) === xiongPass.desc, '古椿熊被动不改')

const diao = templateOf('shijin-diao')
const diaoActive = diao.skills.find((s) => s.slot === 'active')!
eq(
  skillDescForAllyDisplay(diaoActive, diao) === '金羽锁住一人，并撕开防御，造成攻击 180% 的伤害，破甲 28%，持续 2 回合。',
  `噬金雕锁羽：${skillDescForAllyDisplay(diaoActive, diao)}`,
)

const hu = templateOf('fentian-hu')
const huBasic = hu.skills.find((s) => s.slot === 'basic')!
eq(
  skillDescForAllyDisplay(huBasic, hu) === '火爪撕开一人，并留下深灼，造成攻击 143% 的伤害，附加攻击 18% 的灼烧，持续 2 回合。',
  `焚天虎焚爪：${skillDescForAllyDisplay(huBasic, hu)}`,
)
eq(skillDescForAllyDisplay(hu.skills.find((s) => s.slot === 'passive')!, hu) === hu.skills.find((s) => s.slot === 'passive')!.desc, '焚天虎被动灼烧不改')

const deer = templateOf('qingwu-linglu')
eq(allyBeastQualityMul(deer) === 1.8, '青梧灵鹿珍倍率')
const deerHeal = deer.skills.find((s) => s.slot === 'active')!
eq(
  skillDescForAllyDisplay(deerHeal, deer) === '为最伤的友方催生气血，恢复攻击 360% 的气血。',
  `青梧灵鹿春生：${skillDescForAllyDisplay(deerHeal, deer)}`,
)
const deerUlt = deer.skills.find((s) => s.slot === 'ultimate')!
eq(
  skillDescForAllyDisplay(deerUlt, deer) === '春意铺开，全队恢复攻击 216% 的气血。',
  `青梧灵鹿万木回春：${skillDescForAllyDisplay(deerUlt, deer)}`,
)
const deerPass = deer.skills.find((s) => s.slot === 'passive')!
eq(skillDescForAllyDisplay(deerPass, deer) === deerPass.desc && deerPass.desc.includes('1.4%'), '青梧灵鹿被动回血不改')

const gui = templateOf('zhenyue-xuangui')
const guiBasic = gui.skills.find((s) => s.slot === 'basic')!
eq(
  skillDescForAllyDisplay(guiBasic, gui) === '缓慢一撞，并为自己补上一层薄盾，造成攻击 112% 的伤害，护盾为防御的 55%。',
  `镇岳玄龟龟息：${skillDescForAllyDisplay(guiBasic, gui)}`,
)
const guiActive = gui.skills.find((s) => s.slot === 'active')!
eq(skillDescForAllyDisplay(guiActive, gui) === guiActive.desc && guiActive.desc.includes('155%'), '镇岳玄龟岩盾不改（纯护盾）')

const luan = templateOf('chiyan-luan')
const luanBasic = luan.skills.find((s) => s.slot === 'basic')!
const shown = skillDescForAllyDisplay(luanBasic, luan)
eq(shown.includes('造成攻击 171% 的伤害'), '赤焰鸾焰羽伤害改写')
eq(shown.includes('附加攻击 12% 的灼烧'), '赤焰鸾灼烧不改')
eq(shown.includes('波及伤害为本次伤害的 38%'), '赤焰鸾波及不改')
eq(shown.includes('持续 2 回合'), '赤焰鸾回合不改')

const li = templateOf('hantan-li')
for (const skill of li.skills) {
  eq(skillDescForAllyDisplay(skill, li) === skill.desc, `灵品寒潭鲤 ${skill.name} 保持原文`)
}
const quan = templateOf('qingzhang-quan')
for (const skill of quan.skills) {
  eq(skillDescForAllyDisplay(skill, quan) === skill.desc, `凡品青嶂犬 ${skill.name} 保持原文`)
}
const ling = DISCIPLES[0]!
for (const skill of ling.skills) {
  eq(skillDescForAllyDisplay(skill, ling) === skill.desc, `弟子 ${ling.name} ${skill.name} 保持原文`)
}

// 全库：说明里被改的数字 = 原 ratio×品质 取整；其它数字保持
const keepRe = /(\d+(?:\.\d+)?)%|\d+/g
for (const beast of BEASTS) {
  const quality = allyBeastQualityMul(beast)
  for (const skill of beast.skills) {
    const shownDesc = skillDescForAllyDisplay(skill, beast)
    if (quality === 1 || skill.slot === 'passive') {
      eq(shownDesc === skill.desc, `${beast.name} ${skill.name} 应保持原文`)
      continue
    }
    const origPct = Math.round(skill.ratio * 100)
    const nextPct = scaled(skill.ratio, quality)
    const origNums = [...skill.desc.matchAll(keepRe)].map((m) => m[0])
    const shownNums = [...shownDesc.matchAll(keepRe)].map((m) => m[0])
    const phrase = new RegExp(`(造成|恢复)攻击 ${origPct}% 的(伤害|气血)`)
    const hasRatioPhrase = phrase.test(skill.desc)
    if (!hasRatioPhrase) {
      eq(shownDesc === skill.desc, `${beast.name} ${skill.name} 无 ratio 伤害/治疗句，应原文`)
      continue
    }
    eq(shownDesc.includes(`攻击 ${nextPct}% 的`), `${beast.name} ${skill.name} 应出现 ${nextPct}%`)
    eq(!shownDesc.match(new RegExp(`(造成|恢复)攻击 ${origPct}% 的(伤害|气血)`)), `${beast.name} ${skill.name} 不应再出现原 ${origPct}% 伤害/治疗`)
    // 其它数字（含灼烧、护盾、波及、次数、回合）保持
    const origRest = origNums.filter((n) => n !== `${origPct}%`)
    const shownRest = shownNums.filter((n) => n !== `${nextPct}%`)
    eq(JSON.stringify(origRest) === JSON.stringify(shownRest), `${beast.name} ${skill.name} 其余数字应保持：${origRest} vs ${shownRest}`)
  }
}

console.log('skill-desc-ok', {
  xiongBasic: skillDescForAllyDisplay(xiongBasic, xiong),
  xiongActive: skillDescForAllyDisplay(xiongActive, xiong),
  diaoActive: skillDescForAllyDisplay(diaoActive, diao),
  huBasic: skillDescForAllyDisplay(huBasic, hu),
  deerHeal: skillDescForAllyDisplay(deerHeal, deer),
})
