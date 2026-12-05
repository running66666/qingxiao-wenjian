import { COLORS } from '../chrome'
import { box, Engine } from '../engine'
import { templateOf } from '../vendor/data'
import { changeTactics, manualSwap } from '../vendor/logic/combat'
import { STRATEGIES, SUB_CONDITIONS, type BattleState, type Combatant, type Tactic } from '../vendor/types'

export type BattlePanel = 'none' | 'sub' | 'tactic'

export type BattlePanelState = {
  panel: BattlePanel
  outId: string | null
  inId: string | null
  draft: Record<string, Tactic>
  draftUid: string | null
}

export function emptyPanelState(): BattlePanelState {
  return { panel: 'none', outId: null, inId: null, draft: {}, draftUid: null }
}

export function openSwapPanel(state: BattlePanelState) {
  state.panel = 'sub'
  state.outId = null
  state.inId = null
}

export function openTacticPanel(state: BattlePanelState, battle: BattleState) {
  const ally = battle.units.filter((unit) => unit.side === 'ally')
  const draft: Record<string, Tactic> = {}
  for (const unit of ally) {
    draft[unit.uid] = { priority: [...unit.priority], strategy: unit.strategy, sub: unit.sub }
  }
  state.panel = 'tactic'
  state.draft = draft
  state.draftUid = ally[0]?.uid ?? null
}

export function closePanel(state: BattlePanelState) {
  state.panel = 'none'
  state.outId = null
  state.inId = null
  state.draft = {}
  state.draftUid = null
}

export function tryManualSwap(battle: BattleState, outId: string | null, inId: string | null): { next: BattleState; ok: boolean; error?: string } {
  if (!outId || !inId) return { next: battle, ok: false, error: '请先选择下场与上场的人' }
  const next = manualSwap(battle, outId, inId)
  if (next === battle) return { next: battle, ok: false, error: '这次换人没有生效' }
  return { next, ok: true }
}

export function tryChangeTactics(battle: BattleState, draft: Record<string, Tactic>): { next: BattleState; ok: boolean; error?: string } {
  const updates = Object.entries(draft).map(([uid, tactic]) => ({
    uid,
    priority: tactic.priority,
    strategy: tactic.strategy,
    sub: tactic.sub,
  }))
  const next = changeTactics(battle, updates)
  if (next === battle) return { next: battle, ok: false, error: '战术没有变化' }
  return { next, ok: true }
}

function choice(engine: Engine, id: string, x: number, y: number, w: number, h: number, label: string, on: boolean, action: () => void) {
  engine.roundFill(box(x, y, w, h), on ? '#5a3a16' : '#2a1d12', 8)
  engine.text(label, x + w / 2, y + h * 0.65, { size: 22, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, maxWidth: w - 12 })
  engine.hit(id, box(x, y, w, h), action)
}

