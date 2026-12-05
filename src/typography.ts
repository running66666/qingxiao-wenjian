import { KAITI_FAMILY, type Engine } from './engine'

const TERMS = [
  '通过第一场试剑后开放', '今日传功次数已用尽', '请先选择弟子', '已至金丹九层',
  '灵石不足', '正在派遣中', '已至顶点', '下一档', '境界系数', '当前效果',
  '青锋剑门', '铁衣刀盟', '百草医谷', '无影楼',
  '掌门', '出战', '修为', '决定', '传功', '效率', '结契', '上限', '以及', '弟子', '灵宠',
  '可否', '越境', '需要', '灵石', '当前', '效果', '境界', '系数', '层数', '计算', '本次',
  '宗门', '炼气', '筑基', '金丹', '缔结', '收徒', '资质', '不可', '突破', '高于', '同境',
  '九层', '幼兽', '对应', '灵兽', '瑞兽', '今日', '还可', '未在', '派遣', '花费', '立即',
  '获得', '师传', '升级', '消耗', '减半', '叠加', '重复', '刷新', '这层', '减免',
].sort((a, b) => b.length - a.length)

const CN_NUM = new Set('一二三四五六七八九十两')
const MEASURE = new Set('对次层档名')
const HANG = new Set('。，、；：！？,.!?;:')

export function tokenizePaper(text: string) {
  const tokens: string[] = []
  let i = 0
  const n = text.length
  while (i < n) {
    const ch = text[i]!
    if (ch >= '\u4e00' && ch <= '\u9fff') {
      let matched = false
      for (const word of TERMS) {
        if (text.startsWith(word, i)) {
          let j = i + word.length
          if (j < n && text[j] === '×' && j + 1 < n && /\d/.test(text[j + 1]!)) {
            j += 1
            while (j < n && /\d/.test(text[j]!)) j += 1
            tokens.push(text.slice(i, j))
            i = j
          } else {
            tokens.push(word)
            i += word.length
          }
          matched = true
          break
        }
      }
      if (matched) continue
      if (CN_NUM.has(ch) && i + 1 < n && MEASURE.has(text[i + 1]!)) {
        tokens.push(text.slice(i, i + 2))
        i += 2
        continue
      }
      if (i + 1 < n && text[i + 1] === '×' && i + 2 < n && /\d/.test(text[i + 2]!)) {
        let k = i + 2
        while (k < n && /\d/.test(text[k]!)) k += 1
        tokens.push(text.slice(i, k))
        i = k
        continue
      }
      tokens.push(ch)
      i += 1
      continue
    }
    if (ch === '×' && i + 1 < n && /\d/.test(text[i + 1]!)) {
      let j = i + 1
      while (j < n && /\d/.test(text[j]!)) j += 1
      tokens.push(text.slice(i, j))
      i = j
      continue
    }
    if (/\d/.test(ch) || (ch === '.' && i + 1 < n && /\d/.test(text[i + 1]!))) {
      let j = i
      while (j < n && (/\d/.test(text[j]!) || text[j] === '.')) j += 1
      let k = j
      if (k < n && text[k] === ' ') k += 1
      if (k < n && MEASURE.has(text[k]!)) {
        tokens.push(text.slice(i, k + 1))
        i = k + 1
        continue
      }
      tokens.push(text.slice(i, j))
      i = j
      continue
    }
    tokens.push(ch)
    i += 1
  }
  const merged: string[] = []
  for (const tok of tokens) {
    if (merged.length && tok && Array.from(tok).every((c) => HANG.has(c) || c === ' ')) merged[merged.length - 1] += tok
    else merged.push(tok)
  }
  return merged
}

export function wrapPaperLines(engine: Engine, text: string, size: number, tracking: number, maxWidth: number, bold = false) {
  const lines: string[] = []
  let cur = ''
  for (const tok of tokenizePaper(text)) {
    const trial = cur + tok
    if (cur && engine.measureLineWidth(trial, size, tracking, bold) > maxWidth) {
      lines.push(cur)
      cur = tok
    } else cur = trial
  }
  if (cur) lines.push(cur)
  return lines.map((line) => (line.startsWith(' ') ? line.trim() : line)).filter((line) => line.length)
}


export const MIDDOT = '·'

export function middotSlotWidth(engine: Engine, size: number, family?: string) {
  let ink = engine.measureInkWidth(MIDDOT, size, false, family)
  const advance = engine.measureLineWidth(MIDDOT, size, 0, false, family)
  // gkai 的 U+00B7 墨界盒等于全角 Advance，不能当可见墨宽；可见点约 0.125em。
  if (!advance || ink >= advance * 0.8) ink = size * (4 / 32)
  return ink + 0.18 * size * 2
}

/** 间隔点两侧的空格并进紧字距，不改文案本身。 */
export function tightMiddotParts(value: string) {
  return value.split(MIDDOT).map((part) => part.trim())
}

