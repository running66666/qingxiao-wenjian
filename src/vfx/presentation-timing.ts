import type { TraceAction, TraceStep } from '../vendor/logic/presentation-trace'
import type { CombatWeaponSfxEvent } from '../vendor/types'
import { BATCH5_HIT_TICK } from '../vendor/logic/batch5-vfx-events'
import { APPROVED_HIT_MS } from '../vendor/logic/approved-vfx-events'
export const ACTION_WINDOW_MS = 2000
export const ACTION_GAP_MS = 1000 // Only BETWEEN independent actions; scaled by current speed.
// Four approved shapes use their final 12-tick normalized tables; other shapes stay untouched.
export const PRESENTATION_MAPPING = 'four-normalized-2s-r1+jinni-batch4-r1+batch5-shen-tie-su-r1+approved-through-batch33-r1'
// 连锋 official dual-hit anchors (handoff-lianfeng-dual-hit-anchors-20261126): short-window t2/t5 = 166/415 ms.
// stepAt = 0.083 / 0.2075 on the current 2000 ms action window. Visual stays 830 ms / 10 ticks; do not stretch to 2s.
export const LIANFENG_HIT_MS = [166, 415] as const
// Reused 已审 sfx_sword_slash. delivery-v1/v2 and skill-vfx-sfx-v1 publish no fileEventOffsetMs;
// official reuse note: energy onset 0.0 s, 文件起点几乎贴齐 (量峰约 26 ms is metering, not an auditory event).
export const SWORD_SLASH_FILE_EVENT_OFFSET_MS = 0
export function lianfengSwordStartMs(hitIndex: number, speed: 1 | 2 | 4) {
  const anchor = LIANFENG_HIT_MS[hitIndex <= 0 ? 0 : 1]
  return Math.max(0, anchor / speed - SWORD_SLASH_FILE_EVENT_OFFSET_MS)
}
export type ActionClock = { key: string; progress: number; support: TraceAction['support']; action?: TraceAction }
export function normalizedTick(progress: number, ticks: number) {
  return progress >= 1 ? ticks : Math.max(0, Math.floor((progress + 1e-12) * ticks))
}
// Sub-nanosecond floating-point tolerance, not a new early-hit interval.
export function reachedAt(progress: number, at: number) { return progress + 1e-12 >= at }
export function releaseAt(a: TraceAction) {
  const batch5 = a.batch5?.[0]
  if (batch5) return BATCH5_HIT_TICK[batch5.skillId] / 12
  const approved = a.approved?.[0]
  // 连锋 first-hit release is official short-window t2=166 ms (not the 2s table t2=333).
  if (approved) return APPROVED_HIT_MS[approved.skillId] / ACTION_WINDOW_MS
  if (a.jinni?.length) return 3 / 12 // This approved batch lands after t2 launch, all actual targets together.
  if (a.slash.length || a.bite.length || a.support.length) return 2 / 12
  return .35 // Existing no-art/system action; placeholder until reviewed mapping arrives.
}
export function stepAt(a: TraceAction, s: TraceStep) {
  if (a.approved?.some(e => e.skillId === 'ling-active')) {
    // Official short-window t2/t5 of the 830 ms / 10-tick table, mapped onto the 2000 ms action clock.
    // Do not use 0.35/0.72 placeholders, 2s-table t2/t5 (333/833), or 连射/蝎潮/穿林 stepAts.
    const first = LIANFENG_HIT_MS[0] / ACTION_WINDOW_MS
    const second = LIANFENG_HIT_MS[1] / ACTION_WINDOW_MS
    const groups = Math.max(1, ...a.steps.map(x => x.group))
    return groups <= 1 ? first : first + (second - first) * (s.group - 1) / (groups - 1)
  }
  const dual = a.approved?.find(e => e.skillId === 'yan-active' || e.skillId === 'xie-ult' || e.skillId === 'yuan-ult')
  if (dual) {
    const first = dual.skillId === 'xie-ult' ? 667 / ACTION_WINDOW_MS : 500 / ACTION_WINDOW_MS
    const second = dual.skillId === 'yan-active' ? 1167 / ACTION_WINDOW_MS : 1333 / ACTION_WINDOW_MS
    const groups = Math.max(1, ...a.steps.map(x => x.group))
    return groups <= 1 ? first : first + (second - first) * (s.group - 1) / (groups - 1)
  }
  if (a.approved?.length || a.batch5?.length || a.jinni?.length) return releaseAt(a) // Original target loop order stays in trace; AOE shares one visual hit.
  const groups = Math.max(1, ...a.steps.map(x => x.group)), first = releaseAt(a)
  return groups <= 1 ? first : first + (.72 - first) * (s.group - 1) / (groups - 1)
}
// Official start table from skill-vfx-sfx-delivery-v1. start = max(0, visualAnchor/speed − fileEventOffset).
// Do not divide the 1x 182/170 ms offsets by speed, and do not timestretch the file.
// Roar uses the approved 182/15/0 table against official t2=333 ms (peak ~152 ms).
// Crack–peak gap stays 167 ms; do not align both anchors. Peaks are metering, not auditory events.
export const JINNI_ROAR_START_MS = { 1: 182, 2: 15, 4: 0 } as const
export const JINNI_POJUN_START_MS = { 1: 0, 2: 0, 4: 0 } as const
export const POZHAN_START_MS = { 1: 333, 2: 83, 4: 0 } as const
export const QIANLI_START_MS = { 1: 246, 2: 0, 4: 0 } as const
export const SHIELD_HEAL_REUSE_START_MS = { 1: 333, 2: 167, 4: 83 } as const
// 问剑式: file peak offset 330 ms against short-window t3=249 ms (not the unofficial 500 ms remap). start = max(0, 249/speed − 330).
export const WENJIAN_START_MS = { 1: 0, 2: 0, 4: 0 } as const
// 封海 / 盟心: file starts at apply; short-window apply is 166 ms, not a remapped 2s t2=333.
export const SHORT_APPLY_START_MS = { 1: 166, 2: 83, 4: 42 } as const
export const ZHENDI_START_MS = { 1: 333, 2: 83, 4: 0 } as const
export const LIESHAN_START_MS = { 1: 356, 2: 22, 4: 0 } as const
export const SUOHOU_START_MS = { 1: 331, 2: 81, 4: 0 } as const
export const WUYINGSHA_START_MS = { 1: 445, 2: 112, 4: 0 } as const
export const MIYAN_START_MS = { 1: 327, 2: 77, 4: 0 } as const
export const ANXIANG_START_MS = { 1: 221, 2: 0, 4: 0 } as const
export const HUIFENGCI_START_MS = { 1: 291, 2: 0, 4: 0 } as const
export const SHUANGCAI_START_MS = { 1: 333, 2: 83, 4: 0 } as const
export const QIANSHUANG_START_MS = { 1: 221, 2: 0, 4: 0 } as const
export const ZHANGUAN_START_MS = { 1: 333, 2: 83, 4: 0 } as const
export const POZHEN_START_MS = { 1: 205, 2: 0, 4: 0 } as const
export const HONGZHUANGLING_START_MS = { 1: 28, 2: 0, 4: 0 } as const
export const GUBEN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const YAODUNZHEN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const DUTANG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LUOYAN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const JUEXI_START_MS = { 1: 0, 2: 0, 4: 0 } as const
export const LIANSHE_HIT1_START_MS = { 1: 300, 2: 50, 4: 0 } as const
export const LIANSHE_HIT2_START_MS = { 1: 967, 2: 383, 4: 92 } as const
export const CHUANYANG_START_MS = { 1: 300, 2: 50, 4: 0 } as const
export const CHUNSHENG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const WANMU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const HANCHAO_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const JIAOYIN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const FENTIAN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LUANHUO_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const YANDUN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const ZHENYUE_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const SUOYU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const JINYULIEKONG_START_MS = { 1: 163, 2: 0, 4: 0 } as const
export const KAISHANDI_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LIEZHENDING_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const JINDUCI_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const XIECHAO_HIT1_START_MS = { 1: 467, 2: 133, 4: 0 } as const
export const XIECHAO_HIT2_START_MS = { 1: 1133, 2: 467, 4: 133 } as const
export const CHANZHI_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const WANTENGQIU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const ZONGYUE_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const CHUANLIN_HIT1_START_MS = { 1: 298, 2: 48, 4: 0 } as const
export const CHUANLIN_HIT2_START_MS = { 1: 1000, 2: 334, 4: 0 } as const
export const FUMU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const GUMUCHENGYUAN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const DICHEN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const HANTANYONG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const FUYUAN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const CHAOJIA_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const NINGSHUANG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const BINGPO_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const FENCHENG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LIEYANSI_START_MS = { 1: 164, 2: 0, 4: 0 } as const
export const TUOHUOCHONG_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const RONGYANTA_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LIAOYU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const HUOYU_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const ZHENMEN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const SHIWEI_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const XIANZHEN_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const CHENSHA_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const LIEYUE_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const DILIE_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const SHOUMENFEI_START_MS = { 1: 167, 2: 0, 4: 0 } as const
export const KANSHAN_START_MS = { 1: 167, 2: 0, 4: 0 } as const


