import bank from '../data/duel-name-bank-r1.json'
import type { DuelSimState } from '../types.ts'

function stepRng(seed: number): { value: number; seed: number } {
  const next = (Math.imul(seed, 1664525) + 1013904223) | 0
  return { value: (next >>> 0) / 4294967296, seed: next || 1 }
}

export const WAN = '\u665A'
const WAN_WRONG = '\u633D'

export const ORIGINAL_13: { school: string; prefix: string; master: string; emblem: string; intro: string }[] = [
  { school: '落霞剑庐', prefix: '落霞', master: '周' + WAN + '晴', emblem: 'luoxia', intro: '剑庐双剑并立，护卫把前排守得很死。' },
  { school: '玄铁山庄', prefix: '玄铁', master: '马魁', emblem: 'xuantie', intro: '庄里的刀和龟都厚，金猊专门拆甲。' },
  { school: '碧落医舍', prefix: '碧落', master: '温如言', emblem: 'biluo', intro: '医舍不急着分胜负，木火相邻，治疗源源不断。' },
  { school: '幽冥阁', prefix: '幽冥', master: '谢孤鸿', emblem: 'youming', intro: '阁中人专打后排，水金相生，控制很密。' },
  { school: '五灵山', prefix: '五灵', master: '裴照', emblem: 'wuling', intro: '木火土金挨在一起，剑修与金猊还结了灵契。' },
  { school: '青霜剑阁', prefix: '青霜', master: '林疏影', emblem: 'luoxia', intro: '阁中剑气清冷，前排守得稳，后排专取要害。' },
  { school: '赤霞刀庄', prefix: '赤霞', master: '霍承山', emblem: 'xuantie', intro: '刀势刚猛，金猊拆甲，庄丁把前排守得很死。' },
  { school: '澄心医馆', prefix: '澄心', master: '苏清愈', emblem: 'biluo', intro: '馆中药香不断，治疗与护卫互相照应。' },
  { school: '夜潮楼', prefix: '夜潮', master: '沈无灯', emblem: 'youming', intro: '楼中人专扰后排，水蛟与暗香把节奏拖慢。' },
  { school: '白鹭津', prefix: '白鹭', master: '陈' + WAN + '川', emblem: 'wuling', intro: '津上灵鹿与剑修相依，阵容平稳不乱。' },
  { school: '寒潭剑社', prefix: '寒潭', master: '顾清川', emblem: 'luoxia', intro: '潭边剑客与玄龟同列，先守后攻。' },
  { school: '绛云刀盟', prefix: '绛云', master: '齐破晓', emblem: 'xuantie', intro: '刀盟以厚甲开路，火鸾在侧压迫中军。' },
  { school: '疏桐医庐', prefix: '疏桐', master: '白既安', emblem: 'biluo', intro: '庐中医修不急，灵鹿与药童把伤势慢慢托住。' },
]

export const RESERVED_PREFIXES = new Set(ORIGINAL_13.map((row) => row.prefix))
const ORIGINAL_SCHOOLS = new Map(ORIGINAL_13.map((row) => [row.school, row]))
const ORIGINAL_MASTERS = new Set(ORIGINAL_13.map((row) => row.master))

const SUFFIX_EMBLEM: [string, string][] = [
  ['剑庐', 'luoxia'],
  ['剑阁', 'luoxia'],
  ['剑社', 'luoxia'],
  ['剑斋', 'luoxia'],
  ['刀庄', 'xuantie'],
  ['刀盟', 'xuantie'],
  ['医舍', 'biluo'],
  ['医馆', 'biluo'],
  ['医庐', 'biluo'],
  ['山庄', 'wuling'],
  ['山居', 'wuling'],
  ['阁', 'youming'],
  ['楼', 'youming'],
  ['津', 'wuling'],
  ['浦', 'wuling'],
].sort((a, b) => b[0].length - a[0].length)

