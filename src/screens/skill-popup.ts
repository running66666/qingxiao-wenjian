import { asset } from '../assets'
import { click } from '../audio'
import { drawMaskedRgb, drawMaskedRgbNineSlice } from '../compose-mask'
import { box, Engine, KAITI_FAMILY } from '../engine'
import type { GameStore } from '../store'
import { templateOf } from '../vendor/data'
import { destinyDetail } from '../vendor/logic/askling'
import { skillDescForAllyDisplay } from '../vendor/logic/skill-desc'
import type { SkillDef } from '../vendor/types'

const GOLD_GRAD: [string, string] = ['#ECD384', '#B07E38']
const GOLD_STROKE = '#3A220C'
const INK = '#1A1410'
const DIM = `rgba(14, 10, 8, ${168 / 255})`

const SHELL_SRC = { x: 50, y: 120, w: 620, h: 618 }
const CLOSE_SRC = { x: 252, y: 638, w: 216, h: 80 }
const INNER_SRC = { x: 120, y: 230, x1: 600, y1: 608 }
const MAX_WIDTH = 480
const TITLE = { text: '技能', size: 36, tracking: 0, left: 324, baseline: 184 }
const CLOSE_TYPE = { text: '关闭', size: 24, tracking: 0.3, left: 335.85, baseline: 687.5 }
const SHELL_TOP_CAP = 110
const SHELL_BOT_CAP = 100
const SCREEN_MARGIN = 36
const TITLE_FROM_TOP = TITLE.baseline - SHELL_SRC.y
const CLOSE_TYPE_FROM_BTN = CLOSE_TYPE.baseline - CLOSE_SRC.y
const NAME_SIZE = 28
const DESC_SIZE = 24
const DESC_TRACK = 0.3
const NAME_TRACK = 0
const START_EXTRA = 8
const TOP_PAD = 8
const ORIG = { lead: 32, gap: 18, nameToDesc: 8 }
const TIGHT = { lead: 28, gap: 10, nameToDesc: 6 }
const MIN_CLEAR = 8
const SLOT_ORDER = ['basic', 'active', 'ultimate', 'passive'] as const
const BREAKS = new Set('，。；、： ')

/** 已批预览里按标点切开的换行，须能拼回原文。品质改写后的说明不在表内，改走 wrapByPunct。 */
const PREFERRED_WRAPS: Record<string, string[]> = {
  '对一名敌人挥出一剑，造成攻击 100% 的伤害。': ['对一名敌人挥出一剑，', '造成攻击 100% 的伤害。'],
  '两剑连出，专打同一人，每次造成攻击 78% 的伤害，共 2 次。': ['两剑连出，专打同一人，', '每次造成攻击 78% 的伤害，共 2 次。'],
  '倾力一剑，更容易打出会心，造成攻击 235% 的伤害，本击会心提高 28%。': ['倾力一剑，更容易打出会心，', '造成攻击 235% 的伤害，', '本击会心提高 28%。'],
  '会心提高 12%。': ['会心提高 12%。'],
  '守门时的一口撕咬，造成攻击 85% 的伤害。': ['守门时的一口撕咬，造成攻击 85% 的伤害。'],
  '一声吠叫，为自己加上护盾，护盾为防御的 100%。': ['一声吠叫，为自己加上护盾，', '护盾为防御的 100%。'],
  '守住山门，为全队加上薄盾，护盾为防御的 50%。': ['守住山门，为全队加上薄盾，', '护盾为防御的 50%。'],
  '防御提高 10%。': ['防御提高 10%。'],
}

function goldOpts(size: number, tracking: number) {
  return {
    size,
    tracking,
    baseline: 'alphabetic' as const,
    fontFamily: KAITI_FAMILY,
    color: GOLD_GRAD[0],
    stroke: GOLD_STROKE,
    strokeWidth: 1,
    gradient: GOLD_GRAD,
  }
}

const inkCache = new Map<string, [number, number, number, number]>()

function workCanvas(w: number, h: number) {
  const canvas = wx.createCanvas()
  canvas.width = Math.max(1, Math.round(w))
  canvas.height = Math.max(1, Math.round(h))
  return canvas
}

/** 按实绘墨界量相对基线的 bbox，避免 actualBoundingBoxDescent 偏大把后排技能顶下去。 */
function inkBbox(engine: Engine, text: string, size: number, tracking: number): [number, number, number, number] {
  const key = `${size}|${tracking}|${text}`
  const hit = inkCache.get(key)
  if (hit) return hit
  const width = engine.measureLineWidth(text || '汉', size, tracking, false, KAITI_FAMILY)
  const pad = Math.ceil(size)
  const w = Math.max(8, Math.ceil(width) + pad * 2)
  const h = Math.max(8, Math.ceil(size * 3))
  const base = Math.ceil(size * 1.6)
  const left0 = pad
  const canvas = workCanvas(w, h)
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, w, h)
  ctx.font = engine.ctx.font
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#ffffff'
  let x = left0
  const chars = Array.from(text || '汉')
  for (const ch of chars) {
    ctx.fillText(ch, x, base)
    x += engine.ctx.measureText(ch).width + tracking
  }
  const data = ctx.getImageData(0, 0, w, h).data
  let minX = w, minY = h, maxX = 0, maxY = 0, found = false
  for (let y = 0; y < h; y++) {
    for (let x2 = 0; x2 < w; x2++) {
      if (data[(y * w + x2) * 4 + 3] > 8) {
        found = true
        if (x2 < minX) minX = x2
        if (y < minY) minY = y
        if (x2 > maxX) maxX = x2
        if (y > maxY) maxY = y
      }
    }
  }
  const box: [number, number, number, number] = found
    ? [minX - left0, minY - base, maxX + 1 - left0, maxY + 1 - base]
    : [0, -size * 0.86, width, size * 0.14]
  inkCache.set(key, box)
  return box
}

