import type { CombatWeaponSfxEvent } from './logic/combat-sfx.ts'
export const SECTS = ['青锋剑门', '铁衣刀盟', '百草医谷', '无影楼'] as const
export type Sect = (typeof SECTS)[number]

export const ELEMENTS = ['金', '木', '水', '火', '土'] as const
export type Element = (typeof ELEMENTS)[number]

export const REALMS = ['炼气', '筑基', '金丹'] as const
export type Realm = (typeof REALMS)[number]

export const BEAST_STAGES = ['幼兽', '灵兽', '瑞兽'] as const
export type BeastStage = (typeof BEAST_STAGES)[number]

export const STRATEGIES = ['残血优先', '高伤优先', '后排优先', '护契优先'] as const
export type Strategy = (typeof STRATEGIES)[number]

export const SUB_CONDITIONS = ['气血低于三成', '受控满两回合', '不自动换人'] as const
export type SubCondition = (typeof SUB_CONDITIONS)[number]

export type SkillSlot = 'basic' | 'active' | 'ultimate' | 'passive'
export type SkillGate = 'always' | 'injured' | 'cc'
export type SkillTarget = 'enemy' | 'enemies' | 'back' | 'backs' | 'front' | 'fronts' | 'column' | 'ally' | 'allies' | 'self'
export type PassiveId =
  | 'crit12'
  | 'crit15'
  | 'atk10'
  | 'def18'
  | 'heal15'
  | 'regen'
  | 'regenSmall'
  | 'highHp'
  | 'shield20'
  | 'burnHit'
  | 'breakHit'
  | 'spdSlow'
  | 'lowHpAtk'
  | 'def10'
  | 'columnGuard'
  | 'columnFort'
  | 'sectGuard'

export interface SkillDef {
  id: string
  name: string
  slot: SkillSlot
  desc: string
  cost: number
  cooldown: number
  gate: SkillGate
  target: SkillTarget
  ratio: number
  hits: number
  scale: 'atk' | 'def'
  heal: boolean
  shield: boolean
  shieldSelf: boolean
  shieldRatio: number
  damage: boolean
  armorBreak: number
  stunChance: number
  stunTurns: number
  slowPct: number
  slowTurns: number
  taunt: number
  atkBuff: number
  buffTurns: number
  cleanse: boolean
  splash: number
  shatterShield: boolean
  burnRatio: number
  critAdd: number
  silenceTurns: number
  passive: PassiveId | null
}

export interface DestinySkill {
  id: string
  name: string
  desc: string
}

export interface PerfectionDef {
  id: string
  name: string
  desc: string
}

export interface UnitTemplate {
  id: string
  name: string
  kind: 'disciple' | 'beast'
  sect?: Sect
  root?: Element
  quality?: ItemQuality
  title: string
  blurb: string
  destiny?: DestinySkill
  perfection?: PerfectionDef
  hp: number
  atk: number
  def: number
  spd: number
  crit: number
  skills: SkillDef[]
  priority: string[]
  strategy: Strategy
  sub: SubCondition
}

export const ITEM_KINDS = ['兵器', '甲胄', '灵佩', '法宝', '材料'] as const
export type ItemKind = (typeof ITEM_KINDS)[number]

export const ITEM_QUALITIES = ['凡', '灵', '宝', '珍'] as const
export type ItemQuality = (typeof ITEM_QUALITIES)[number]

export const FABAO_EFFECTS = ['crit', 'shield', 'break', 'heal', 'spd'] as const
export type FabaoEffectId = (typeof FABAO_EFFECTS)[number]

export interface ItemDef {
  id: string
  kind: ItemKind
  quality: ItemQuality
  name: string
  hp: number
  atk: number
  def: number
  spd: number
  crit: number
  effect?: FabaoEffectId
  effectValue?: number
}

export interface ItemInstance {
  id: string
  defId: string
  kind: ItemKind
  quality: ItemQuality
  name: string
  level: number
  qty: number
  hp: number
  atk: number
  def: number
  spd: number
  crit: number
  effect?: FabaoEffectId
  effectValue?: number
}

