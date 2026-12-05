/** 问灵揭晓 r2：特效交接稿，尚未美术实机签字。帧来自 wenling-reveal-r2-20261126/layers。 */
import { imageOf } from './assets'
import { playSfx } from './audio'
import type { Engine } from './engine'
import { OFFICIAL_BEASTS } from './vendor/data'
import type { AskResult } from './vendor/logic/askling'

export type RevealQualityKey = 'ling' | 'bao' | 'zhen'

type Timeline = {
  runtime_card_single: { rect: [number, number, number, number] }
  runtime_cards_ten: { slots: { id: string; rect: [number, number, number, number] }[] }
  qualities: Record<RevealQualityKey, {
    duration: number
    fps: number
    frames: { index: number; time: number; under: string; over: string }[]
    events: { time: number; event: string }[]
    tracks: {
      official_card: {
        scale_x_keyframes: { time: number; value: number }[]
        scale_y: number
        alpha_keyframes: { time: number; value: number }[]
      }
    }
  }>
  ten_draw: { frames: { index: number; time: number; under: string; over: string }[] }
}

const QUALITY_KEY = { 灵: 'ling', 宝: 'bao', 珍: 'zhen' } as const
const RANK = { 凡: 0, 灵: 1, 宝: 2, 珍: 3 } as const
const TEN_HOLD = 0.8

let timeline: Timeline | null = null

export function setRevealTimeline(next: Timeline | null) {
  timeline = next
}

export function isRevealTimelineReady() {
  return Boolean(timeline)
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value))
}

function frameKey(path: string): string | null {
  const m = /sequences\/([^/]+)\/(under|over)\/(\d+)/.exec(path)
  if (!m) return null
  return `reveal-${m[1]}-${m[2]}-${m[3]}`
}

function officialCardOf(result: AskResult, slot: number) {
  const beast = OFFICIAL_BEASTS.find((item) => item.id === result.id)
  if (!beast || beast.quality !== result.quality || beast.name !== result.name || result.quality === '凡') return null
  if (!imageOf(`card-${result.id}`) && !imageOf(`thumb-${result.id}`)) return null
  if (result.quality !== '灵' && result.quality !== '宝' && result.quality !== '珍') return null
  return { id: result.id, name: result.name, quality: result.quality, slot }
}

function officialCards(results: AskResult[]) {
  return results.map((row, slot) => officialCardOf(row, slot)).filter((row): row is NonNullable<typeof row> => row !== null)
}

function flipState(track: Timeline['qualities'][RevealQualityKey]['tracks']['official_card'], time: number) {
  const flip = track.scale_x_keyframes[1]!
  const open = track.scale_x_keyframes[2]!
  const u = clamp((time - flip.time) / Math.max(0.001, open.time - flip.time))
  const scaleX = time < flip.time ? 0 : flip.value + (open.value - flip.value) * u * u * (3 - 2 * u)
  const alphaStart = track.alpha_keyframes[1]!.time
  const alphaEnd = track.alpha_keyframes[2]!.time
  return { scaleX, scaleY: track.scale_y, opacity: clamp((time - alphaStart) / Math.max(0.001, alphaEnd - alphaStart)) }
}

type Session = {
  results: AskResult[]
  note: string
  quality: RevealQualityKey
  mode: 'single' | 'ten'
  startedAt: number
  skipped: boolean
  done: boolean
  consumed: Set<string>
  previous: number
}

let session: Session | null = null
let onClose: ((note: string) => void) | null = null

export function isRevealPlaying() {
  return Boolean(session)
}

export function beginAltarReveal(results: AskResult[], note: string, close: (note: string) => void): boolean {
  if (!timeline) return false
  if (results.length !== 1 && results.length !== 10) return false
  const playable = officialCards(results)
  if (!playable.length) return false
  const top = playable.reduce((best, row) => (RANK[row.quality] > RANK[best.quality] ? row : best))
  const quality = QUALITY_KEY[top.quality]
  const mode = results.length === 10 ? 'ten' as const : 'single' as const
  const frames = mode === 'ten' && quality === 'zhen' ? timeline.ten_draw.frames : timeline.qualities[quality].frames
  const first = frameKey(frames[0]!.under)
  if (!first || !imageOf(first)) return false
  session = {
    results,
    note,
    quality,
    mode,
    startedAt: Date.now(),
    skipped: false,
    done: false,
    consumed: new Set(),
    previous: 0,
  }
  onClose = close
  return true
}