function wrapByPunct(engine: Engine, text: string, size: number, tracking: number, maxWidth: number) {
  const lines: string[] = []
  let cur = ''
  let lastBreak = -1
  const width = (value: string) => engine.measureLineWidth(value, size, tracking, false, KAITI_FAMILY)
  for (const ch of Array.from(text)) {
    const trial = cur + ch
    if (cur && width(trial) > maxWidth) {
      if (lastBreak >= 0) {
        lines.push(cur.slice(0, lastBreak + 1).replace(/ +$/, ''))
        cur = cur.slice(lastBreak + 1) + ch
      } else {
        lines.push(cur)
        cur = ch
      }
      lastBreak = -1
      if (cur && BREAKS.has(cur[cur.length - 1]!)) lastBreak = cur.length - 1
    } else {
      cur = trial
      if (BREAKS.has(ch)) lastBreak = cur.length - 1
    }
  }
  if (cur) lines.push(cur)
  return lines
}

function wrapDesc(engine: Engine, text: string) {
  const preferred = PREFERRED_WRAPS[text]
  if (preferred && preferred.join('') === text) {
    const fits = preferred.every((line) => engine.measureLineWidth(line, DESC_SIZE, DESC_TRACK, false, KAITI_FAMILY) <= MAX_WIDTH + 0.05)
    if (fits) return preferred
  }
  return wrapByPunct(engine, text, DESC_SIZE, DESC_TRACK, MAX_WIDTH)
}

type Metrics = { lead: number; gap: number; nameToDesc: number }

type Laid = {
  tight: boolean
  lastBottom: number
  clearance: number
  entries: {
    name: string
    nameBaseline: number
    lines: { text: string; baseline: number }[]
  }[]
}

type InnerBox = { x: number; y: number; x1: number; y1: number }
type ShellGeo = {
  shell: { x: number; y: number; w: number; h: number }
  close: { x: number; y: number; w: number; h: number }
  inner: InnerBox
  titleBaseline: number
  closeTypeBaseline: number
  closeTop: number
}

function skillShellGeo(extraH: number): ShellGeo {
  const h = SHELL_SRC.h + extraH
  let y = SHELL_SRC.y
  const maxBot = 1280 - SCREEN_MARGIN
  if (y + h > maxBot) y = Math.max(SCREEN_MARGIN, maxBot - h)
  const closeY = y + h - (SHELL_SRC.y + SHELL_SRC.h - CLOSE_SRC.y)
  return {
    shell: box(SHELL_SRC.x, y, SHELL_SRC.w, h),
    close: box(CLOSE_SRC.x, closeY, CLOSE_SRC.w, CLOSE_SRC.h),
    inner: {
      x: INNER_SRC.x,
      y: y + (INNER_SRC.y - SHELL_SRC.y),
      x1: INNER_SRC.x1,
      y1: y + h - (SHELL_SRC.y + SHELL_SRC.h - INNER_SRC.y1),
    },
    titleBaseline: y + TITLE_FROM_TOP,
    closeTypeBaseline: closeY + CLOSE_TYPE_FROM_BTN,
    closeTop: closeY,
  }
}

function layoutSkills(engine: Engine, skills: { name: string; desc: string }[], metrics: Metrics, inner: InnerBox, closeTop: number): Laid {
  let y = inner.y + START_EXTRA
  const entries: Laid['entries'] = []
  for (const skill of skills) {
    const lines = wrapDesc(engine, skill.desc)
    const nInk = inkBbox(engine, skill.name, NAME_SIZE, NAME_TRACK)
    const nameBaseline = y - nInk[1] + TOP_PAD
    y = y + TOP_PAD + (nInk[3] - nInk[1]) + metrics.nameToDesc
    const d0 = inkBbox(engine, lines[0] ?? '', DESC_SIZE, DESC_TRACK)
    const firstBase = y - d0[1]
    const laidLines = lines.map((text, i) => ({ text, baseline: firstBase + i * metrics.lead }))
    const last = laidLines[laidLines.length - 1]!
    const lastInk = inkBbox(engine, last.text, DESC_SIZE, DESC_TRACK)
    const lastBottom = last.baseline + lastInk[3]
    entries.push({ name: skill.name, nameBaseline, lines: laidLines })
    y = lastBottom + metrics.gap
  }
  const lastBottom = y - metrics.gap
  return { tight: metrics === TIGHT, lastBottom, clearance: closeTop - lastBottom, entries }
}

