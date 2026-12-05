import { asset } from '../assets'
import { audioCreditsText } from '../audio-credits'
import {
  getAudioSettings,
  setMusicEnabled,
  setMusicVolume,
  setSfxEnabled,
  setSfxVolume,
  click,
} from '../audio'
import { COLORS } from '../chrome'
import { box, DESIGN_H, DESIGN_W, Engine, type Rect } from '../engine'
import { ensureExtraPack } from '../subpack'
import type { GameStore } from '../store'
import { STAGES } from '../vendor/data'
import { clearedStageCount, teamPower } from '../vendor/logic/save'

export type SettingsPanel = 'settings' | 'reset' | 'credits' | null

const GOLD = '#ECD384'
const GOLD_DIM = '#967C54'
const INK = '#1A1410'
const GOLD_STROKE = '#3A220C'

const SHELL = box(50, 72, 620, 1136)
const INPUT = box(210, 302, 220, 51)
const BTN_RENAME = box(452, 302, 140, 52)
const BTN_RESET = box(247, 474, 216, 80)
const MUSIC_ON = box(400, 759, 100, 37)
const MUSIC_OFF = box(506, 759, 100, 37)
const MUSIC_TRACK = box(262, 826, 270, 33)
const SFX_ON = box(400, 891, 100, 37)
const SFX_OFF = box(506, 891, 100, 37)
const SFX_TRACK = box(262, 958, 270, 33)
const BTN_CREDITS = box(148, 1038, 160, 59)
const BTN_CLOSE = box(402, 1038, 160, 59)
const RESET_SHELL = box(50, 331, 620, 618)
const RESET_CANCEL = box(128, 829, 216, 80)
const RESET_OK = box(376, 829, 216, 80)

const KNOB_W = 40
const FILL_H = 35

let draftName = ''
let editingName = false
let keyboardBound = false

function bindKeyboard(engine: Engine) {
  if (keyboardBound) return
  const wxAny = typeof wx === 'undefined' ? null : (wx as typeof wx & {
    onKeyboardInput?: (cb: (res: { value?: string }) => void) => void
    onKeyboardConfirm?: (cb: (res: { value?: string }) => void) => void
    onKeyboardComplete?: (cb: (res?: { value?: string }) => void) => void
    showKeyboard?: (opts: Record<string, unknown>) => void
    hideKeyboard?: () => void
  })
  if (!wxAny?.onKeyboardInput) return
  keyboardBound = true
  wxAny.onKeyboardInput((res) => {
    draftName = String(res?.value ?? '').slice(0, 8)
    engine.dirty = true
  })
  wxAny.onKeyboardConfirm((res) => {
    draftName = String(res?.value ?? draftName).slice(0, 8)
    engine.dirty = true
  })
  wxAny.onKeyboardComplete((res) => {
    if (res?.value != null) draftName = String(res.value).slice(0, 8)
    editingName = false
    engine.dirty = true
  })
}

function showKeyboard(engine: Engine, value: string) {
  bindKeyboard(engine)
  const wxAny = typeof wx === 'undefined' ? null : (wx as typeof wx & { showKeyboard?: (opts: Record<string, unknown>) => void })
  if (typeof wxAny?.showKeyboard === 'function') {
    wxAny.showKeyboard({
      defaultValue: value,
      maxLength: 8,
      multiple: false,
      confirmHold: false,
      confirmType: 'done',
    })
  }
}

function hideKeyboard() {
  const wxAny = typeof wx === 'undefined' ? null : (wx as typeof wx & { hideKeyboard?: () => void })
  try { wxAny?.hideKeyboard?.() } catch { /* ignore */ }
  editingName = false
}

function r(boxLike: [number, number, number, number] | Rect): Rect {
  if (Array.isArray(boxLike)) {
    const [x, y, w, h] = boxLike
    return w > 200 && h > 200 && w > x ? box(x, y, w, h) : box(x, y, w, h)
  }
  return boxLike
}