const GROUP_INTRO: Record<string, string> = {
  sword: '剑气清冷，前排守得稳，后排专取要害。',
  blade: '刀势刚猛，把前排守得很死。',
  med: '医修不急，治疗与护卫互相照应。',
  dark: '楼中人专扰后排，把节奏拖慢。',
  mountain: '阵容平稳不乱，先守后攻。',
  water: '阵容平稳不乱，先守后攻。',
}

const SUFFIX_GROUP: Record<string, string> = (() => {
  const map: Record<string, string> = {}
  const groups = bank.suffixes as Record<string, string[]>
  for (const [group, list] of Object.entries(groups)) {
    for (const suffix of list) map[suffix] = group
  }
  return map
})()

const DISCIPLES = [
  '凌清秋', '沈无涯', '铁无双', '霍烈山', '苏' + WAN + '青', '白露', '夜无痕', '柳暗香',
  '顾长空', '谢霜白', '齐斩关', '卫红妆', '温既安', '季青萝', '陆无声', '燕穿杨',
].map((name) => name.replace(/晚/g, WAN))

const BEASTS = [
  '破军金猊', '青梧灵鹿', '玄水蛟', '赤焰鸾', '镇岳玄龟', '噬金雕', '斩金犀', '金线蝎',
  '苍藤蟒', '翠羽猿', '古椿熊', '寒潭鲤', '潮声鳌', '霜魄狐', '焚天虎', '熔岩牛',
  '丹火鸦', '镇山石狮', '沉沙鳄', '赭岩象', '青嶂犬',
]

const NAME_TOKENS = [
  '问剑', '青霄', '清秋', '无涯', '无双', '烈山', '晚青', '无痕', '暗香', '长空',
  '霜白', '斩关', '红妆', '既安', '青萝', '无声', '穿杨', '白露', '晚晴', '破军',
  '青梧', '玄水', '赤焰', '镇岳', '噬金', '斩金', '金线', '苍藤', '翠羽', '古椿',
  '潮声', '霜魄', '焚天', '熔岩', '丹火', '镇山', '沉沙', '赭岩', '青嶂', '金猊',
  '开锋', '铁衣',
].map((token) => token.replace(/晚/g, WAN))

const BANNED_CHARS = ['魔', '妖', '鬼', '尸', '血', '杀', '死', '淫', '赌']
const BANNED_WORDS = ['地狱', '阎罗', '死神']
const FAMOUS = [
  '少林', '武当', '峨眉', '华山', '昆仑', '崆峒', '丐帮', '明教', '青云', '蜀山',
  '唐门', '逍遥', '星宿', '合欢', '日月', '天音', '无量', '玉虚', '北冥',
]
const REJECT_FULL = new Set([
  '齐如山', '韦昭', '林秋白', '江宁', '江南', '长安', '洛阳', '金陵', '裴昭',
  '南京', '北京', '西湖', '泰山', '成都', '开封', '杭州', '苏州', '扬州',
])
const COMPOUND_SURNAMES = new Set(['欧阳', '司马'])
const XIE_GIVEN = new Set(['霜', '雪', '如霜', '怀霜', '未霜', '抱雪'])

export interface DuelNameLedger {
  usedSchools: string[]
  usedMasters: string[]
  usedPairs: { school: string; master: string }[]
  dayDate: string
  dayPrefixes: string[]
  daySchools: string[]
  dayMasters: string[]
}

export interface DrawnIdentity {
  school: string
  master: string
  prefix: string
  suffix: string
  emblem: string
  intro: string
  original: boolean
}

export interface SchoolEntry {
  school: string
  prefix: string
  suffix: string
  group: string
  emblem: string
  original: boolean
  intro: string
  reservedMaster?: string
}

function hasWrongWan(text: string): boolean {
  return text.includes(WAN_WRONG)
}

function hasBannedFlavor(text: string): boolean {
  if (BANNED_WORDS.some((word) => text.includes(word))) return true
  return [...text].some((ch) => BANNED_CHARS.includes(ch))
}

