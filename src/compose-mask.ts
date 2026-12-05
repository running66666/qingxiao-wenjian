import { imageOf } from './assets'
import type { Engine } from './engine'

const cache = new Map<string, MiniCanvas>()

function workCanvas(w: number, h: number) {
  const canvas = wx.createCanvas()
  canvas.width = Math.max(1, Math.round(w))
  canvas.height = Math.max(1, Math.round(h))
  return canvas
}

/** 把 RGB 图与同尺寸（或可对齐）的 alpha 蒙版合成后画到设计坐标。 */
export function drawMaskedRgb(
  engine: Engine,
  rgbKey: string,
  maskKey: string,
  dest: { x: number; y: number; w: number; h: number },
) {
  const rgb = imageOf(rgbKey)
  const mask = imageOf(maskKey)
  if (!rgb || !mask) return false
  const key = `${rgbKey}|${maskKey}|${dest.w}x${dest.h}`
  let work = cache.get(key)
  if (!work) {
    work = workCanvas(dest.w, dest.h)
    const ctx = work.getContext('2d')
    ctx.drawImage(rgb as unknown as CanvasImageSource, 0, 0, dest.w, dest.h)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(mask as unknown as CanvasImageSource, 0, 0, dest.w, dest.h)
    cache.set(key, work)
  }
  engine.ctx.drawImage(work as unknown as CanvasImageSource, dest.x, dest.y, dest.w, dest.h)
  return true
}

/** 把已合成的 RGB+alpha 壳只在垂直方向拉开：上下帽原样，中间纸面拉伸，不整体缩放。 */
export function drawMaskedRgbNineSlice(
  engine: Engine,
  rgbKey: string,
  maskKey: string,
  dest: { x: number; y: number; w: number; h: number },
  topCap: number,
  botCap: number,
  srcW: number,
  srcH: number,
) {
  const rgb = imageOf(rgbKey)
  const mask = imageOf(maskKey)
  if (!rgb || !mask) return false
  const key = `${rgbKey}|${maskKey}|native`
  let work = cache.get(key)
  if (!work) {
    work = workCanvas(srcW, srcH)
    const ctx = work.getContext('2d')
    ctx.drawImage(rgb as unknown as CanvasImageSource, 0, 0, srcW, srcH)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(mask as unknown as CanvasImageSource, 0, 0, srcW, srcH)
    cache.set(key, work)
  }
  const midSrc = Math.max(1, srcH - topCap - botCap)
  const midDst = Math.max(1, dest.h - topCap - botCap)
  const ctx = engine.ctx
  ctx.drawImage(work as unknown as CanvasImageSource, 0, 0, srcW, topCap, dest.x, dest.y, dest.w, topCap)
  ctx.drawImage(work as unknown as CanvasImageSource, 0, topCap, srcW, midSrc, dest.x, dest.y + topCap, dest.w, midDst)
  ctx.drawImage(work as unknown as CanvasImageSource, 0, srcH - botCap, srcW, botCap, dest.x, dest.y + dest.h - botCap, dest.w, botCap)
  return true
}