export function drawSettings(engine: Engine, game: GameStore, panel: SettingsPanel, setPanel: (p: SettingsPanel) => void) {
  if (!panel) return
  void ensureExtraPack()
  // 全屏挡住背面，避免点到首页「领取」或页签；弹层自身在遮罩之后登记点击。
  engine.fill(box(0, 0, DESIGN_W, DESIGN_H), 'rgba(14,10,8,0.72)')
  engine.hit('settings-block', box(0, 0, DESIGN_W, DESIGN_H), () => {})

  if (panel === 'credits') {
    drawCredits(engine, setPanel)
    return
  }
  if (panel === 'reset') {
    drawResetConfirm(engine, game, setPanel)
    return
  }

  if (asset('settings-shell')) engine.drawAsset('settings-shell')
  else {
    engine.roundFill(SHELL, 'rgba(42,30,18,0.96)', 16)
    engine.stroke(SHELL, COLORS.GOLD_STROKE, 2)
    engine.text('设置', DESIGN_W / 2, 140, { size: 40, align: 'center', color: GOLD, stroke: GOLD_STROKE, bold: true })
  }
  if (asset('settings-components')) engine.drawAsset('settings-components')
  if (asset('settings-type-fixed')) engine.drawAsset('settings-type-fixed')

  const save = game.save
  const audio = getAudioSettings()
  if (!editingName && !draftName) draftName = save.sectName
  const shown = editingName || draftName ? draftName : save.sectName
  const stats = `上阵战力 ${teamPower(save)} · 试剑进度 ${clearedStageCount(save)} / ${STAGES.length}`
  engine.text(stats, 136, 273, { size: 26, color: INK })
  if (asset('settings-input-slot')) engine.drawAsset('settings-input-slot', INPUT)
  engine.text(shown || '请输入宗门名', 228, 338, { size: 28, color: shown ? INK : GOLD_DIM, maxWidth: 200 })
  // 03 层已有「改名」「最多 8 个字」；再写一次以防固定层未载入，颜色贴近宣纸不叠成重影。
  if (!asset('settings-type-fixed')) {
    engine.text('改名', 492, 339, { size: 26, color: GOLD, stroke: GOLD_STROKE })
    engine.text('最多 8 个字', 214, 384, { size: 22, color: GOLD_DIM })
  }

  engine.hit('settings-input', INPUT, () => {
    click()
    editingName = true
    draftName = shown
    showKeyboard(engine, draftName)
  })
  engine.hit('settings-rename', BTN_RENAME, () => {
    click()
    const name = (editingName ? draftName : shown).trim()
    hideKeyboard()
    game.rename(name)
    draftName = game.save.sectName
  })

  drawToggle(engine, MUSIC_ON, MUSIC_OFF, audio.musicEnabled, (on) => setMusicEnabled(on))
  drawSlider(engine, 'music-vol', MUSIC_TRACK, audio.musicVolume, 852, (v) => setMusicVolume(v))
  drawToggle(engine, SFX_ON, SFX_OFF, audio.sfxEnabled, (on) => setSfxEnabled(on))
  drawSlider(engine, 'sfx-vol', SFX_TRACK, audio.sfxVolume, 984, (v) => setSfxVolume(v))

  // 改名编辑时再挡一层，避免点到「重置修行」
  if (editingName) {
    engine.hit('settings-edit-guard', BTN_RESET, () => {})
  }
  engine.hit('settings-reset', BTN_RESET, () => {
    if (editingName) return
    click()
    setPanel('reset')
  })
  engine.hit('settings-credits', BTN_CREDITS, () => { click(); setPanel('credits') })
  engine.hit('settings-close', BTN_CLOSE, () => {
    click()
    hideKeyboard()
    draftName = ''
    setPanel(null)
  })
  void r
}

function drawToggle(engine: Engine, onBox: Rect, offBox: Rect, on: boolean, set: (on: boolean) => void) {
  const onColor = on ? GOLD : GOLD_DIM
  const offColor = !on ? GOLD : GOLD_DIM
  engine.text('开启', onBox.x + onBox.w / 2, onBox.y + onBox.h * 0.72, { size: 22, align: 'center', color: onColor, stroke: on ? GOLD_STROKE : undefined })
  engine.text('关闭', offBox.x + offBox.w / 2, offBox.y + offBox.h * 0.72, { size: 22, align: 'center', color: offColor, stroke: !on ? GOLD_STROKE : undefined })
  engine.hit(`toggle-on-${onBox.y}`, onBox, () => { click(); set(true) })
  engine.hit(`toggle-off-${offBox.y}`, offBox, () => { click(); set(false) })
}

