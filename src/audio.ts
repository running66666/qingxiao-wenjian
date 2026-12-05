import { audioSrc, onExtraAudioRegistered } from './assets'

const SETTINGS_KEY = 'qingxiao-wenjian-audio-v1'

export interface AudioSettings {
  musicEnabled: boolean
  sfxEnabled: boolean
  musicVolume: number
  sfxVolume: number
}

let settings: AudioSettings = { musicEnabled: true, sfxEnabled: true, musicVolume: 70, sfxVolume: 85 }

function clampVolume(n: unknown) {
  const v = typeof n === 'number' ? n : Number(n)
  if (!Number.isFinite(v)) return 70
  return Math.max(0, Math.min(100, Math.round(v)))
}

function musicGain() {
  return settings.musicEnabled ? settings.musicVolume / 100 : 0
}

function sfxGain() {
  return settings.sfxEnabled ? settings.sfxVolume / 100 : 0
}
const sfxPool = new Map<string, InnerAudio>()
let music: InnerAudio | null = null
let currentBgm: string | null = null
let unlocked = false

function readSettings(): AudioSettings {
  try {
    const raw = wx.getStorageSync(SETTINGS_KEY)
    if (!raw) return { musicEnabled: true, sfxEnabled: true }
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return {
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : true,
      musicVolume: clampVolume(parsed.musicVolume ?? 70),
      sfxVolume: clampVolume(parsed.sfxVolume ?? 85),
    }
  } catch {
    return { musicEnabled: true, sfxEnabled: true, musicVolume: 70, sfxVolume: 85 }
  }
}

function writeSettings() {
  try {
    wx.setStorageSync(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // 写入失败不影响游戏
  }
}

function makeAudio(src: string, loop: boolean): InnerAudio {
  const ctx = wx.createInnerAudioContext()
  ctx.src = src
  ctx.loop = loop
  ctx.volume = 1
  // 具体音量在播放时按设置写入
  ctx.autoplay = false
  if ('obeyMuteSwitch' in ctx) ctx.obeyMuteSwitch = false
  return ctx
}

export function initAudio() {
  settings = readSettings()
  onExtraAudioRegistered(flushPendingSfx)
}

export function getAudioSettings(): AudioSettings {
  return { ...settings }
}

export function setMusicEnabled(on: boolean) {
  settings.musicEnabled = on
  writeSettings()
  if (!on) stopMusic()
  else if (currentBgm) playMusic(currentBgm)
}

export function setSfxEnabled(on: boolean) {
  settings.sfxEnabled = on
  writeSettings()
}

export function setMusicVolume(n: number) {
  settings.musicVolume = clampVolume(n)
  writeSettings()
  applyVolumes()
}

export function setSfxVolume(n: number) {
  settings.sfxVolume = clampVolume(n)
  writeSettings()
  applyVolumes()
}

function applyVolumes() {
  if (music) {
    try { music.volume = musicGain() } catch { /* ignore */ }
  }
  for (const ctx of sfxPool.values()) {
    try { ctx.volume = sfxGain() } catch { /* ignore */ }
  }
}

export function unlockAudio() {
  unlocked = true
  if (currentBgm && settings.musicEnabled) playMusic(currentBgm)
}

export function playMusic(key: string) {
  currentBgm = key
  if (!settings.musicEnabled) {
    stopMusic()
    return
  }
  const src = audioSrc(key)
  if (!src) return
  if (music && (music as any)._key === key) {
    try { music.volume = musicGain(); music.play() } catch { /* ignore */ }
    return
  }
  stopMusic()
  music = makeAudio(src, true)
  ;(music as any)._key = key
  try { music.volume = musicGain(); music.play() } catch { /* 需用户触摸后再播 */ }
}

export function stopMusic() {
  if (!music) return
  try { music.stop(); music.destroy() } catch { /* ignore */ }
  music = null
}

const pendingSfx: string[] = []

export function playSfx(key: string) {
  if (!settings.sfxEnabled) return
  const src = audioSrc(key)
  if (!src) {
    if (!pendingSfx.includes(key)) {
      pendingSfx.push(key)
      if (pendingSfx.length > 24) pendingSfx.shift()
    }
    return
  }
  let ctx = sfxPool.get(key)
  if (!ctx) {
    ctx = makeAudio(src, false)
    sfxPool.set(key, ctx)
  }
  try {
    ctx.volume = sfxGain()
    ctx.stop()
    ctx.startTime = 0
    ctx.play()
  } catch {
    // ignore
  }
}

export function flushPendingSfx() {
  const keys = pendingSfx.splice(0)
  for (const key of keys) playSfx(key)
}

export function click() { playSfx('sfx_ui_click') }

let lastVibrateAt = 0
const VIBRATE_COOLDOWN = 100

/** Click sound plus one short vibrate, with ~100ms vibrate cooldown. */
export function pressTick() {
  click()
  const now = Date.now()
  if (now - lastVibrateAt < VIBRATE_COOLDOWN) return
  lastVibrateAt = now
  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') wx.vibrateShort({ type: 'light' })
  } catch {
    // node / missing API
  }
}

export function deny() { playSfx('sfx_ui_deny') }
export function reward() { playSfx('sfx_reward') }

void unlocked