export function drawSwapPanel(engine: Engine, battle: BattleState, state: BattlePanelState, onApply: (next: BattleState, message?: string, deny?: boolean) => void, onClose: () => void) {
  const ally = battle.units.filter((unit) => unit.side === 'ally')
  const field = ally.filter((unit) => unit.onField)
  const bench = ally.filter((unit) => !unit.onField && unit.alive)
  engine.fill({ x: 0, y: 0, w: 720, h: 1280 }, 'rgba(14,10,8,0.88)')
  engine.hit('swap-dim', { x: 0, y: 0, w: 720, h: 1280 }, () => {})
  engine.roundFill(box(50, 160, 620, 960), 'rgba(42,30,18,0.96)', 16)
  engine.text('手动换人', 360, 220, { size: 32, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  engine.wrapText(`本场还可换 ${battle.manualLeft} 次。替补会占住原来的位置，本回合不再出手。`, 90, 260, 540, 32, { size: 20, color: COLORS.GOLD })
  engine.text('下场', 90, 360, { size: 24, color: COLORS.GOLD, bold: true })
  field.forEach((unit, i) => {
    const y = 380 + i * 70
    const label = unit.alive ? unit.name : `${unit.name} · 已倒下`
    choice(engine, `swap-out-${unit.uid}`, 90, y, 540, 60, label, state.outId === unit.uid, () => { state.outId = unit.uid })
  })
  const benchTop = 380 + field.length * 70 + 36
  engine.text('上场', 90, benchTop, { size: 24, color: COLORS.GOLD, bold: true })
  if (!bench.length) engine.text('没有可上场的替补。', 360, benchTop + 50, { size: 20, align: 'center', color: '#c9a070' })
  bench.forEach((unit, i) => {
    const y = benchTop + 20 + i * 70
    choice(engine, `swap-in-${unit.uid}`, 90, y, 540, 60, unit.name, state.inId === unit.uid, () => { state.inId = unit.uid })
  })
  const cancel = box(90, 1010, 220, 70)
  const ok = box(410, 1010, 220, 70)
  engine.roundFill(cancel, '#3a2a18', 10)
  engine.roundFill(ok, '#5a3a16', 10)
  engine.text('取消', cancel.x + 110, cancel.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.text('确认换人', ok.x + 110, ok.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.hit('swap-cancel', cancel, onClose)
  engine.hit('swap-ok', ok, () => {
    const result = tryManualSwap(battle, state.outId, state.inId)
    if (!result.ok) { onApply(battle, result.error, true); return }
    onApply(result.next)
  })
}

export function drawTacticPanel(engine: Engine, battle: BattleState, state: BattlePanelState, onApply: (next: BattleState, message?: string, deny?: boolean) => void, onClose: () => void) {
  const ally = battle.units.filter((unit) => unit.side === 'ally')
  const uid = state.draftUid && state.draft[state.draftUid] ? state.draftUid : ally[0]?.uid ?? null
  const unit = ally.find((item) => item.uid === uid) ?? null
  const tactic = uid ? state.draft[uid] : null
  engine.fill({ x: 0, y: 0, w: 720, h: 1280 }, 'rgba(14,10,8,0.88)')
  engine.hit('tactic-dim', { x: 0, y: 0, w: 720, h: 1280 }, () => {})
  engine.roundFill(box(40, 80, 640, 1120), 'rgba(42,30,18,0.96)', 16)
  engine.text('调整战术', 360, 140, { size: 32, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  engine.wrapText('本场只能调整一次，可同时改多名我方单位。', 80, 180, 560, 32, { size: 20, color: COLORS.GOLD })
  ally.forEach((item, i) => {
    const x = 70 + (i % 3) * 200
    const y = 250 + Math.floor(i / 3) * 64
    choice(engine, `tactic-unit-${item.uid}`, x, y, 188, 56, item.name, uid === item.uid, () => { state.draftUid = item.uid })
  })
  let y = 250 + Math.ceil(ally.length / 3) * 64 + 20
  if (unit && tactic) {
    const template = templateOf(unit.templateId)
    engine.text('出手顺序', 80, y + 20, { size: 24, color: COLORS.GOLD, bold: true })
    y += 36
    tactic.priority.forEach((skillId, index) => {
      const skill = template.skills.find((item) => item.id === skillId)
      if (!skill || skill.slot === 'passive') return
      engine.text(skill.name, 80, y + 36, { size: 22, color: COLORS.GOLD })
      const up = box(400, y, 100, 48)
      const down = box(520, y, 100, 48)
      engine.roundFill(up, index === 0 ? '#2a1d12' : '#5a3a16', 8)
      engine.roundFill(down, index === tactic.priority.length - 1 ? '#2a1d12' : '#5a3a16', 8)
      engine.text('上移', up.x + 50, up.y + 32, { size: 18, align: 'center', color: COLORS.GOLD })
      engine.text('下移', down.x + 50, down.y + 32, { size: 18, align: 'center', color: COLORS.GOLD })
      engine.hit(`prio-up-${index}`, up, () => {
        if (index === 0) return
        const next = [...tactic.priority]
        const [item] = next.splice(index, 1)
        if (!item) return
        next.splice(index - 1, 0, item)
        state.draft[unit.uid] = { ...tactic, priority: next }
      }, index === 0)
      engine.hit(`prio-down-${index}`, down, () => {
        if (index >= tactic.priority.length - 1) return
        const next = [...tactic.priority]
        const [item] = next.splice(index, 1)
        if (!item) return
        next.splice(index + 1, 0, item)
        state.draft[unit.uid] = { ...tactic, priority: next }
      }, index === tactic.priority.length - 1)
      y += 56
    })
    engine.text('索敌', 80, y + 24, { size: 24, color: COLORS.GOLD, bold: true })
    y += 40
    STRATEGIES.forEach((strategy, i) => {
      const x = 70 + (i % 2) * 290
      const yy = y + Math.floor(i / 2) * 58
      choice(engine, `strategy-${strategy}`, x, yy, 276, 52, strategy, tactic.strategy === strategy, () => {
        state.draft[unit.uid] = { ...tactic, strategy }
      })
    })
    y += Math.ceil(STRATEGIES.length / 2) * 58 + 16
    engine.text('自动换人', 80, y + 24, { size: 24, color: COLORS.GOLD, bold: true })
    y += 40
    SUB_CONDITIONS.forEach((sub, i) => {
      choice(engine, `sub-${sub}`, 70, y + i * 58, 580, 52, sub, tactic.sub === sub, () => {
        state.draft[unit.uid] = { ...tactic, sub }
      })
    })
  }
  const cancel = box(90, 1110, 220, 70)
  const ok = box(410, 1110, 220, 70)
  engine.roundFill(cancel, '#3a2a18', 10)
  engine.roundFill(ok, '#5a3a16', 10)
  engine.text('取消', cancel.x + 110, cancel.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.text('确认调整', ok.x + 110, ok.y + 46, { size: 24, align: 'center', color: COLORS.GOLD })
  engine.hit('tactic-cancel', cancel, onClose)
  engine.hit('tactic-ok', ok, () => {
    const result = tryChangeTactics(battle, state.draft)
    if (!result.ok) { onApply(battle, result.error, true); return }
    onApply(result.next)
  })
}

export function skillNameOf(unit: Combatant, skillId: string) {
  return unit.skills.find((skill) => skill.id === skillId)?.name ?? templateOf(unit.templateId).skills.find((skill) => skill.id === skillId)?.name ?? skillId
}
