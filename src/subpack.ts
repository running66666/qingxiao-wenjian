import { loadBattleImages, loadExtraImages, loadRevealImages, loadVfxImages, registerExtraAudio, setRevealManifest } from './assets'
import { setAudioCredits } from './audio-credits'
import vfxAudioRaw from '../extra-vfx/audio.json'
import { setRevealTimeline } from './reveal'
import { loadVfxSpecPackFromGame, setVfxSpecPack } from './vfx/vfx-specs'
import { box, DESIGN_H, DESIGN_W, Engine } from './engine'
import { COLORS } from './chrome'

export const EXTRA_PACK = 'extra-ui'

let ready = false
let failed = false
let message = ''
let pending: Promise<boolean> | null = null
let dirty: (() => void) | null = null

export function isExtraReady() {
  return ready
}

export function extraPackMessage() {
  return message
}

export function setExtraDirty(fn: () => void) {
  dirty = fn
}

export function needsExtraPack(pageName: string) {
  return pageName === 'beasts' || pageName === 'beast' || pageName === 'dispatch' || pageName === 'master' || pageName === 'askling'
}

export function ensureExtraPack(): Promise<boolean> {
  if (ready) return Promise.resolve(true)
  if (pending) return pending
  pending = new Promise((resolve) => {
    const finish = (ok: boolean, err?: string) => {
      if (!ok) {
        failed = true
        message = err || '资源未能载入，请检查网络后重试。'
        pending = null
        dirty?.()
        resolve(false)
        return
      }
      void loadExtraImages()
        .then(() => {
          registerExtraAudio({
            sfx_askling_incense: 'extra-ui/audio/sfx_askling_incense.mp3',
            sfx_reveal_bao: 'extra-ui/audio/sfx_reveal_bao.mp3',
            sfx_reveal_ling: 'extra-ui/audio/sfx_reveal_ling.mp3',
            sfx_reveal_zhen: 'extra-ui/audio/sfx_reveal_zhen.mp3',
          })
          try {
            const hook = (globalThis as { __qingxiaoReadText?: (path: string) => string }).__qingxiaoReadText
            if (typeof hook === 'function') setAudioCredits(hook('extra-ui/audio-credits.txt'))
          } catch { /* 鸣谢文本稍后在面板里再读 */ }
          ready = true
          failed = false
          message = ''
          pending = null
          dirty?.()
          resolve(true)
          void ensureRevealPack()
        })
        .catch(() => finish(false, '资源未能载入，请检查网络后重试。'))
    }

    if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
      // 本地烟测或未提供分包接口时，按已在磁盘的 extra-ui 目录直接读图。
      finish(true)
      return
    }
    wx.loadSubpackage({
      name: EXTRA_PACK,
      success: () => finish(true),
      fail: () => finish(false, '资源未能载入，请检查网络后重试。'),
    })
  })
  return pending
}

export function retryExtraPack() {
  ready = false
  failed = false
  message = ''
  pending = null
  return ensureExtraPack()
}

