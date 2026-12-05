export const SWORD_SLASH_SKILL_IDS = [
  'ling-basic',
  'xie-frost-basic',
  'gu-basic',
] as const

export const SABER_HIT_SKILL_IDS = [
  'tie-basic',
  'huo-basic',
  'wei-basic',
] as const

export const ENABLED_COMBAT_WEAPON_SFX = ['sfx_sword_slash', 'sfx_saber_hit'] as const
export const UNUSED_COMBAT_SFX = ['sfx_hit', 'sfx_block'] as const

export type EnabledCombatWeaponSfx = (typeof ENABLED_COMBAT_WEAPON_SFX)[number]
export type EnabledSkillSfx = EnabledCombatWeaponSfx | 'sfx_heal' | 'sfx_shield' | 'sfx_jinni_roar' | 'sfx_jinni_pojun' | 'sfx_pozhan' | 'sfx_qianli' | 'sfx_wenjian' | 'sfx_fenghai' | 'sfx_zhendi' | 'sfx_lieshan' | 'sfx_suohou' | 'sfx_wuyingsha' | 'sfx_miyan' | 'sfx_anxiang' | 'sfx_huifengci' | 'sfx_shuangcai' | 'sfx_qianshuang' | 'sfx_zhanguan' | 'sfx_pozhen' | 'sfx_hongzhuangling' | 'sfx_guben' | 'sfx_yaodunzhen' | 'sfx_dutang' | 'sfx_luoyan' | 'sfx_juexi' | 'sfx_lianshe_hit1' | 'sfx_lianshe_hit2' | 'sfx_chuanyang' | 'sfx_chunsheng' | 'sfx_wanmu' | 'sfx_hanchao' | 'sfx_jiaoyin' | 'sfx_fentian' | 'sfx_luanhuo' | 'sfx_yandun' | 'sfx_zhenyue' | 'sfx_suoyu' | 'sfx_jinyuliekong' | 'sfx_kaishandi' | 'sfx_liezhending' | 'sfx_jinduci' | 'sfx_xiechao_hit1' | 'sfx_xiechao_hit2' | 'sfx_chanzhi' | 'sfx_wantengqiu' | 'sfx_zongyue' | 'sfx_chuanlin_hit1' | 'sfx_chuanlin_hit2' | 'sfx_fumu' | 'sfx_gumuchengyuan' | 'sfx_dichen' | 'sfx_hantanyong' | 'sfx_fuyuan' | 'sfx_chaojia' | 'sfx_ningshuang' | 'sfx_bingpo' | 'sfx_fencheng' | 'sfx_lieyansi' | 'sfx_tuohuochong' | 'sfx_rongyanta' | 'sfx_liaoyu' | 'sfx_huoyu' | 'sfx_zhenmen' | 'sfx_shiwei' | 'sfx_xianzhen' | 'sfx_chensha' | 'sfx_lieyue' | 'sfx_dilie' | 'sfx_shoumenfei' | 'sfx_kanshan' | 'sfx_dianfeng' | 'sfx_yaozhen' | 'sfx_luhua' | 'sfx_yingci' | 'sfx_xiangren' | 'sfx_liekou' | 'sfx_wenzhen' | 'sfx_yaoren' | 'sfx_dianmai' | 'sfx_feixing' | 'sfx_jinzhua' | 'sfx_taijiao' | 'sfx_shuijian' | 'sfx_yanyu' | 'sfx_fuchong' | 'sfx_tongjiao' | 'sfx_jinzhen' | 'sfx_tengbian' | 'sfx_zhaixing' | 'sfx_shuzhang' | 'sfx_qinglian' | 'sfx_shuangxi' | 'sfx_fenzhua' | 'sfx_rongzhuang' | 'sfx_huoxing' | 'sfx_tuowei' | 'sfx_yanta' | 'sfx_pet_bite' | 'sfx_pojunxiao' | 'sfx_chunhui' | 'sfx_chaomen' | 'sfx_liaoyuan' | 'sfx_shanmenbuqing'
export type UnusedCombatSfx = (typeof UNUSED_COMBAT_SFX)[number]
export type CombatSfxSource = 'skill' | 'counter'

export interface CombatWeaponSfxEvent {
  id: number
  sfx: EnabledSkillSfx
  skillId: string
  source: CombatSfxSource
}

const SWORD = new Set<string>(SWORD_SLASH_SKILL_IDS)
const SABER = new Set<string>(SABER_HIT_SKILL_IDS)

export function weaponSfxForDamagingSkill(skillId: string, damage: boolean): EnabledCombatWeaponSfx | null {
  if (!damage) return null
  if (SWORD.has(skillId)) return 'sfx_sword_slash'
  if (SABER.has(skillId)) return 'sfx_saber_hit'
  return null
}

export function discardCombatSfxQueue<T extends { sfxEvents: CombatWeaponSfxEvent[] }>(state: T): T {
  if (state.sfxEvents.length === 0) return state
  return { ...state, sfxEvents: [] }
}