function hasNameToken(text: string): boolean {
  return NAME_TOKENS.some((token) => text.includes(token))
}

function hasFamous(text: string): boolean {
  return FAMOUS.some((word) => text.includes(word))
}

function isRejectedFull(text: string): boolean {
  if (REJECT_FULL.has(text)) return true
  return [...REJECT_FULL].some((item) => item.length >= 2 && text.includes(item))
}

export function matchSuffix(school: string): { suffix: string; emblem: string } | null {
  for (const [suffix, emblem] of SUFFIX_EMBLEM) {
    if (school.endsWith(suffix)) return { suffix, emblem }
  }
  return null
}

export function emblemForSchool(school: string): string {
  const original = ORIGINAL_SCHOOLS.get(school)
  if (original) return original.emblem
  return matchSuffix(school)?.emblem ?? 'wuling'
}

export function schoolPrefixOf(school: string): string {
  const original = ORIGINAL_SCHOOLS.get(school)
  if (original) return original.prefix
  const hit = matchSuffix(school)
  if (hit) return school.slice(0, school.length - hit.suffix.length)
  return school.slice(0, 2)
}

export function introForSchool(school: string): string {
  const original = ORIGINAL_SCHOOLS.get(school)
  if (original) return original.intro
  const hit = matchSuffix(school)
  const group = hit ? SUFFIX_GROUP[hit.suffix] : ''
  return (group && GROUP_INTRO[group]) || '阵容平稳不乱，先守后攻。'
}

function adjacentRepeat(prefix: string, suffix: string): boolean {
  return Boolean(prefix && suffix && prefix.slice(-1) === suffix.slice(0, 1))
}

export function isValidNewSchool(school: string, prefix: string, suffix: string): boolean {
  if (hasWrongWan(school) || hasWrongWan(prefix) || hasWrongWan(suffix)) return false
  if (![...school, ...prefix, ...suffix].every((ch) => ch.charCodeAt(0) >= 0x4e00 && ch.charCodeAt(0) <= 0x9fff)) return false
  if (prefix.length !== 2) return false
  if (school !== prefix + suffix) return false
  if (school.length !== 3 && school.length !== 4) return false
  if (RESERVED_PREFIXES.has(prefix)) return false
  if (ORIGINAL_SCHOOLS.has(school)) return false
  if (adjacentRepeat(prefix, suffix)) return false
  if (hasBannedFlavor(school) || hasNameToken(school) || hasFamous(school) || isRejectedFull(school)) return false
  if (DISCIPLES.includes(school) || BEASTS.includes(school)) return false
  return true
}

function splitMaster(master: string): { surname: string; given: string } | null {
  if (master.length < 2 || master.length > 4) return null
  if (COMPOUND_SURNAMES.has(master.slice(0, 2))) {
    return { surname: master.slice(0, 2), given: master.slice(2) }
  }
  return { surname: master.slice(0, 1), given: master.slice(1) }
}

export function isValidNewMaster(master: string, allowOriginal = false): boolean {
  if (hasWrongWan(master)) return false
  if (![...master].every((ch) => ch.charCodeAt(0) >= 0x4e00 && ch.charCodeAt(0) <= 0x9fff)) return false
  if (master.length < 2 || master.length > 4) return false
  const parts = splitMaster(master)
  if (!parts || !parts.given) return false
  const { surname, given } = parts
  if (surname.length !== 1 && !COMPOUND_SURNAMES.has(surname)) return false
  if (given.length < 1 || given.length > 2) return false
  if (surname[0] === given[0]) return false
  if (ORIGINAL_MASTERS.has(master) && !allowOriginal) return false
  if (DISCIPLES.includes(master) || BEASTS.includes(master)) return false
  if (hasBannedFlavor(master) || hasNameToken(master) || hasFamous(master) || isRejectedFull(master)) return false
  if (given.startsWith('既')) return false
  if (master === '裴昭' || (surname === '裴' && given === '昭')) return false
  if (surname === '谢') {
    if (XIE_GIVEN.has(given) || given.includes('霜') || given.includes('雪')) return false
  }
  if (surname === '燕' && (given === '雁' || given.includes('雁'))) return false
  return true
}

