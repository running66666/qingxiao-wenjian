import { asset, imageOf, thumbKey } from '../assets'
import { box, DESIGN_H, Engine, KAITI_FAMILY, type Rect, shiftRect } from '../engine'
import { COLORS, TABBAR, tabBarTop } from '../chrome'
import { BEASTS, DISCIPLES, SLOT_KIND, templateOf } from '../vendor/data'
import { advanceBlocked, affordReason, discipleUpgradeCost, isOwned, statsOf, unitPower } from '../vendor/logic/save'
import { isDispatched } from '../vendor/logic/dispatch'
import { itemOf } from '../vendor/logic/inventory'
import { beastRank, discipleRank } from '../vendor/logic/text'
import { click } from '../audio'
import type { GameStore } from '../store'
import { openBeastDetail } from './beasts'
import { drawSkillPopup } from './skill-popup'
import type { Cost, GearSlot } from '../vendor/types'
import {
  DETAIL_ART,
  DETAIL_BACK,
  DETAIL_BOND,
  DETAIL_BREAK,
  DETAIL_GOLD,
  DETAIL_NAME,
  DETAIL_PAPER,
  DETAIL_REALM_KEYS,
  DETAIL_REALM_SEAL,
  DETAIL_REALM_TEXT,
  DETAIL_RIGHT,
  DETAIL_SHADOW,
  DETAIL_SKILLS,
  DETAIL_SLOTS,
  DETAIL_STATS,
  DETAIL_STROKE,
  DETAIL_WELLS_INNER,
  DETAIL_WELLS_OUTER,
  GEAR_GOLD,
  GEAR_STROKE,
  centerIn,
} from '../detail-layout'
import { drawItemIcon } from './item-icon'

const DISCIPLE_LIST = { x: 56, y: 238, w: 608, h: 836, rowHeight: 203, rowStep: 211, textX: 200, textWidth: 343 } as const
const DISCIPLE_HINT_Y = 1138

function hitInClip(engine: Engine, id: string, raw: Rect, clip: Rect, handler: () => void, disabled = false, guide?: string) {
  const x = Math.max(raw.x, clip.x)
  const y = Math.max(raw.y, clip.y)
  const w = Math.min(raw.x + raw.w, clip.x + clip.w) - x
  const h = Math.min(raw.y + raw.h, clip.y + clip.h) - y
  if (w <= 0 || h <= 0) return
  engine.hit(id, box(x, y, w, h), handler, disabled, guide)
}
const TITLE = { x: 180, y: 20, w: 360, h: 145 }
const SUB = { x: 60, y: 115, w: 600, h: 119, firstBaseline: 191, leading: 30 }
const SUB_LINES = ['青锋剑门主杀伐，铁衣刀盟守前排，', '百草医谷疗伤，无影楼控场。'] as const
const SECT_COLOR: Record<string, string> = {
  '青锋剑门': '#B7E4EF',
  '铁衣刀盟': '#F0B59A',
  '百草医谷': '#B7E0C8',
  '无影楼': '#D2C4F0',
}
const NAME_INK = '#312014'
const RANK_INK = '#5A4030'

