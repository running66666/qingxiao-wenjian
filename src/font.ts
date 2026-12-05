import { setEngineFontFamily } from './engine'
import { setCueMetrics } from './vfx/battle-action-cue'

const PACK = 'extra-font'
const PACK_FONT = 'extra-font/gkai00mp.ttf'
const METRICS_PATH = 'extra-font/spec/battle-cue-font-metrics.json'
const RETRY_BASE_MS = 300
const RETRY_MAX_MS = 4000

let started = false
let ready = false
/** 环境没有分包或 loadFont 时视为已结束（不会再成功），允许加载页继续。 */
let settled = false
let dirty: (() => void) | null = null
let retryTimer: ReturnType<typeof setTimeout> | null = null
let attempt = 0

type PackSlot = { st: number; e?: unknown; w: Array<(ok: number, err?: unknown) => void> }

export function isKaitiReady() {
  return ready
}

export function isKaitiSettled() {
  return ready || settled
}

export function setFontDirty(fn: () => void) {
  dirty = fn
}

function failMsg(err: unknown) {
  if (err && typeof err === 'object' && 'errMsg' in err) {
    const msg = (err as { errMsg?: unknown }).errMsg
    if (msg != null && String(msg)) return String(msg)
  }
  return err == null ? 'unknown' : String(err)
}

function logFail(step: string, err?: unknown, extra?: string) {
  console.warn('[qingxiao-kaiti]', step, extra || '', failMsg(err))
}

function packSlot(): PackSlot | undefined {
  const g = (typeof GameGlobal !== 'undefined' && GameGlobal) || (typeof globalThis !== 'undefined' ? globalThis : undefined)
  return g && (g as { __qxP?: Record<string, PackSlot> }).__qxP?.[PACK]
}

function waitFontPack(cb: (ok: boolean, err?: unknown) => void) {
  const slot = packSlot()
  if (slot && slot.st === 1) { cb(true); return }
  if (slot && slot.st === 0) {
    slot.w.push((ok, err) => cb(!!ok, err))
    return
  }
  if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') { cb(false); return }
  wx.loadSubpackage({
    name: PACK,
    success: () => cb(true),
    fail: (err) => cb(false, err),
  })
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

function loadCueMetrics() {
  void readGameText(METRICS_PATH)
    .then((text) => {
      const parsed = JSON.parse(text) as { unitsPerEm: number; missing: number[]; glyphs: Record<string, number[]>; fontSha256?: string }
      if (!parsed?.unitsPerEm || !parsed.glyphs) return
      setCueMetrics(parsed)
    })
    .catch(() => {})
}

function markSuccess(family: string) {
  ready = true
  started = false
  attempt = 0
  if (retryTimer) {
    clearTimeout(retryTimer)
    retryTimer = null
  }
  setEngineFontFamily(family)
  console.warn('[qingxiao-kaiti]', 'ready', family)
  dirty?.()
}

function scheduleRetry(step: string, err?: unknown, extra?: string) {
  ready = false
  started = false
  logFail(step, err, extra)
  if (retryTimer) return
  const delay = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * Math.pow(2, Math.min(4, attempt)))
  attempt += 1
  retryTimer = setTimeout(() => {
    retryTimer = null
    ensureKaiti()
  }, delay)
}

function userFontPath() {
  const base = typeof wx !== 'undefined' ? wx.env?.USER_DATA_PATH : undefined
  return base ? `${base.replace(/\/$/, '')}/gkai00mp.ttf` : null
}

function copyFontToUserData(): Promise<string> {
  return new Promise((resolve, reject) => {
    const dest = userFontPath()
    const make = typeof wx !== 'undefined' ? wx.getFileSystemManager : undefined
    if (!dest) return reject({ errMsg: 'USER_DATA_PATH missing' })
    if (typeof make !== 'function') return reject({ errMsg: 'getFileSystemManager missing' })
    const fs = make()
    const writeFromRead = () => {
      fs.readFile({
        filePath: PACK_FONT,
        success: (res) => {
          if (typeof fs.writeFile !== 'function') return reject({ errMsg: 'writeFile missing' })
          fs.writeFile({ filePath: dest, data: res.data, success: () => resolve(dest), fail: reject })
        },
        fail: reject,
      })
    }
    const copyOnce = (onFail: (err?: unknown) => void) => {
      if (typeof fs.copyFile !== 'function') return writeFromRead()
      fs.copyFile({ srcPath: PACK_FONT, destPath: dest, success: () => resolve(dest), fail: onFail })
    }
    copyOnce(() => {
      if (typeof fs.unlink !== 'function') return writeFromRead()
      fs.unlink({ filePath: dest, success: () => copyOnce(() => writeFromRead()), fail: () => writeFromRead() })
    })
  })
}

function registerFont(path: string) {
  if (typeof wx === 'undefined' || typeof wx.loadFont !== 'function') return null
  try {
    const family = wx.loadFont(path)
    const name = family ? String(family).trim() : ''
    return name || null
  } catch (err) {
    logFail('loadFont', err, path)
    return null
  }
}

function markUnavailable() {
  settled = true
  started = false
  dirty?.()
}

function applyFont() {
  loadCueMetrics()
  if (typeof wx === 'undefined' || typeof wx.loadFont !== 'function') {
    markUnavailable()
    return
  }
  const family = registerFont(PACK_FONT)
  if (family) { markSuccess(family); return }
  void copyFontToUserData()
    .then((dest) => {
      const again = registerFont(dest)
      if (again) markSuccess(again)
      else scheduleRetry('loadFont', { errMsg: 'null' }, dest)
    })
    .catch((err) => scheduleRetry('copyFile', err, userFontPath() || ''))
}

export function ensureKaiti() {
  if (ready || started) return
  started = true
  if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
    loadCueMetrics()
    markUnavailable()
    return
  }
  waitFontPack((ok, err) => {
    if (ok) applyFont()
    else scheduleRetry('loadSubpackage', err)
  })
}