function unique(list: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const item of list) {
    if (!item || seen.has(item)) continue
    seen.add(item)
    out.push(item)
  }
  return out
}

function buildSchoolPool(): SchoolEntry[] {
  const rows: SchoolEntry[] = ORIGINAL_13.map((row) => ({
    school: row.school,
    prefix: row.prefix,
    suffix: row.school.slice(row.prefix.length),
    group: 'original',
    emblem: row.emblem,
    original: true,
    intro: row.intro,
    reservedMaster: row.master,
  }))
  const prefixes = bank.prefixes as Record<string, string[]>
  const suffixes = bank.suffixes as Record<string, string[]>
  for (const group of Object.keys(suffixes)) {
    const groupPrefixes = unique(prefixes[group] ?? [])
    const groupSuffixes = unique(suffixes[group] ?? [])
    for (const prefix of groupPrefixes) {
      for (const suffix of groupSuffixes) {
        const school = prefix + suffix
        if (!isValidNewSchool(school, prefix, suffix)) continue
        rows.push({
          school,
          prefix,
          suffix,
          group,
          emblem: emblemForSchool(school),
          original: false,
          intro: introForSchool(school),
        })
      }
    }
  }
  const seen = new Set<string>()
  return rows.filter((row) => {
    if (seen.has(row.school)) return false
    seen.add(row.school)
    return true
  })
}

function bankSurnames(): string[] {
  return unique((bank.surnames as string[]) ?? [])
}

function bankGivens(): string[] {
  return unique((bank.given as string[]) ?? [])
}

function buildMasterPool(): string[] {
  const out: string[] = []
  for (const surname of bankSurnames()) {
    if (surname.length !== 1 && !COMPOUND_SURNAMES.has(surname)) continue
    for (const given of bankGivens()) {
      const master = surname + given
      if (isValidNewMaster(master)) out.push(master)
    }
  }
  return out
}

const SCHOOL_POOL = buildSchoolPool()
const MASTER_POOL = buildMasterPool()
const SCHOOL_BY_NAME = new Map(SCHOOL_POOL.map((row) => [row.school, row]))

export function schoolPool(): SchoolEntry[] {
  return SCHOOL_POOL
}

export function masterPool(): string[] {
  return MASTER_POOL
}

export function emptyLedger(dayDate = ''): DuelNameLedger {
  return {
    usedSchools: [],
    usedMasters: [],
    usedPairs: [],
    dayDate,
    dayPrefixes: [],
    daySchools: [],
    dayMasters: [],
  }
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return unique(value.filter((item): item is string => typeof item === 'string' && item.length > 0))
}

export function ledgerFromSim(sim: DuelSimState | undefined, today: string): DuelNameLedger {
  const usedSchools = asStringArray(sim?.usedSchoolNames)
  const usedMasters = asStringArray(sim?.usedMasterNames)
  const rawPairs = Array.isArray(sim?.usedNamePairs) ? sim!.usedNamePairs! : []
  const usedPairs: { school: string; master: string }[] = []
  const seen = new Set<string>()
  for (const row of rawPairs) {
    if (!row || typeof row.school !== 'string' || typeof row.master !== 'string') continue
    const key = `${row.school}\u0000${row.master}`
    if (seen.has(key)) continue
    seen.add(key)
    usedPairs.push({ school: row.school, master: row.master })
  }
  const sameDay = sim?.dayNameDate === today
  return {
    usedSchools,
    usedMasters,
    usedPairs,
    dayDate: today,
    dayPrefixes: sameDay ? asStringArray(sim?.dayPrefixes) : [],
    daySchools: sameDay ? asStringArray(sim?.daySchools) : [],
    dayMasters: sameDay ? asStringArray(sim?.dayMasters) : [],
  }
}