export interface ItemDrop {
  defId: string
  chance: number
  qty?: number
}

export interface DiscipleProgress {
  realm: Realm
  layer: number
  weaponId: string | null
  armorId: string | null
  charmId: string | null
  fabaoId: string | null
}

export interface BeastProgress {
  stage: BeastStage
  level: number
  star: number
}

export interface Tactic {
  priority: string[]
  strategy: Strategy
  sub: SubCondition
}

export interface BondLink {
  beastId: string
  discipleId: string
}

export interface MasterProgress {
  realm: Realm
  layer: number
}

export interface DispatchJob {
  taskId: string
  members: string[]
  startedAt: number
  endsAt: number
}

export const GUIDE_STEPS = ['welcome', 'claim', 'disciple', 'formation', 'trial', 'beast', 'askling', 'done'] as const
export type GuideStep = (typeof GUIDE_STEPS)[number]

export interface SaveData {
  v: 1
  sectName: string
  stones: number
  cultivation: number
  scrolls: number
  pills: number
  tokens: number
  points: number
  trialTokens: number
  tokenDate: string
  starterSwordGranted: boolean
  starterArmorGranted: boolean
  lastCollectAt: number
  giftClaimed: boolean
  guideSeen: boolean
  guideStep: GuideStep
  disciples: Record<string, DiscipleProgress>
  beasts: Record<string, BeastProgress>
  bonds: BondLink[]
  field: (string | null)[]
  bench: (string | null)[]
  tactics: Record<string, Tactic>
  cleared: Record<string, boolean>
  arenaWins: Record<string, number>
  settledNonce: number
  master: MasterProgress
  arts: Record<string, number>
  tutelage: Record<string, boolean>
  teachCount: number
  dispatchJobs: DispatchJob[]
  dispatchClaimed: Record<string, string>
  inventory: ItemInstance[]
  incense: number
  incenseClaimDate: string
  incenseBuyDate: string
  incenseBought: number
  essences: { 灵: number; 宝: number; 珍: number }
  askCount: number
  askSeed: number
  duelSim?: DuelSimState
}

export interface Reward {
  stones: number
  cultivation: number
  scrolls: number
  pills: number
  points: number
  incense?: number
}

export interface EnemyDef {
  name: string
  templateId: string
  rank: number
  layer: number
  scale: number
  position: number
  onField: boolean
  strategy?: Strategy
  sub?: SubCondition
  bond?: number
  portraitId?: string
}

export interface StageDef {
  id: string
  name: string
  intro: string
  chapter: string
  band: Realm
  reward: Reward
  repeat: Reward
  drops: ItemDrop[]
  repeatDrops: ItemDrop[]
  enemies: EnemyDef[]
}

export interface ArenaDef {
  id: string
  school: string
  master: string
  intro: string
  reward: Reward
  enemies: EnemyDef[]
}

export type DuelTier = 'muchLower' | 'lower' | 'even' | 'higher'

export interface DuelEncounter {
  id: string
  school: string
  master: string
  intro: string
  emblem: string
  tag: '模拟宗门' | '预设对手'
  displayScore: number
  reward: Reward
  enemies: EnemyDef[]
  actualPower: number
  tier: DuelTier
}

export interface DuelNamePair {
  school: string
  master: string
}

export interface DuelSimState {
  unlockDate: string
  orderDate: string
  order: DuelTier[]
  index: number
  reveal: DuelEncounter | null
  challenged: boolean
  seed: number
  usedSchoolNames?: string[]
  usedMasterNames?: string[]
  usedNamePairs?: DuelNamePair[]
  dayNameDate?: string
  dayPrefixes?: string[]
  daySchools?: string[]
  dayMasters?: string[]
}

export interface Stats {
  hp: number
  atk: number
  def: number
  spd: number
  crit: number
}

export interface Cost {
  stones: number
  cultivation: number
  scrolls: number
  pills: number
  action: string
}