function drawSlider(engine: Engine, id: string, track: Rect, value: number, valueBaseline: number, set: (n: number) => void) {
  const t = Math.max(0, Math.min(1, value / 100))
  const fillW = Math.max(2, track.w * t)
  if (asset('settings-slider-fill')) {
    const img = asset('settings-slider-fill')!
    engine.drawAssetSlice('settings-slider-fill', box(track.x, track.y + (track.h - FILL_H) / 2, fillW, FILL_H), { x: 0, y: 0, w: Math.max(1, img.nativeW * t), h: img.nativeH })
  } else {
    engine.fill(box(track.x, track.y + 8, fillW, 16), GOLD)
  }
  const knobX = track.x + fillW - KNOB_W / 2
  const knobY = track.y + (track.h - 39) / 2
  if (asset('settings-slider-knob')) engine.drawAsset('settings-slider-knob', box(knobX, knobY, KNOB_W, 39))
  else engine.roundFill(box(knobX, knobY, KNOB_W, 39), '#3d6a4a', 16)
  engine.text(String(value), 552, valueBaseline, { size: 26, color: INK })
  engine.hit(id, box(track.x - 10, track.y - 8, track.w + 20, track.h + 16), () => {
    // 由点击横坐标近似设值；拖动在小游戏触控里另说，先保证可调且不穿透。
  })
  engine.hit(`${id}-set`, box(track.x - 10, track.y - 8, track.w + 20, track.h + 16), () => {
    // placeholder overwritten below
  })
  // 重新登记：用闭包读点击位置做不到（hit 不传坐标）。拆成 10 段热区。
  const steps = 10
  for (let i = 0; i < steps; i++) {
    const sl = box(track.x + (track.w * i) / steps, track.y - 8, track.w / steps, track.h + 16)
    engine.hit(`${id}-${i}`, sl, () => {
      click()
      set(Math.round(((i + 0.5) / steps) * 100))
    })
  }
}

function drawResetConfirm(engine: Engine, game: GameStore, setPanel: (p: SettingsPanel) => void) {
  // 设置外壳仍在下面时，确认叠在上面
  if (asset('settings-shell')) engine.drawAsset('settings-shell')
  if (asset('settings-components')) engine.drawAsset('settings-components')
  if (asset('settings-type-fixed')) engine.drawAsset('settings-type-fixed')
  if (asset('settings-reset-shell')) engine.drawAsset('settings-reset-shell')
  else engine.roundFill(RESET_SHELL, 'rgba(42,30,18,0.96)', 16)
  if (asset('settings-reset-buttons')) engine.drawAsset('settings-reset-buttons')
  if (asset('settings-reset-type')) engine.drawAsset('settings-reset-type')
  else {
    engine.text('重置修行', DESIGN_W / 2, 395, { size: 44, align: 'center', color: GOLD, stroke: GOLD_STROKE, bold: true })
    engine.text('宗门会回到刚立山门的样子。', DESIGN_W / 2, 520, { size: 24, align: 'center', color: INK })
    engine.text('资源、养成、仓库、灵契、布阵、', DESIGN_W / 2, 560, { size: 24, align: 'center', color: INK })
    engine.text('派遣与掌门进度都会清空。', DESIGN_W / 2, 600, { size: 24, align: 'center', color: INK })
    engine.text('取消', RESET_CANCEL.x + RESET_CANCEL.w / 2, RESET_CANCEL.y + 52, { size: 26, align: 'center', color: GOLD })
    engine.text('确定重置', RESET_OK.x + RESET_OK.w / 2, RESET_OK.y + 52, { size: 26, align: 'center', color: GOLD })
  }
  engine.hit('reset-cancel', RESET_CANCEL, () => { click(); setPanel('settings') })
  engine.hit('reset-ok', RESET_OK, () => { click(); hideKeyboard(); draftName = ''; game.reset(); setPanel(null) })
}

function drawCredits(engine: Engine, setPanel: (p: SettingsPanel) => void) {
  const card = box(50, 72, 620, 1136)
  engine.roundFill(card, 'rgba(42,30,18,0.96)', 16)
  engine.stroke(card, COLORS.GOLD_STROKE, 2)
  engine.text('音频鸣谢', DESIGN_W / 2, 140, { size: 36, align: 'center', color: GOLD, stroke: GOLD_STROKE, bold: true })
  const lines = (audioCreditsText() || '音频鸣谢载入中，请稍后再打开。').split('\n')
  let y = 190
  const ctx = engine.ctx
  ctx.save()
  ctx.beginPath()
  ctx.rect(70, 170, 580, 960)
  ctx.clip()
  for (const line of lines) {
    if (y > 1120) break
    engine.wrapText(line || ' ', 80, y, 560, 28, { size: 18, color: '#D6BA8C' })
    y += line ? Math.max(28, Math.ceil((line.length * 18) / 28) ) : 16
    // wrapText already advanced visually but we step conservatively
    y += 8
  }
  ctx.restore()
  const back = box(260, 1148, 200, 48)
  engine.roundFill(back, '#5a3a16', 8)
  engine.text('返回', back.x + back.w / 2, back.y + 32, { size: 24, align: 'center', color: GOLD, stroke: GOLD_STROKE })
  engine.hit('credits-back', box(50, 72, 620, 1136), () => {})
  engine.hit('credits-back-btn', back, () => { click(); setPanel('settings') })
}