export function applyLedgerToSim<T extends DuelSimState>(sim: T, ledger: DuelNameLedger): T {
  return {
    ...sim,
    usedSchoolNames: [...ledger.usedSchools],
    usedMasterNames: [...ledger.usedMasters],
    usedNamePairs: ledger.usedPairs.map((row) => ({ school: row.school, master: row.master })),
    dayNameDate: ledger.dayDate,
    dayPrefixes: [...ledger.dayPrefixes],
    daySchools: [...ledger.daySchools],
    dayMasters: [...ledger.dayMasters],
  }
}

export function commitIdentity(ledger: DuelNameLedger, identity: DrawnIdentity, today: string): DuelNameLedger {
  const next: DuelNameLedger = {
    usedSchools: [...ledger.usedSchools],
    usedMasters: [...ledger.usedMasters],
    usedPairs: [...ledger.usedPairs],
    dayDate: today,
    dayPrefixes: ledger.dayDate === today ? [...ledger.dayPrefixes] : [],
    daySchools: ledger.dayDate === today ? [...ledger.daySchools] : [],
    dayMasters: ledger.dayDate === today ? [...ledger.dayMasters] : [],
  }
  if (!next.usedSchools.includes(identity.school)) next.usedSchools.push(identity.school)
  if (!next.usedMasters.includes(identity.master)) next.usedMasters.push(identity.master)
  const key = `${identity.school}\u0000${identity.master}`
  if (!next.usedPairs.some((row) => `${row.school}\u0000${row.master}` === key)) {
    next.usedPairs.push({ school: identity.school, master: identity.master })
  }
  if (!next.dayPrefixes.includes(identity.prefix)) next.dayPrefixes.push(identity.prefix)
  if (!next.daySchools.includes(identity.school)) next.daySchools.push(identity.school)
  if (!next.dayMasters.includes(identity.master)) next.dayMasters.push(identity.master)
  return next
}

function pickIndex(length: number, seed: number): { index: number; seed: number } {
  const step = stepRng(seed || 1)
  if (length <= 0) return { index: 0, seed: step.seed }
  return { index: Math.floor(step.value * length) % length, seed: step.seed }
}

function identityFrom(school: string, master: string): DrawnIdentity {
  const entry = SCHOOL_BY_NAME.get(school)
  const prefix = entry?.prefix ?? schoolPrefixOf(school)
  const suffix = entry?.suffix ?? (matchSuffix(school)?.suffix ?? school.slice(prefix.length))
  return {
    school,
    master,
    prefix,
    suffix,
    emblem: entry?.emblem ?? emblemForSchool(school),
    intro: entry?.intro ?? introForSchool(school),
    original: Boolean(entry?.original),
  }
}

function unusedSchools(ledger: DuelNameLedger): SchoolEntry[] {
  const usedSchool = new Set(ledger.usedSchools)
  const usedMaster = new Set(ledger.usedMasters)
  const dayPrefixes = new Set(ledger.dayPrefixes)
  const daySchools = new Set(ledger.daySchools)
  return SCHOOL_POOL.filter((row) => {
    if (usedSchool.has(row.school) || daySchools.has(row.school)) return false
    if (dayPrefixes.has(row.prefix)) return false
    if (row.original && row.reservedMaster && usedMaster.has(row.reservedMaster)) return false
    return true
  })
}

function unusedMasters(ledger: DuelNameLedger): string[] {
  const used = new Set(ledger.usedMasters)
  const day = new Set(ledger.dayMasters)
  return MASTER_POOL.filter((name) => !used.has(name) && !day.has(name))
}