export type GearSlot = 'weapon' | 'armor' | 'charm' | 'fabao'

export interface RuntimeSkill extends SkillDef {
  cd: number
}

export interface Combatant {
  uid: string
  templateId: string
  name: string
  side: 'ally' | 'foe'
  portraitId?: string
  kind: 'disciple' | 'beast'
  sect?: Sect
  root?: Element
  position: number
  onField: boolean
  maxHp: number
  hp: number
  atk: number
  def: number
  spd: number
  crit: number
  energy: number
  shield: number
  skills: RuntimeSkill[]
  priority: string[]
  strategy: Strategy
  sub: SubCondition
  bondWith?: string
  quality?: ItemQuality
  destiny?: DestinySkill
  alive: boolean
  stun: number
  slow: number
  slowPct: number
  armorBreak: number
  armorBreakTurns: number
  taunt: number
  atkBuff: number
  atkBuffTurns: number
  burn: number
  burnTurns: number
  ccAccum: number
  controlledMark: boolean
  elementAmp: number
  healAmp: number
  shieldAmp: number
  regenAura: number
  highHpBonus: number
  burnOnHit: number
  breakOnHit: number
  lowHpAtk: boolean
  slowDeep: boolean
  guardedThisRound: boolean
  columnGuard: boolean
  columnFort: boolean
  star: number
  starMark: boolean
  perfected: boolean
  perfectionId?: string
  lowHpAtkMul: number
  slowDeepBonus: number
  columnFortPct: number
  backBonus: number
  burnTurnAdd: number
  stunChanceAdd: number
  healMaxPct: number
  shieldDmgReduce: number
  splashAdd: number
  shatterBreakAdd: number
  slowAdd: number
  freezeBreak: number
  burnAmp: number
  guardShieldRatio: number
  openingShieldRatio: number
  silence: number
  sectGuard: boolean
  counterTargetUid?: string
}

export type { CombatSfxSource, CombatWeaponSfxEvent, EnabledCombatWeaponSfx } from './logic/combat-sfx.ts'

export type LogTone = 'system' | 'bond' | 'damage' | 'heal' | 'death' | 'sub'

export interface LogLine {
  id: number
  round: number
  tone: LogTone
  text: string
}

export interface FloatText {
  uid: string
  text: string
  tone: 'damage' | 'heal' | 'shield' | 'text'
}

export interface BattleState {
  round: number
  phase: 'opening' | 'action' | 'ended'
  order: string[]
  cursor: number
  units: Combatant[]
  log: LogLine[]
  seed: number
  floats: FloatText[]
  actorUid: string | null
  result: 'win' | 'lose' | null
  reason: string
  manualLeft: number
  tacticLeft: number
  firstDeath: string | null
  keySkills: string[]
  logSeq: number
  beat: number
  bannerPending: boolean
  destinyUsed: Record<string, boolean>
  sfxEvents: CombatWeaponSfxEvent[]
  sfxSeq: number
  basicSlashEvents: BasicSlashEvent[]
  basicSlashSeq: number
  petBiteEvents: PetBiteEvent[]
  petBiteSeq: number
  /** 试剑第 1–15 关：敌方治疗/护盾 ×0.7，且不触发山门不倾、春回 */
  trialEarlyFoeNerf?: boolean
}

export interface BasicSlashEvent {
  id: number
  attackerUid: string
  targetUid: string
}

export interface PetBiteEvent {
  id: number
  attackerUid: string
  targetUid: string
}

export type Page =
  | { name: 'home' }
  | { name: 'disciples' }
  | { name: 'beasts' }
  | { name: 'disciple'; id: string }
  | { name: 'beast'; id: string }
  | { name: 'formation' }
  | { name: 'arena' }
  | { name: 'dispatch' }
  | { name: 'master' }
  | { name: 'askling' }
  | { name: 'warehouse'; discipleId?: string; slot?: GearSlot }
  | { name: 'battle'; mode: 'stage' | 'arena'; id: string; seed: number; nonce: number }