export function stripCombatPresentation<T extends { sfxEvents: CombatWeaponSfxEvent[]; sfxSeq: number; basicSlashEvents?: unknown; basicSlashSeq?: number; petBiteEvents?: unknown; petBiteSeq?: number }>(state: T) {
  const { sfxEvents: _events, sfxSeq: _seq, basicSlashEvents: _slash, basicSlashSeq: _slashSeq, petBiteEvents: _bite, petBiteSeq: _biteSeq, ...rest } = state
  return rest
}

/** 已批视觉金猊两招：一招一次。不要用刀剑或撕咬顶替。 */
export function jinniSfxFor(skillId: string): EnabledSkillSfx | null {
  if (skillId === 'jinni-active') return 'sfx_jinni_roar'
  if (skillId === 'jinni-ult') return 'sfx_jinni_pojun'
  return null
}

/** 已批视觉第五批：破绽/一剑千里各一招一次。不要用刀剑或待审问剑顶替。横刀立/百草回生复用已审护盾/治疗，不在此映射。 */
export function batch5SfxFor(skillId: string): EnabledSkillSfx | null {
  if (skillId === 'shen-active') return 'sfx_pozhan'
  if (skillId === 'shen-ult') return 'sfx_qianli'
  return null
}

/** New approved dedicated SFX. Returns null for reuse (连锋两次已审剑斩走 approvedSfxListFor；治疗护盾复用走原路径). 固本/药盾阵用专用新声，仍跳过通用治疗/护盾。 */
export function approvedSfxFor(skillId: string): EnabledSkillSfx | null {
  if (skillId === 'ling-ult') return 'sfx_wenjian'
  if (skillId === 'lu-active') return 'sfx_fenghai'
  if (skillId === 'huo-active') return 'sfx_zhendi'
  if (skillId === 'huo-ult') return 'sfx_lieshan'
  if (skillId === 'ye-active') return 'sfx_suohou'
  if (skillId === 'ye-ult') return 'sfx_wuyingsha'
  if (skillId === 'liu-active') return 'sfx_miyan'
  if (skillId === 'liu-ult') return 'sfx_anxiang'
  if (skillId === 'gu-ult') return 'sfx_huifengci'
  if (skillId === 'xie-frost-active') return 'sfx_shuangcai'
  if (skillId === 'xie-frost-ult') return 'sfx_qianshuang'
  if (skillId === 'qi-active') return 'sfx_zhanguan'
  if (skillId === 'qi-ult') return 'sfx_pozhen'
  if (skillId === 'wei-ult') return 'sfx_hongzhuangling'
  if (skillId === 'wen-active') return 'sfx_guben'
  if (skillId === 'wen-ult') return 'sfx_yaodunzhen'
  if (skillId === 'ji-active') return 'sfx_dutang'
  if (skillId === 'ji-ult') return 'sfx_luoyan'
  if (skillId === 'lu-ult') return 'sfx_juexi'
  if (skillId === 'yan-ult') return 'sfx_chuanyang'
  if (skillId === 'deer-active') return 'sfx_chunsheng'
  if (skillId === 'deer-ult') return 'sfx_wanmu'
  if (skillId === 'jiao-active') return 'sfx_hanchao'
  if (skillId === 'jiao-ult') return 'sfx_jiaoyin'
  if (skillId === 'luan-active') return 'sfx_fentian'
  if (skillId === 'luan-ult') return 'sfx_luanhuo'
  if (skillId === 'gui-active') return 'sfx_yandun'
  if (skillId === 'gui-ult') return 'sfx_zhenyue'
  if (skillId === 'diao-active') return 'sfx_suoyu'
  if (skillId === 'diao-ult') return 'sfx_jinyuliekong'
  if (skillId === 'xi-active') return 'sfx_kaishandi'
  if (skillId === 'xi-ult') return 'sfx_liezhending'
  if (skillId === 'xie-active') return 'sfx_jinduci'
  if (skillId === 'mang-active') return 'sfx_chanzhi'
  if (skillId === 'mang-ult') return 'sfx_wantengqiu'
  if (skillId === 'yuan-active') return 'sfx_zongyue'
  if (skillId === 'xiong-active') return 'sfx_fumu'
  if (skillId === 'xiong-ult') return 'sfx_gumuchengyuan'
  if (skillId === 'li-active') return 'sfx_dichen'
  if (skillId === 'li-ult') return 'sfx_hantanyong'
  if (skillId === 'ao-active') return 'sfx_fuyuan'
  if (skillId === 'ao-ult') return 'sfx_chaojia'
  if (skillId === 'shuang-active') return 'sfx_ningshuang'
  if (skillId === 'shuang-ult') return 'sfx_bingpo'
  if (skillId === 'fen-active') return 'sfx_fencheng'
  if (skillId === 'fen-ult') return 'sfx_lieyansi'
  if (skillId === 'niu-active') return 'sfx_tuohuochong'
  if (skillId === 'niu-ult') return 'sfx_rongyanta'
  if (skillId === 'ya-active') return 'sfx_liaoyu'
  if (skillId === 'ya-ult') return 'sfx_huoyu'
  if (skillId === 'shishi-active') return 'sfx_zhenmen'
  if (skillId === 'shishi-ult') return 'sfx_shiwei'
  if (skillId === 'e-active') return 'sfx_xianzhen'
  if (skillId === 'e-ult') return 'sfx_chensha'
  if (skillId === 'xiang-active') return 'sfx_lieyue'
  if (skillId === 'xiang-ult') return 'sfx_dilie'
  if (skillId === 'quan-active') return 'sfx_shoumenfei'
  if (skillId === 'quan-ult') return 'sfx_kanshan'
  const basic = BASIC_AND_DESTINY_SFX[skillId]
  if (basic) return basic
  return null
}

