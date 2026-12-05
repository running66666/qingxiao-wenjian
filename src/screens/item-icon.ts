import { asset, imageOf } from '../assets'
import type { Engine, Rect } from '../engine'

/** 把已压缩的竖版物品图 contain 进井位，不使用未压缩横版大图。 */
export function drawItemIcon(engine: Engine, defId: string, dest: Rect) {
  const key = `item-${defId}`
  const img = imageOf(key)
  const meta = asset(key)
  if (!img || !meta) return false
  const iw = img.width || meta.nativeW
  const ih = img.height || meta.nativeH
  if (!iw || !ih) return false
  const scale = Math.min(dest.w / iw, dest.h / ih)
  const w = iw * scale
  const h = ih * scale
  const x = dest.x + (dest.w - w) / 2
  const y = dest.y + (dest.h - h) / 2
  engine.ctx.drawImage(img as unknown as CanvasImageSource, x, y, w, h)
  return true
}
