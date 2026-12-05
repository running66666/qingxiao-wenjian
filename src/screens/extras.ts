import { box } from '../engine'
import type { Engine } from '../engine'
import { COLORS } from '../chrome'

export function drawBoot(engine: Engine, fading: boolean) {
  engine.clearScroll()
  engine.fill(box(0, 0, 720, 1280), fading ? 'rgba(13,10,7,0.65)' : '#0d0a07')
  engine.drawAsset('boot-ornament', { x: 204, y: 430, w: 312, h: 119 })
  engine.text('青霄问剑', 360, 620, { size: 56, align: 'center', color: COLORS.GOLD, stroke: COLORS.GOLD_STROKE, bold: true })
  engine.text('青霄山脚·新立宗门', 360, 690, { size: 22, align: 'center', color: COLORS.GOLD })
  engine.text('正在展开画卷…', 360, 980, { size: 20, align: 'center', color: '#b9a57a' })
  engine.hit('boot-block', box(0, 0, 720, 1280), () => {})
}