/** 已采用专声普攻、撕咬与五记本命。焰羽/火星/岩踏溅射共用一条；灵契追击走同一 skillId。撕咬必须是 sfx_pet_bite。 */
export const BASIC_AND_DESTINY_SFX: Record<string, EnabledSkillSfx> = {
  'shen-basic': 'sfx_dianfeng',
  'su-basic': 'sfx_yaozhen',
  'bai-basic': 'sfx_luhua',
  'ye-basic': 'sfx_yingci',
  'liu-basic': 'sfx_xiangren',
  'qi-basic': 'sfx_liekou',
  'wen-basic': 'sfx_wenzhen',
  'ji-basic': 'sfx_yaoren',
  'lu-basic': 'sfx_dianmai',
  'yan-basic': 'sfx_feixing',
  'jinni-basic': 'sfx_jinzhua',
  'deer-basic': 'sfx_taijiao',
  'jiao-basic': 'sfx_shuijian',
  'luan-basic': 'sfx_yanyu',
  'diao-basic': 'sfx_fuchong',
  'xi-basic': 'sfx_tongjiao',
  'xie-basic': 'sfx_jinzhen',
  'mang-basic': 'sfx_tengbian',
  'yuan-basic': 'sfx_zhaixing',
  'xiong-basic': 'sfx_shuzhang',
  'li-basic': 'sfx_qinglian',
  'shuang-basic': 'sfx_shuangxi',
  'fen-basic': 'sfx_fenzhua',
  'niu-basic': 'sfx_rongzhuang',
  'ya-basic': 'sfx_huoxing',
  'e-basic': 'sfx_tuowei',
  'xiang-basic': 'sfx_yanta',
  'quan-basic': 'sfx_pet_bite',
  'pojun-xiao': 'sfx_pojunxiao',
  'chun-hui': 'sfx_chunhui',
  'chao-men': 'sfx_chaomen',
  'liao-yuan': 'sfx_liaoyuan',
  'shanmen-buqing': 'sfx_shanmenbuqing',
}

export function destinySfxFor(id: string): EnabledSkillSfx | null {
  if (id === 'pojun-xiao') return 'sfx_pojunxiao'
  if (id === 'chun-hui') return 'sfx_chunhui'
  if (id === 'chao-men') return 'sfx_chaomen'
  if (id === 'liao-yuan') return 'sfx_liaoyuan'
  if (id === 'shanmen-buqing') return 'sfx_shanmenbuqing'
  return null
}
/** 连射 / 蝎潮 / 穿林各两条可独立起播的短文件；连锋在两锚各触发一次已审 sfx_sword_slash，不另接专声或听审示意。其余已批专用声仍一窗一声。 */
export function approvedSfxListFor(skillId: string): EnabledSkillSfx[] {
  if (skillId === 'ling-active') return ['sfx_sword_slash', 'sfx_sword_slash']
  if (skillId === 'yan-active') return ['sfx_lianshe_hit1', 'sfx_lianshe_hit2']
  if (skillId === 'xie-ult') return ['sfx_xiechao_hit1', 'sfx_xiechao_hit2']
  if (skillId === 'yuan-ult') return ['sfx_chuanlin_hit1', 'sfx_chuanlin_hit2']
  const one = approvedSfxFor(skillId)
  return one ? [one] : []
}
export function skipGenericHealOrShieldSfx(skillId: string) {
  return skillId === 'wei-ult' || skillId === 'wen-active' || skillId === 'wen-ult'
    || skillId === 'deer-active' || skillId === 'deer-ult' || skillId === 'gui-active' || skillId === 'gui-ult'
    || skillId === 'xiong-active' || skillId === 'xiong-ult' || skillId === 'li-active' || skillId === 'li-ult'
    || skillId === 'ao-active' || skillId === 'ao-ult'
    || skillId === 'niu-active' || skillId === 'niu-ult'
    || skillId === 'shishi-active' || skillId === 'shishi-ult'
    || skillId === 'quan-active' || skillId === 'quan-ult'
}