function reusableOldSchools(ledger: DuelNameLedger): SchoolEntry[] {
  const dayPrefixes = new Set(ledger.dayPrefixes)
  const daySchools = new Set(ledger.daySchools)
  const seen = new Set<string>()
  const out: SchoolEntry[] = []
  for (const school of ledger.usedSchools) {
    if (seen.has(school) || daySchools.has(school)) continue
    seen.add(school)
    const entry = SCHOOL_BY_NAME.get(school)
    const prefix = entry?.prefix ?? schoolPrefixOf(school)
    if (dayPrefixes.has(prefix)) continue
    if (entry) out.push(entry)
    else {
      const suffix = matchSuffix(school)?.suffix ?? school.slice(prefix.length)
      out.push({
        school,
        prefix,
        suffix,
        group: SUFFIX_GROUP[suffix] ?? '',
        emblem: emblemForSchool(school),
        original: Boolean(ORIGINAL_SCHOOLS.get(school)),
        intro: introForSchool(school),
      })
    }
  }
  return out
}

function cycleablePairs(ledger: DuelNameLedger): { school: string; master: string }[] {
  const dayPrefixes = new Set(ledger.dayPrefixes)
  const daySchools = new Set(ledger.daySchools)
  const dayMasters = new Set(ledger.dayMasters)
  return ledger.usedPairs.filter((row) => {
    const prefix = schoolPrefixOf(row.school)
    if (dayPrefixes.has(prefix) || daySchools.has(row.school) || dayMasters.has(row.master)) return false
    return true
  })
}

export function drawIdentity(ledger: DuelNameLedger, seed: number, today = ledger.dayDate): { identity: DrawnIdentity; ledger: DuelNameLedger } {
  let s = seed || 1
  const freshSchools = unusedSchools(ledger)
  const freshMasters = unusedMasters(ledger)

  if (freshSchools.length > 0) {
    const picked = pickIndex(freshSchools.length, s)
    s = picked.seed
    const school = freshSchools[picked.index]!
    if (school.original && school.reservedMaster) {
      const identity = identityFrom(school.school, school.reservedMaster)
      return { identity, ledger: commitIdentity(ledger, identity, today) }
    }
    if (freshMasters.length > 0) {
      const masterPick = pickIndex(freshMasters.length, s)
      const identity = identityFrom(school.school, freshMasters[masterPick.index]!)
      return { identity, ledger: commitIdentity(ledger, identity, today) }
    }
  }

  if (freshMasters.length > 0) {
    const oldSchools = reusableOldSchools(ledger)
    if (oldSchools.length > 0) {
      const schoolPick = pickIndex(oldSchools.length, s)
      s = schoolPick.seed
      const masterPick = pickIndex(freshMasters.length, s)
      const identity = identityFrom(oldSchools[schoolPick.index]!.school, freshMasters[masterPick.index]!)
      return { identity, ledger: commitIdentity(ledger, identity, today) }
    }
  }

  const cyclePool = cycleablePairs(ledger)
  const source = cyclePool.length ? cyclePool : (ledger.usedPairs.length ? ledger.usedPairs : fallbackPair(ledger, s))
  const pair = source[0]!
  const identity = identityFrom(pair.school, pair.master)
  const committed = commitIdentity(ledger, identity, today)
  const rotated = committed.usedPairs.filter((row) => !(row.school === pair.school && row.master === pair.master))
  rotated.push({ school: pair.school, master: pair.master })
  return { identity, ledger: { ...committed, usedPairs: rotated } }
}

function fallbackPair(ledger: DuelNameLedger, seed: number): { school: string; master: string }[] {
  if (SCHOOL_POOL.length && MASTER_POOL.length) {
    const school = SCHOOL_POOL[pickIndex(SCHOOL_POOL.length, seed).index]!
    const master = school.reservedMaster ?? MASTER_POOL[pickIndex(MASTER_POOL.length, seed + 13).index]!
    return [{ school: school.school, master }]
  }
  return [{ school: ORIGINAL_13[0]!.school, master: ORIGINAL_13[0]!.master }]
}