export function measureTightMiddotLine(engine: Engine, value: string, size: number, tracking = 0, bold = false, family?: string) {
  const parts = tightMiddotParts(value)
  if (parts.length <= 1) return engine.measureLineWidth(parts[0] ?? value, size, tracking, bold, family)
  const mid = middotSlotWidth(engine, size, family)
  return parts.reduce((sum, part) => sum + engine.measureLineWidth(part, size, tracking, bold, family), 0) + mid * (parts.length - 1)
}

export function drawTightMiddotText(engine: Engine, value: string, x: number, y: number, opts: Parameters<Engine['text']>[3] = {}) {
  if (!value.includes(MIDDOT)) {
    engine.text(value, x, y, opts)
    return
  }
  const size = opts.size ?? 22
  const tracking = opts.tracking ?? 0
  const family = opts.fontFamily
  const bold = Boolean(opts.bold)
  const parts = tightMiddotParts(value)
  const midW = middotSlotWidth(engine, size, family)
  const widths = parts.map((part) => engine.measureLineWidth(part, size, tracking, bold, family))
  const total = widths.reduce((sum, w) => sum + w, 0) + midW * (parts.length - 1)
  const align = opts.align ?? 'left'
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x
  const partOpts = { ...opts, align: 'left' as const, maxWidth: undefined }
  parts.forEach((part, i) => {
    if (part) engine.text(part, cursor, y, partOpts)
    cursor += widths[i]!
    if (i < parts.length - 1) {
      engine.text(MIDDOT, cursor + midW / 2, y, { ...partOpts, align: 'center' })
      cursor += midW
    }
  })
}


/** 底部检视条右槽：完整属性短语 + 词距，放不下则在词边界加省略号（U+2026）。 */
export const ELLIPSIS = '…'
export const INSPECT_STAT_SLOT = {
  x: 300,
  y: 1123,
  width: 316,
  size: 30,
  gap: 20,
  color: '#312014',
} as const

export function packAtomsWithEllipsis(
  engine: Engine,
  atoms: string[],
  size: number,
  gap: number,
  maxWidth: number,
  tracking = 0,
): { parts: string[]; ellipsis: boolean } {
  const widthOf = (value: string) => engine.measureLineWidth(value, size, tracking, false, KAITI_FAMILY)
  const ellW = widthOf(ELLIPSIS)
  const prefixWidth = (count: number) => {
    let used = 0
    for (let i = 0; i < count; i++) {
      used += widthOf(atoms[i]!) + (i === 0 ? 0 : gap)
    }
    return used
  }
  if (!atoms.length) return { parts: [], ellipsis: false }
  if (prefixWidth(atoms.length) <= maxWidth) return { parts: [...atoms], ellipsis: false }
  let count = 0
  for (let i = 1; i <= atoms.length; i++) {
    const used = prefixWidth(i) + gap + ellW
    if (used <= maxWidth) count = i
    else break
  }
  return { parts: atoms.slice(0, count), ellipsis: true }
}

export function drawInspectStatAtoms(engine: Engine, atoms: string[]) {
  const slot = INSPECT_STAT_SLOT
  const packed = packAtomsWithEllipsis(engine, atoms, slot.size, slot.gap, slot.width, 0)
  let x = slot.x
  const paint = (value: string) => {
    engine.text(value, x, slot.y, {
      size: slot.size,
      tracking: 0,
      align: 'left',
      baseline: 'alphabetic',
      color: slot.color,
      fontFamily: KAITI_FAMILY,
    })
    x += engine.measureLineWidth(value, slot.size, 0, false, KAITI_FAMILY) + slot.gap
  }
  packed.parts.forEach((part) => paint(part))
  if (packed.ellipsis) paint(ELLIPSIS)
}

/** 详情弹窗属性：按完整短语换行，最多三行，排不下则末行用省略号收住。 */
export function wrapStatAtomLines(
  engine: Engine,
  atoms: string[],
  size: number,
  tracking: number,
  sep: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const widthOf = (value: string) => engine.measureLineWidth(value, size, tracking, false, KAITI_FAMILY)
  const lines: string[][] = []
  let current: string[] = []
  const join = (parts: string[]) => parts.join(sep)
  for (const atom of atoms) {
    const trial = current.length ? join(current) + sep + atom : atom
    if (current.length && widthOf(trial) > maxWidth) {
      lines.push(current)
      current = [atom]
    } else {
      current.push(atom)
    }
  }
  if (current.length) lines.push(current)
  if (lines.length <= maxLines) return lines.map(join)
  const kept = lines.slice(0, maxLines - 1)
  const rest = lines.slice(maxLines - 1).flat()
  const last: string[] = []
  for (const atom of rest) {
    const body = last.length ? join(last) + sep + atom : atom
    const withEll = body + sep + ELLIPSIS
    if (widthOf(withEll) <= maxWidth) last.push(atom)
    else break
  }
  const lastText = last.length ? join(last) + sep + ELLIPSIS : ELLIPSIS
  return [...kept.map(join), lastText]
}