function planSkillPopup(engine: Engine, skills: { name: string; desc: string }[]) {
  const maxExtra = 1280 - 2 * SCREEN_MARGIN - SHELL_SRC.h
  const tryAt = (extra: number) => {
    const geo = skillShellGeo(extra)
    const orig = layoutSkills(engine, skills, ORIG, geo.inner, geo.closeTop)
    if (orig.clearance >= MIN_CLEAR) return { geo, laid: orig }
    const tight = layoutSkills(engine, skills, TIGHT, geo.inner, geo.closeTop)
    if (tight.clearance >= MIN_CLEAR) return { geo, laid: tight }
    return { geo, laid: orig, overflow: Math.ceil(MIN_CLEAR - orig.clearance) }
  }
  let extra = 0
  let plan = tryAt(0)
  if (plan.overflow) {
    extra = Math.min(maxExtra, plan.overflow)
    plan = tryAt(extra)
    if (plan.overflow && extra < maxExtra) {
      extra = Math.min(maxExtra, extra + plan.overflow)
      plan = tryAt(extra)
    }
  }
  if (plan.laid.clearance < MIN_CLEAR) {
    const geo = skillShellGeo(extra)
    const tight = layoutSkills(engine, skills, TIGHT, geo.inner, geo.closeTop)
    if (tight.clearance > plan.laid.clearance) plan = { geo, laid: tight }
  }
  return plan
}

function drawSkillShell(engine: Engine, shell: { x: number; y: number; w: number; h: number }) {
  if (!(asset('skill-popup-shell') && asset('skill-popup-shell-alpha'))) return
  if (shell.h === SHELL_SRC.h) {
    drawMaskedRgb(engine, 'skill-popup-shell', 'skill-popup-shell-alpha', shell)
    return
  }
  drawMaskedRgbNineSlice(
    engine,
    'skill-popup-shell',
    'skill-popup-shell-alpha',
    shell,
    SHELL_TOP_CAP,
    SHELL_BOT_CAP,
    SHELL_SRC.w,
    SHELL_SRC.h,
  )
}

function orderedSkills(skills: SkillDef[]) {
  return [...skills].sort((a, b) => SLOT_ORDER.indexOf(a.slot as typeof SLOT_ORDER[number]) - SLOT_ORDER.indexOf(b.slot as typeof SLOT_ORDER[number]))
}

function popupSkillEntries(id: string, star: number): { name: string; desc: string }[] {
  const unit = templateOf(id)
  const skills = orderedSkills(unit.skills).map((skill) => ({ name: skill.name, desc: skillDescForAllyDisplay(skill, unit) }))
  const destiny = destinyDetail(unit, star)
  if (!destiny) return skills
  const desc = [destiny.desc, destiny.locked].filter(Boolean).join('')
  skills.push({ name: `本命神通·${destiny.name}`, desc })
  return skills
}

export function drawSkillPopup(engine: Engine, game: GameStore, id: string, onClose: () => void) {
  const star = game.save.beasts[id]?.star ?? 1
  const skills = popupSkillEntries(id, star)
  const { geo, laid } = planSkillPopup(engine, skills)
  engine.fill(box(0, 0, 720, 1280), DIM)
  engine.hit('skill-popup-block', box(0, 0, 720, 1280), () => {})
  drawSkillShell(engine, geo.shell)
  if (asset('skill-popup-close')) engine.drawAsset('skill-popup-close', geo.close)
  engine.text(TITLE.text, TITLE.left, geo.titleBaseline, goldOpts(TITLE.size, TITLE.tracking))
  engine.text(CLOSE_TYPE.text, CLOSE_TYPE.left, geo.closeTypeBaseline, goldOpts(CLOSE_TYPE.size, CLOSE_TYPE.tracking))
  for (const entry of laid.entries) {
    engine.text(entry.name, geo.inner.x, entry.nameBaseline, goldOpts(NAME_SIZE, NAME_TRACK))
    for (const line of entry.lines) {
      engine.text(line.text, geo.inner.x, line.baseline, {
        size: DESC_SIZE,
        tracking: DESC_TRACK,
        baseline: 'alphabetic',
        fontFamily: KAITI_FAMILY,
        color: INK,
      })
    }
  }
  engine.hit('skill-popup-close', geo.close, () => { click(); onClose() })
}

export function skillPopupLayoutForTest(engine: Engine, id: string, star = 1) {
  const skills = popupSkillEntries(id, star)
  const { geo, laid } = planSkillPopup(engine, skills)
  return {
    tight: laid.tight,
    lastBottom: laid.lastBottom,
    clearance: laid.clearance,
    closeTop: geo.closeTop,
    shell: geo.shell,
    close: geo.close,
    names: laid.entries.map((entry) => entry.name),
    lines: laid.entries.map((entry) => entry.lines.map((line) => line.text)),
    firstNameBaseline: laid.entries[0]?.nameBaseline ?? null,
  }
}