export function drawExtraGate(engine: Engine, retry: () => void) {
  engine.clearScroll()
  engine.fill(box(0, 0, DESIGN_W, DESIGN_H), '#1a140e')
  engine.text('青霄问剑', 360, 480, { size: 40, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  if (failed) {
    engine.wrapText(message || '资源未能载入，请检查网络后重试。', 80, 560, 560, 36, { size: 24, color: COLORS.GOLD })
    const btn = box(180, 760, 360, 80)
    engine.roundFill(btn, '#5a3a16', 10)
    engine.text('重试', 360, 810, { size: 28, align: 'center', color: COLORS.GOLD })
    engine.hit('extra-retry', btn, retry)
  } else {
    engine.text('正在载入界面资源…', 360, 580, { size: 24, align: 'center', color: COLORS.GOLD })
  }
}

export const BATTLE_PACK = 'extra-battle'

let battleReady = false
let battlePending: Promise<boolean> | null = null

export function isBattlePackReady() {
  return battleReady
}

export function ensureBattlePack(): Promise<boolean> {
  if (battleReady) return Promise.resolve(true)
  if (battlePending) return battlePending
  battlePending = new Promise((resolve) => {
    const finish = (ok: boolean) => {
      if (!ok) {
        battlePending = null
        resolve(false)
        return
      }
      void loadBattleImages()
        .then(() => {
          battleReady = true
          battlePending = null
          dirty?.()
          resolve(true)
        })
        .catch(() => {
          battlePending = null
          resolve(false)
        })
    }
    if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
      finish(true)
      return
    }
    wx.loadSubpackage({
      name: BATTLE_PACK,
      success: () => finish(true),
      fail: () => finish(false),
    })
  })
  return battlePending
}

export const VFX_PACK = 'extra-vfx'

let vfxReady = false
let vfxFailed = false
let vfxMessage = ''
let vfxPending: Promise<boolean> | null = null

export function isVfxPackReady() {
  return vfxReady
}

export function isVfxPackFailed() {
  return vfxFailed
}

export function vfxPackMessage() {
  return vfxMessage
}

export function retryVfxPack() {
  vfxReady = false
  vfxFailed = false
  vfxMessage = ''
  vfxPending = null
  return ensureVfxPack()
}

export function drawVfxGate(engine: Engine, retry: () => void) {
  engine.clearScroll()
  engine.fill(box(0, 0, DESIGN_W, DESIGN_H), '#1a140e')
  engine.text('青霄问剑', 360, 480, { size: 40, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  if (vfxFailed) {
    engine.wrapText(vfxMessage || '战斗特效未能载入，请检查网络后重试。', 80, 560, 560, 36, { size: 24, color: COLORS.GOLD })
    const btn = box(180, 760, 360, 80)
    engine.roundFill(btn, '#5a3a16', 10)
    engine.text('重试', 360, 810, { size: 28, align: 'center', color: COLORS.GOLD })
    engine.hit('vfx-retry', btn, retry)
  } else {
    engine.text('正在载入战斗特效…', 360, 580, { size: 24, align: 'center', color: COLORS.GOLD })
  }
}

export function ensureVfxPack(): Promise<boolean> {
  if (vfxReady) return Promise.resolve(true)
  if (vfxPending) return vfxPending
  vfxPending = new Promise((resolve) => {
    const fail = (err?: string) => {
      vfxFailed = true
      vfxMessage = err || '战斗特效未能载入，请检查网络后重试。'
      vfxPending = null
      dirty?.()
      resolve(false)
    }
    const finish = (ok: boolean) => {
      if (!ok) {
        fail()
        return
      }
      const ready = (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function')
        ? Promise.resolve()
        : loadVfxSpecPackFromGame().then((pack) => { setVfxSpecPack(pack) })
      void ready
        .then(() => loadVfxImages())
        .then(() => {
          const entries: Record<string, string> = {}
          for (const [key, value] of Object.entries(vfxAudioRaw as Record<string, { src: string }>)) {
            if (value?.src) entries[key] = value.src
          }
          registerExtraAudio(entries)
          vfxReady = true
          vfxFailed = false
          vfxMessage = ''
          vfxPending = null
          dirty?.()
          resolve(true)
        })
        .catch(() => fail('战斗特效未能载入，请检查网络后重试。'))
    }
    if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
      finish(true)
      return
    }
    wx.loadSubpackage({
      name: VFX_PACK,
      success: () => finish(true),
      fail: () => finish(false),
    })
  })
  return vfxPending
}

export const REVEAL_PACK = 'extra-reveal'

let revealReady = false
let revealPending: Promise<boolean> | null = null

export function isRevealPackReady() {
  return revealReady
}

async function readGameText(rel: string): Promise<string> {
  const fs = typeof wx !== 'undefined' ? wx.getFileSystemManager : undefined
  if (typeof fs === 'function') {
    return new Promise((resolve, reject) => {
      fs().readFile({
        filePath: rel,
        encoding: 'utf8',
        success: (res) => resolve(String(res.data)),
        fail: (err) => reject(err),
      })
    })
  }
  const hook = (globalThis as { __qingxiaoReadText?: (path: string) => string }).__qingxiaoReadText
  if (typeof hook === 'function') return hook(rel)
  throw new Error('no-wx-read')
}

async function loadRevealSpec() {
  const [manifestText, timelineText] = await Promise.all([
    readGameText('extra-reveal/manifest.json'),
    readGameText('extra-reveal/timeline.json'),
  ])
  setRevealManifest(JSON.parse(manifestText))
  setRevealTimeline(JSON.parse(timelineText))
}

export function ensureRevealPack(): Promise<boolean> {
  if (revealReady) return Promise.resolve(true)
  if (revealPending) return revealPending
  revealPending = new Promise((resolve) => {
    const finish = (ok: boolean) => {
      if (!ok) {
        revealPending = null
        resolve(false)
        return
      }
      void loadRevealSpec()
        .then(() => loadRevealImages())
        .then(() => {
          revealReady = true
          revealPending = null
          dirty?.()
          resolve(true)
        })
        .catch(() => {
          revealPending = null
          resolve(false)
        })
    }
    if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
      finish(true)
      return
    }
    wx.loadSubpackage({
      name: REVEAL_PACK,
      success: () => finish(true),
      fail: () => finish(false),
    })
  })
  return revealPending
}