export function dismissAltarReveal() {
  if (!session) return
  const note = session.note
  session = null
  const fn = onClose
  onClose = null
  fn?.(note)
}

function sample(now = Date.now()) {
  if (!session || !timeline) return null
  const sequence = timeline.qualities[session.quality]
  const duration = session.mode === 'ten' ? sequence.duration + TEN_HOLD : sequence.duration
  let time = session.skipped ? duration : Math.max(0, (now - session.startedAt) / 1000)
  if (time >= duration) {
    time = duration
    session.done = true
  }
  const frames = session.mode === 'ten' && session.quality === 'zhen' ? timeline.ten_draw.frames : sequence.frames
  const index = Math.min(Math.floor(time * sequence.fps), frames.length - 1)
  const frame = frames[index]!
  const flip = flipState(sequence.tracks.official_card, time)
  const playable = officialCards(session.results)
  const single = timeline.runtime_card_single.rect
  const slots = timeline.runtime_cards_ten.slots
  const cards = playable.map((row) => ({
    ...row,
    rect: (session!.mode === 'ten' ? slots[row.slot]!.rect : single),
    ...flip,
  }))
  return {
    under: frameKey(frame.under),
    over: frameKey(frame.over),
    cards,
    time,
    duration,
    complete: session.done,
    quality: session.quality,
  }
}

function advanceAudio(time: number) {
  if (!session || !timeline) return
  const events = timeline.qualities[session.quality].events
  const incenseAt = events.find((item) => item.event === 'ignite_incense')?.time ?? 0.06
  const readableAt = events.find((item) => item.event === 'quality_readable')?.time ?? 1.53
  const anchors = [
    { at: incenseAt, sfx: 'sfx_askling_incense' },
    { at: readableAt - (session.quality === 'zhen' ? 0.55 : 0), sfx: `sfx_reveal_${session.quality}` },
  ]
  const stale = time - session.previous > 0.25
  for (const cue of anchors) {
    if (session.consumed.has(cue.sfx) || time < cue.at) continue
    session.consumed.add(cue.sfx)
    if (cue.at <= session.previous || stale || session.skipped || time - cue.at > 0.12) continue
    playSfx(cue.sfx)
  }
  session.previous = Math.max(session.previous, time)
}

function drawCard(engine: Engine, key: string, rect: [number, number, number, number], scaleX: number, opacity: number) {
  if (scaleX <= 0.01 || opacity <= 0) return
  const img = imageOf(key) ?? imageOf(key.replace(/^card-/, 'thumb-'))
  if (!img) return
  const [x, y, w, h] = rect
  const ctx = engine.ctx
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.translate(x + w / 2, y + h / 2)
  ctx.scale(scaleX, 1)
  ctx.drawImage(img as unknown as CanvasImageSource, -w / 2, -h / 2, w, h)
  ctx.restore()
}

export function drawAltarReveal(engine: Engine) {
  const sampleNow = sample()
  if (!sampleNow || !session) return false
  advanceAudio(sampleNow.time)
  if (sampleNow.under) engine.drawAsset(sampleNow.under, { x: 0, y: 0, w: 720, h: 1280 })
  for (const card of sampleNow.cards) {
    drawCard(engine, `card-${card.id}`, card.rect, card.scaleX, card.opacity)
  }
  if (sampleNow.over) engine.drawAsset(sampleNow.over, { x: 0, y: 0, w: 720, h: 1280 })
  if (sampleNow.complete) {
    engine.text('点按查看结果', 360, 1188, { size: 24, align: 'center', color: '#F6EBC8', stroke: '#1A120A', strokeWidth: 0.8 })
  }
  engine.hit('reveal-dismiss', { x: 0, y: 0, w: 720, h: 1280 }, () => {
    if (!session) return
    if (!session.done) {
      session.skipped = true
      session.done = true
      return
    }
    dismissAltarReveal()
  })
  return true
}