// 缺声普攻起播：start = max(0, 0.500s 听审假定命中 / speed − 文件内量峰偏移)。
// 0.500s 只是听审假定，不是已发布视觉锁；文件不变速变调。本命一律 start = 0。
// 撕咬不走本表：按当前 2s 撕咬视觉命中（releaseAt / 第 2 拍）起播，不用量峰 0.075s 当咬合点。
export const BASIC_AND_DESTINY_SFX_START_MS: Record<string, { 1: number; 2: number; 4: number }> = {
  sfx_dianfeng: { 1: 401, 2: 151, 4: 26 },
  sfx_yaozhen: { 1: 442, 2: 192, 4: 67 },
  sfx_luhua: { 1: 464, 2: 214, 4: 89 },
  sfx_yingci: { 1: 450, 2: 200, 4: 75 },
  sfx_xiangren: { 1: 409, 2: 159, 4: 34 },
  sfx_liekou: { 1: 446, 2: 196, 4: 71 },
  sfx_wenzhen: { 1: 438, 2: 188, 4: 63 },
  sfx_yaoren: { 1: 417, 2: 167, 4: 42 },
  sfx_dianmai: { 1: 407, 2: 157, 4: 32 },
  sfx_feixing: { 1: 337, 2: 87, 4: 0 },
  sfx_jinzhua: { 1: 452, 2: 202, 4: 77 },
  sfx_taijiao: { 1: 434, 2: 184, 4: 59 },
  sfx_shuijian: { 1: 378, 2: 128, 4: 3 },
  sfx_yanyu: { 1: 349, 2: 99, 4: 0 },
  sfx_fuchong: { 1: 373, 2: 123, 4: 0 },
  sfx_tongjiao: { 1: 419, 2: 169, 4: 44 },
  sfx_jinzhen: { 1: 454, 2: 204, 4: 79 },
  sfx_tengbian: { 1: 405, 2: 155, 4: 30 },
  sfx_zhaixing: { 1: 336, 2: 86, 4: 0 },
  sfx_shuzhang: { 1: 489, 2: 239, 4: 114 },
  sfx_qinglian: { 1: 481, 2: 231, 4: 106 },
  sfx_shuangxi: { 1: 349, 2: 99, 4: 0 },
  sfx_fenzhua: { 1: 451, 2: 201, 4: 76 },
  sfx_rongzhuang: { 1: 435, 2: 185, 4: 60 },
  sfx_huoxing: { 1: 437, 2: 187, 4: 62 },
  sfx_tuowei: { 1: 415, 2: 165, 4: 40 },
  sfx_yanta: { 1: 442, 2: 192, 4: 67 },
  sfx_pojunxiao: { 1: 0, 2: 0, 4: 0 },
  sfx_chunhui: { 1: 0, 2: 0, 4: 0 },
  sfx_chaomen: { 1: 0, 2: 0, 4: 0 },
  sfx_liaoyuan: { 1: 0, 2: 0, 4: 0 },
  sfx_shanmenbuqing: { 1: 0, 2: 0, 4: 0 },
}