export function drawDisciples(engine: Engine, game: GameStore) {
  const L = DISCIPLE_LIST
  const tabTop = tabBarTop(engine)
  const listH = Math.min(L.h, Math.max(0, tabTop - L.y))
  const clip = box(L.x, L.y, L.w, listH)
  const owned = DISCIPLES.filter((item) => isOwned(game.save, item.id))
  const unowned = DISCIPLES.filter((item) => !isOwned(game.save, item.id))
  const rows = [...owned, ...unowned]
  const contentH = Math.max(listH, rows.length * L.rowStep - 8)
  engine.setScroll(Math.max(0, contentH - listH))
  const sy = engine.scrollY

  if (asset('disciple-list-bg')) {
    engine.drawAsset('disciple-list-bg')
  } else {
    engine.fill(box(0, 0, 720, 1280), '#1a140e')
    engine.text('弟子名册', 360, 80, { size: 36, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  }
  if (asset('disciple-list-header')) engine.drawAsset('disciple-list-header')
  // 不用烤字层：按 disciple-list-r3 type-spec 写楷体活字，避免字体不对、发虚和贴金边。
  engine.text('弟子', TITLE.x + TITLE.w / 2, TITLE.y + TITLE.h * 0.64, {
    size: 52,
    tracking: 10,
    align: 'center',
    baseline: 'alphabetic',
    gradient: ['rgb(214,168,86)', 'rgb(166,118,48)'],
    stroke: 'rgb(42,26,12)',
    strokeWidth: 0.9,
    fontFamily: KAITI_FAMILY,
  })
  SUB_LINES.forEach((line, i) => {
    engine.text(line, SUB.x + SUB.w / 2, SUB.firstBaseline + i * SUB.leading, {
      size: 26,
      tracking: 0,
      align: 'center',
      baseline: 'alphabetic',
      color: 'rgb(206,168,102)',
      stroke: 'rgb(42,26,12)',
      strokeWidth: 0.45,
      fontFamily: KAITI_FAMILY,
    })
  })

  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(clip.x, clip.y, clip.w, clip.h)
  ctx.clip()
  ctx.translate(0, -sy)

  rows.forEach((unit, i) => {
    const y = L.y + i * L.rowStep
    const row = box(L.x, y, L.w, L.rowHeight)
    if (asset('disciple-row-empty')) engine.drawAsset('disciple-row-empty', row)
    else {
      engine.roundFill(row, 'rgba(42,30,18,0.92)', 12)
      engine.stroke(row, COLORS.GOLD_STROKE, 1)
    }
    const progress = game.save.disciples[unit.id]
    const ownedRow = Boolean(progress)
    ctx.save()
    if (!ownedRow) ctx.globalAlpha = 0.72
    drawThumb(engine, unit.id, box(L.x + 47, y + 30, 87, 140))
    ctx.restore()
    const left = L.x + L.textX
    const nameBl = y + 62
    const badgeBox = box(left, nameBl + 4, 132, 36)
    if (asset('disciple-badge-empty')) engine.drawAsset('disciple-badge-empty', badgeBox)
    const ink = ownedRow ? NAME_INK : RANK_INK
    const sect = unit.sect ?? ''
    engine.text(unit.name, left, nameBl, {
      size: 28,
      color: ink,
      baseline: 'alphabetic',
      stroke: ownedRow ? 'rgba(49,32,20,0.31)' : 'rgba(90,64,48,0.27)',
      strokeWidth: 0.2,
      fontFamily: KAITI_FAMILY,
    })
    if (sect) {
      engine.text(sect, badgeBox.x + badgeBox.w / 2, badgeBox.y + badgeBox.h * 0.68, {
        size: 20,
        color: SECT_COLOR[sect] ?? '#F0D4A2',
        align: 'center',
        baseline: 'alphabetic',
        stroke: 'rgba(42,26,12,0.86)',
        strokeWidth: 0.35,
        fontFamily: KAITI_FAMILY,
      })
    }
    const rankBl = badgeBox.y + badgeBox.h + 20
    const rank = progress ? discipleRank(progress) : '尚未入门'
    engine.text(rank, left, rankBl, {
      size: 22,
      color: RANK_INK,
      baseline: 'alphabetic',
      stroke: 'rgba(90,64,48,0.27)',
      strokeWidth: 0.2,
      fontFamily: KAITI_FAMILY,
    })
    const metaLines: string[] = []
    if (progress) {
      const partner = game.save.bonds.find((b) => b.discipleId === unit.id)
      let meta = `战力 ${unitPower(game.save, unit.id)}`
      const suffixes: string[] = []
      if (partner) suffixes.push(` · 灵契 ${templateOf(partner.beastId).name}`)
      if (isDispatched(game.save, unit.id)) suffixes.push(' · 派遣中')
      const joined = meta + suffixes.join('')
      if (suffixes.length && engine.measureLineWidth(joined, 22) > L.textWidth) {
        metaLines.push(meta)
        metaLines.push(suffixes.join('').replace(/^ · /, ''))
      } else metaLines.push(joined)
    } else {
      metaLines.push('随试剑章节收入，不会凭空招募。')
    }
    metaLines.forEach((line, i) => {
      engine.text(line, left, rankBl + 24 + i * 24, {
        size: 22,
        color: ink,
        baseline: 'alphabetic',
        stroke: ownedRow ? 'rgba(49,32,20,0.31)' : 'rgba(90,64,48,0.27)',
        strokeWidth: 0.2,
        fontFamily: KAITI_FAMILY,
      })
    })
    if (ownedRow) {
      const guide = unit.id === 'ling-qingqiu' ? 'disciple-ling-qingqiu' : undefined
      hitInClip(engine, `disciple-${unit.id}`, box(row.x, row.y - sy, row.w, row.h), clip, () => game.open({ name: 'disciple', id: unit.id }), false, guide)
    }
  })
  ctx.restore()

  const scrollMax = Math.max(0, contentH - listH)
  const hintY = Math.min(DISCIPLE_HINT_Y, tabTop - (TABBAR.y - DISCIPLE_HINT_Y))
  if (scrollMax > 0 && sy < scrollMax - 0.5 && hintY >= clip.y + clip.h) {
    engine.text('下滑查看更多弟子', 360, hintY, {
      size: 18,
      tracking: 2,
      align: 'center',
      baseline: 'alphabetic',
      color: 'rgb(198,180,150)',
      stroke: 'rgb(198,180,150)',
      strokeWidth: 0.4,
      fontFamily: KAITI_FAMILY,
    })
  }
}

let detailPopup: 'break' | 'skills' | 'intro' | null = null
let detailPopupId = ''

export function drawDiscipleDetail(engine: Engine, game: GameStore, id: string) {
  if (detailPopupId !== id) {
    detailPopup = null
    detailPopupId = id
  }
  // 详情底板为整页 720×1280，无底栏；内容最底到灵契行，一般不用滑。若将来叠加更高块，仍可滚。
  engine.setScroll(Math.max(0, 1280 - DESIGN_H))
  const unit = templateOf(id)
  const progress = game.save.disciples[id]
  if (!progress || unit.kind !== 'disciple') {
    engine.clearScroll()
    engine.fill(box(0, 0, 720, 1280), '#1a140e')
    engine.text('找不到这位弟子。', 360, 400, { size: 26, align: 'center', color: COLORS.GOLD })
    engine.hit('detail-missing-back', engine.insetHud(DETAIL_BACK), () => game.back())
    return
  }

  if (asset('detail-bg')) engine.drawAsset('detail-bg')
  else engine.fill(box(0, 0, 720, 1280), '#1a140e')

  const portraitKey = `detail-portrait-${id}`
  if (asset(portraitKey)) engine.drawAsset(portraitKey)
  else drawThumb(engine, id, DETAIL_ART)

  const sectKey = `detail-seal-sect-${id}`
  if (asset(sectKey)) engine.drawAsset(sectKey)
  const realmKey = DETAIL_REALM_KEYS[progress.realm]
  if (realmKey && asset('detail-seal-realm-blank')) {
    engine.drawAsset('detail-seal-realm-blank', DETAIL_REALM_SEAL)
    const textKey = `detail-seal-realm-${realmKey}`
    if (asset(textKey)) engine.drawAsset(textKey, DETAIL_REALM_SEAL)
  }

  const detailBack = engine.insetHud(DETAIL_BACK)
  if (asset('detail-back')) engine.drawAsset('detail-back', detailBack)
  else {
    engine.drawAsset('btn-back', box(detailBack.x, detailBack.y, 160, 64))
    engine.text('返回', detailBack.x + 80, detailBack.y + 44, { size: 22, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
  }
  engine.hit('detail-back', detailBack, () => { click(); detailPopup = null; game.back() })
  engine.hit('detail-portrait', DETAIL_ART, () => { click(); detailPopup = 'intro' })

  goldCenter(engine, unit.name, DETAIL_NAME, 50)
  const rank = discipleRank(progress)
  const power = unitPower(game.save, id)
  const right = [unit.sect ?? '', rank, `战力 ${power}`]
  right.forEach((text, i) => goldCenter(engine, text, DETAIL_RIGHT[i]!, 34))

  const stats = statsOf(game.save, id)
  const line1 = `气血 ${stats.hp} · 攻击 ${stats.atk} · 防御 ${stats.def}`
  const line2 = `速度 ${stats.spd} · 会心 ${stats.crit}`
  paperCenter(engine, line1, box(DETAIL_STATS.x, DETAIL_STATS.y, DETAIL_STATS.w, DETAIL_STATS.h / 2), 22)
  paperCenter(engine, line2, box(DETAIL_STATS.x, DETAIL_STATS.y + DETAIL_STATS.h / 2, DETAIL_STATS.w, DETAIL_STATS.h / 2), 22)

  const skills = unit.skills.filter((skill) => skill.slot !== 'passive').slice(0, 3)
  skills.forEach((skill, i) => {
    const slot = DETAIL_SKILLS[i]!
    goldCenter(engine, skill.name, slot, 28)
    engine.hit(`detail-skill-${i}`, slot, () => { click(); detailPopup = 'skills' })
  })
  goldCenter(engine, rank, DETAIL_REALM_TEXT, 32)

  engine.hit('detail-break', DETAIL_BREAK, () => { click(); detailPopup = 'break' })

  const worn: { slot: GearSlot; itemId: string | null }[] = [
    { slot: 'weapon', itemId: progress.weaponId },
    { slot: 'armor', itemId: progress.armorId },
    { slot: 'charm', itemId: progress.charmId },
    { slot: 'fabao', itemId: progress.fabaoId },
  ]
  for (const entry of worn) {
    const outer = DETAIL_WELLS_OUTER[entry.slot]
    const inner = DETAIL_WELLS_INNER[entry.slot]
    const item = itemOf(game.save.inventory, entry.itemId)
    const wearable = item && item.kind !== '材料'
    if (wearable && item) {
      drawItemIcon(engine, item.defId, inner)
      gearName(engine, item.name, outer)
    } else {
      gearName(engine, SLOT_KIND[entry.slot], outer)
    }
    engine.hit(`detail-slot-${entry.slot}`, outer, () => {
      click()
      game.open({ name: 'warehouse', discipleId: id, slot: entry.slot })
    })
  }

  const partner = game.save.bonds.find((bond) => bond.discipleId === id)
  const bondText = partner ? `已与${templateOf(partner.beastId).name}缔结` : '尚未缔结'
  goldCenter(engine, bondText, DETAIL_BOND, 26)
  engine.hit('detail-bond', DETAIL_BOND, () => {
    if (!partner) return
    click()
    openBeastDetail(game, partner.beastId)
  })

  if (detailPopup) drawDetailPopup(engine, game, id)
}

function goldCenter(engine: Engine, text: string, r: Rect, size: number) {
  const c = centerIn(r)
  engine.text(text, c.x + 1, c.y + 1, { size, align: 'center', baseline: 'middle', color: DETAIL_SHADOW, maxWidth: r.w - 4 })
  engine.text(text, c.x, c.y, {
    size,
    align: 'center',
    baseline: 'middle',
    color: DETAIL_GOLD,
    stroke: DETAIL_STROKE,
    strokeWidth: 1.6,
    maxWidth: r.w - 4,
  })
}

function paperCenter(engine: Engine, text: string, r: Rect, size: number) {
  const c = centerIn(r)
  engine.text(text, c.x, c.y, { size, align: 'center', baseline: 'middle', color: DETAIL_PAPER, maxWidth: r.w - 4 })
}

function gearName(engine: Engine, text: string, r: Rect) {
  const x = r.x + r.w / 2
  const y = r.y + r.h - 12
  engine.text(text, x + 1, y + 1, { size: 22, align: 'center', baseline: 'middle', color: '#1C140E', maxWidth: r.w - 8 })
  engine.text(text, x, y, {
    size: 22,
    align: 'center',
    baseline: 'middle',
    color: GEAR_GOLD,
    stroke: GEAR_STROKE,
    strokeWidth: 1.6,
    maxWidth: r.w - 8,
  })
}

function formatCost(cost: Cost) {
  const parts: string[] = []
  if (cost.stones) parts.push(`灵石 ${cost.stones}`)
  if (cost.cultivation) parts.push(`修为 ${cost.cultivation}`)
  if (cost.scrolls) parts.push(`功法残卷 ${cost.scrolls}`)
  if (cost.pills) parts.push(`灵兽丹 ${cost.pills}`)
  return parts.join('    ')
}

function drawDetailPopup(engine: Engine, game: GameStore, id: string) {
  if (detailPopup === 'skills') {
    drawSkillPopup(engine, game, id, () => { detailPopup = null })
    return
  }
  engine.fill(box(0, 0, 720, 1280), 'rgba(0,0,0,0.62)')
  engine.hit('detail-popup-block', box(0, 0, 720, 1280), () => {})
  const card = box(70, 220, 580, 760)
  engine.roundFill(card, 'rgba(42,30,18,0.96)', 16)
  engine.stroke(card, COLORS.GOLD_STROKE, 2)
  const unit = templateOf(id)
  const progress = game.save.disciples[id]!
  if (detailPopup === 'intro') {
    engine.text(unit.name, 360, 300, { size: 36, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
    engine.wrapText(unit.blurb, 110, 360, 500, 36, { size: 22, color: COLORS.GOLD })
    const close = box(180, 860, 360, 70)
    engine.roundFill(close, '#3a2a18', 10)
    engine.text('关闭', 360, 906, { size: 26, align: 'center', color: COLORS.GOLD })
    engine.hit('detail-intro-close', close, () => { click(); detailPopup = null })
    return
  }
  const cost = discipleUpgradeCost(game.save, id)
  const blocked = advanceBlocked(game.save, id)
  const short = affordReason(game.save, cost)
  const reason = blocked ?? short
  engine.text('突破', 360, 300, { size: 36, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  engine.text(discipleRank(progress), 360, 360, { size: 24, align: 'center', color: COLORS.GOLD })
  if (cost) engine.text(formatCost(cost), 360, 430, { size: 22, align: 'center', color: COLORS.GOLD, maxWidth: 500 })
  if (reason) engine.text(reason, 360, 500, { size: 22, align: 'center', color: '#c9a070', maxWidth: 500 })
  else engine.wrapText('确认后将消耗上列资源，提升境界或层次。', 110, 500, 500, 34, { size: 22, color: COLORS.GOLD })
  const yes = box(120, 720, 200, 72)
  const no = box(400, 720, 200, 72)
  engine.roundFill(yes, reason || !cost ? '#3a2a18' : '#6b2a1a', 10)
  engine.roundFill(no, '#3a2a18', 10)
  engine.text('确认突破', yes.x + 100, yes.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.text('再想想', no.x + 100, no.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.hit('detail-break-yes', yes, () => {
    if (reason || !cost) { game.notify(reason || '已至顶点', 'deny'); return }
    game.upgradeDisciple(id)
    detailPopup = null
  })
  engine.hit('detail-break-no', no, () => { click(); detailPopup = null })
}

export function drawBeasts(engine: Engine, game: GameStore) {
  const list = BEASTS.filter((item) => isOwned(game.save, item.id))
  engine.setScroll(Math.max(0, 220 + list.length * 200 - DESIGN_H))
  const sy = engine.scrollY
  engine.fill(box(0, 0, 720, 1280), '#1a140e')
  engine.ctx.save()
  engine.ctx.translate(0, -sy)
  engine.text('灵宠', 360, 80, { size: 36, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  if (!list.length) {
    engine.wrapText('山门尚未收入灵宠。通过第一场试剑后，会有初始灵宠到来。', 80, 200, 560, 36, { size: 22, color: COLORS.GOLD })
  }
  list.forEach((unit, i) => {
    const y = 140 + i * 200
    const row = box(36, y, 648, 180)
    engine.roundFill(row, 'rgba(42,30,18,0.92)', 12)
    drawThumb(engine, unit.id, box(56, y + 16, 112, 148))
    const progress = game.save.beasts[unit.id]
    engine.text(unit.name, 190, y + 60, { size: 30, color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
    engine.text(progress ? beastRank(progress) : '', 190, y + 104, { size: 20, color: COLORS.GOLD })
    engine.hit(`beast-${unit.id}`, box(row.x, row.y - sy, row.w, row.h), () => openBeastDetail(game, unit.id))
  })
  const ask = box(180, 1100 + sy, 360, 72)
  engine.roundFill(box(180, 1100, 360, 72), '#3a2a18', 10)
  engine.text('山门问灵', 360, 1146, { size: 26, align: 'center', color: COLORS.GOLD })
  engine.hit('askling', box(ask.x, ask.y - sy, ask.w, ask.h), () => game.open({ name: 'askling' }))
  engine.ctx.restore()
}

export function drawBeastDetail(engine: Engine, game: GameStore, id: string) {
  engine.clearScroll()
  engine.fill(box(0, 0, 720, 1280), '#1a140e')
  const listBack = engine.insetHud(box(24, 36, 160, 64))
  engine.drawAsset('btn-back', listBack)
  engine.text('返回', listBack.x + 80, listBack.y + 42, { size: 24, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE })
  engine.hit('beast-back', listBack, () => { click(); game.back() })
  const unit = templateOf(id)
  const progress = game.save.beasts[id]
  const stats = statsOf(game.save, id)
  engine.text(unit.name, 360, 88, { size: 36, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  drawThumb(engine, id, box(250, 130, 220, 294))
  engine.text(progress ? beastRank(progress) : '', 360, 460, { size: 22, align: 'center', color: COLORS.GOLD })
  engine.wrapText(unit.blurb, 70, 510, 580, 32, { size: 20, color: '#d8c49a' })
  const lines = [`气血 ${stats.hp}`, `攻击 ${stats.atk}`, `防御 ${stats.def}`, `速度 ${stats.spd}`, `会心 ${Math.round(stats.crit)}%`]
  lines.forEach((line, i) => {
    engine.text(line, i < 3 ? 140 : 420, 700 + (i % 3) * 48, { size: 24, color: COLORS.GOLD })
  })
  const up = box(180, 1140, 360, 72)
  engine.roundFill(up, '#5a3a16', 10)
  engine.text('提升品阶', 360, 1186, { size: 26, align: 'center', color: COLORS.GOLD })
  engine.hit('upgrade-beast', up, () => game.upgradeBeast(id))
}

function drawThumb(engine: Engine, id: string, dest: { x: number; y: number; w: number; h: number }) {
  const img = imageOf(thumbKey(id))
  if (!img) {
    engine.fill(dest, '#2a1d12')
    return
  }
  const s = Math.max(dest.w / img.width, dest.h / img.height)
  const w = img.width * s
  const h = img.height * s
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(dest.x, dest.y, dest.w, dest.h)
  ctx.clip()
  ctx.drawImage(img as unknown as CanvasImageSource, dest.x - (w - dest.w) / 2, dest.y - (h - dest.h) * 0.35, w, h)
  ctx.restore()
}