export function skillSfxStartMs(sfx: string, speed: 1 | 2 | 4, skillId?: string): number | null {
  const baked = BASIC_AND_DESTINY_SFX_START_MS[sfx]
  if (baked) return baked[speed]
  if (sfx === 'sfx_jinni_roar') return JINNI_ROAR_START_MS[speed]
  if (sfx === 'sfx_jinni_pojun') return JINNI_POJUN_START_MS[speed]
  if (sfx === 'sfx_pozhan') return POZHAN_START_MS[speed]
  if (sfx === 'sfx_qianli') return QIANLI_START_MS[speed]
  if (sfx === 'sfx_wenjian') return WENJIAN_START_MS[speed]
  if (sfx === 'sfx_fenghai') return SHORT_APPLY_START_MS[speed]
  if (sfx === 'sfx_zhendi') return ZHENDI_START_MS[speed]
  if (sfx === 'sfx_lieshan') return LIESHAN_START_MS[speed]
  if (sfx === 'sfx_suohou') return SUOHOU_START_MS[speed]
  if (sfx === 'sfx_wuyingsha') return WUYINGSHA_START_MS[speed]
  if (sfx === 'sfx_miyan') return MIYAN_START_MS[speed]
  if (sfx === 'sfx_anxiang') return ANXIANG_START_MS[speed]
  if (sfx === 'sfx_huifengci') return HUIFENGCI_START_MS[speed]
  if (sfx === 'sfx_shuangcai') return SHUANGCAI_START_MS[speed]
  if (sfx === 'sfx_qianshuang') return QIANSHUANG_START_MS[speed]
  if (sfx === 'sfx_zhanguan') return ZHANGUAN_START_MS[speed]
  if (sfx === 'sfx_pozhen') return POZHEN_START_MS[speed]
  if (sfx === 'sfx_hongzhuangling') return HONGZHUANGLING_START_MS[speed]
  if (sfx === 'sfx_guben') return GUBEN_START_MS[speed]
  if (sfx === 'sfx_yaodunzhen') return YAODUNZHEN_START_MS[speed]
  if (sfx === 'sfx_dutang') return DUTANG_START_MS[speed]
  if (sfx === 'sfx_luoyan') return LUOYAN_START_MS[speed]
  if (sfx === 'sfx_juexi') return JUEXI_START_MS[speed]
  if (sfx === 'sfx_lianshe_hit1') return LIANSHE_HIT1_START_MS[speed]
  if (sfx === 'sfx_lianshe_hit2') return LIANSHE_HIT2_START_MS[speed]
  if (sfx === 'sfx_chuanyang') return CHUANYANG_START_MS[speed]
  if (sfx === 'sfx_chunsheng') return CHUNSHENG_START_MS[speed]
  if (sfx === 'sfx_wanmu') return WANMU_START_MS[speed]
  if (sfx === 'sfx_hanchao') return HANCHAO_START_MS[speed]
  if (sfx === 'sfx_jiaoyin') return JIAOYIN_START_MS[speed]
  if (sfx === 'sfx_fentian') return FENTIAN_START_MS[speed]
  if (sfx === 'sfx_luanhuo') return LUANHUO_START_MS[speed]
  if (sfx === 'sfx_yandun') return YANDUN_START_MS[speed]
  if (sfx === 'sfx_zhenyue') return ZHENYUE_START_MS[speed]
  if (sfx === 'sfx_suoyu') return SUOYU_START_MS[speed]
  if (sfx === 'sfx_jinyuliekong') return JINYULIEKONG_START_MS[speed]
  if (sfx === 'sfx_kaishandi') return KAISHANDI_START_MS[speed]
  if (sfx === 'sfx_liezhending') return LIEZHENDING_START_MS[speed]
  if (sfx === 'sfx_jinduci') return JINDUCI_START_MS[speed]
  if (sfx === 'sfx_xiechao_hit1') return XIECHAO_HIT1_START_MS[speed]
  if (sfx === 'sfx_xiechao_hit2') return XIECHAO_HIT2_START_MS[speed]
  if (sfx === 'sfx_chanzhi') return CHANZHI_START_MS[speed]
  if (sfx === 'sfx_wantengqiu') return WANTENGQIU_START_MS[speed]
  if (sfx === 'sfx_zongyue') return ZONGYUE_START_MS[speed]
  if (sfx === 'sfx_chuanlin_hit1') return CHUANLIN_HIT1_START_MS[speed]
  if (sfx === 'sfx_chuanlin_hit2') return CHUANLIN_HIT2_START_MS[speed]
  if (sfx === 'sfx_fumu') return FUMU_START_MS[speed]
  if (sfx === 'sfx_gumuchengyuan') return GUMUCHENGYUAN_START_MS[speed]
  if (sfx === 'sfx_dichen') return DICHEN_START_MS[speed]
  if (sfx === 'sfx_hantanyong') return HANTANYONG_START_MS[speed]
  if (sfx === 'sfx_fuyuan') return FUYUAN_START_MS[speed]
  if (sfx === 'sfx_chaojia') return CHAOJIA_START_MS[speed]
  if (sfx === 'sfx_ningshuang') return NINGSHUANG_START_MS[speed]
  if (sfx === 'sfx_bingpo') return BINGPO_START_MS[speed]
  if (sfx === 'sfx_fencheng') return FENCHENG_START_MS[speed]
  if (sfx === 'sfx_lieyansi') return LIEYANSI_START_MS[speed]
  if (sfx === 'sfx_tuohuochong') return TUOHUOCHONG_START_MS[speed]
  if (sfx === 'sfx_rongyanta') return RONGYANTA_START_MS[speed]
  if (sfx === 'sfx_liaoyu') return LIAOYU_START_MS[speed]
  if (sfx === 'sfx_huoyu') return HUOYU_START_MS[speed]
  if (sfx === 'sfx_zhenmen') return ZHENMEN_START_MS[speed]
  if (sfx === 'sfx_shiwei') return SHIWEI_START_MS[speed]
  if (sfx === 'sfx_xianzhen') return XIANZHEN_START_MS[speed]
  if (sfx === 'sfx_chensha') return CHENSHA_START_MS[speed]
  if (sfx === 'sfx_lieyue') return LIEYUE_START_MS[speed]
  if (sfx === 'sfx_dilie') return DILIE_START_MS[speed]
  if (sfx === 'sfx_shoumenfei') return SHOUMENFEI_START_MS[speed]
  if (sfx === 'sfx_kanshan') return KANSHAN_START_MS[speed]
  // Official reuse table for 横刀立/百草回生, plus 清心/甘露/盟心 (heal) and 守锋 (shield). Do not change 回春/铁壁 start times or samples.
  if ((skillId === 'tie-ult' && sfx === 'sfx_shield') || (skillId === 'su-ult' && sfx === 'sfx_heal')) return SHIELD_HEAL_REUSE_START_MS[speed]
  if ((skillId === 'bai-active' || skillId === 'bai-ult' || skillId === 'wei-active') && sfx === 'sfx_heal') {
    return skillId === 'wei-active' ? SHORT_APPLY_START_MS[speed] : SHIELD_HEAL_REUSE_START_MS[speed]
  }
  if (skillId === 'gu-active' && sfx === 'sfx_shield') return SHIELD_HEAL_REUSE_START_MS[speed]
  return null
}

export function cueAt(a: TraceAction, cue: CombatWeaponSfxEvent, speed: 1 | 2 | 4 = 1) {
  if (cue.skillId === 'ling-active' && cue.sfx === 'sfx_sword_slash') {
    const hits = a.sfx.filter(c => c.skillId === 'ling-active' && c.sfx === 'sfx_sword_slash')
    const index = Math.max(0, hits.findIndex(c => c.id === cue.id))
    const startMs = lianfengSwordStartMs(index, speed)
    return (startMs * speed) / ACTION_WINDOW_MS
  }
  const startMs = skillSfxStartMs(cue.sfx, speed, cue.skillId)
  if (startMs != null) return (startMs * speed) / ACTION_WINDOW_MS
  const kind = cue.sfx === 'sfx_heal' ? 'heal' : cue.sfx === 'sfx_shield' ? 'shield' : 'damage'
  const s = a.steps.find(x => x.kind === kind)
  return s ? stepAt(a, s) : releaseAt(a)
}

