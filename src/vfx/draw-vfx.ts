import type { Engine } from '../engine'
import { imageOf } from '../assets'
import type { BattleState, Combatant } from '../vendor/types'
import { CARD_SLOTS } from '../vendor/ui/battle-page-layout'
import type { ActionClock } from './presentation-timing'
import { normalizedTick, reachedAt } from './presentation-timing'
import { swordQiParts, VFX_FOUR_BASE, VFX_FOUR_TICKS, VFX_FOUR_CLEAR, petBiteTimeline } from './vfx-four-2s'
import { PET_BITE_HIT_DISPLAY, PET_BITE_SWING_DISPLAY } from './pet-bite-fit'
import { approvedParts } from './approved-skill-vfx'
import { batch5Parts, BATCH5_BASE } from './batch5-skill-vfx'
import { jinniParts, JINNI_BASE } from './jinni-skill-vfx'
import { supportParts, SUPPORT_BASE } from './support-skill-vfx'
import { ACTOR_GLOW_ENVELOPE } from './battle-action-cue'
import { hitGlowKind } from './hit-glow'
import { vfxKey } from './vfx-href'

const DESIGN_CARD_W = 150

export { vfxKey }

function slotOf(battle: BattleState, uid: string) {
  const unit = battle.units.find((item) => item.uid === uid && item.onField)
  return unit ? CARD_SLOTS.find((slot) => slot.side === unit.side && slot.position === unit.position) : undefined
}

function wellCenter(uid: string, battle: BattleState) {
  const slot = slotOf(battle, uid)
  if (!slot) return null
  return {
    x: slot.portrait.x + slot.portrait.w / 2,
    y: slot.portrait.y + slot.portrait.h / 2,
    w: slot.w,
    h: slot.h,
    id: slot.id,
  }
}

function drawSprite(engine: Engine, href: string, x: number, y: number, size: number, opacity: number, flipY = false) {
  const key = vfxKey(href)
  if (!key || size <= 0 || opacity <= 0) return
  const img = imageOf(key)
  if (!img) return
  const ctx = engine.ctx
  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity))
  ctx.translate(x, y)
  if (flipY) ctx.scale(1, -1)
  ctx.drawImage(img as unknown as CanvasImageSource, -size / 2, -size / 2, size, size)
  ctx.restore()
}

function drawPageGlow(engine: Engine, key: string, opacity: number) {
  if (opacity <= 0) return
  const img = imageOf(key)
  if (!img) return
  const ctx = engine.ctx
  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity))
  ctx.drawImage(img as unknown as CanvasImageSource, 0, 0, 720, 1280)
  ctx.restore()
}

function drawWellGlow(engine: Engine, key: string, slot: (typeof CARD_SLOTS)[number], opacity: number) {
  if (opacity <= 0) return
  const img = imageOf(key)
  if (!img) return
  const ctx = engine.ctx
  ctx.save()
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity))
  ctx.drawImage(img as unknown as CanvasImageSource, slot.portrait.x, slot.portrait.y, slot.portrait.w, slot.portrait.h)
  ctx.restore()
}

export function drawBattleVfx(engine: Engine, battle: BattleState, clock: ActionClock | undefined) {
  if (!clock || clock.progress >= 1) return
  const tick = normalizedTick(clock.progress, VFX_FOUR_TICKS)

  for (const slot of CARD_SLOTS) {
    const unit = battle.units.find((item) => item.side === slot.side && item.onField && item.position === slot.position)
    if (!unit) continue
    if (clock.action && clock.action.casterUid === unit.uid && unit.onField && !reachedAt(clock.progress, VFX_FOUR_CLEAR)) {
      const opacity = ACTOR_GLOW_ENVELOPE[tick] ?? 0
      if (opacity) drawWellGlow(engine, `vfx:actor-cue-2s-r1/glow-${slot.id}.png`, slot, opacity)
    }
    const hit = hitGlowKind(clock, unit)
    if (hit) drawPageGlow(engine, `vfx:hit-glow-red-purple-r1b/hit-glow-${hit}/glow-${slot.id}.png`, 1)
  }

  for (const event of battle.basicSlashEvents) {
    if (tick >= VFX_FOUR_TICKS) break
    const attacker = wellCenter(event.attackerUid, battle)
    const target = wellCenter(event.targetUid, battle)
    if (!attacker || !target) continue
    const scaleA = attacker.w / DESIGN_CARD_W
    const scaleT = target.w / DESIGN_CARD_W
    for (const part of swordQiParts(tick)) {
      const box = part.role === 'swing' ? attacker : target
      const scale = part.role === 'swing' ? scaleA : scaleT
      drawSprite(engine, VFX_FOUR_BASE + 'sword-qi/' + part.asset, box.x, box.y, part.size * scale, part.opacity)
    }
  }

  for (const event of battle.petBiteEvents) {
    if (tick >= VFX_FOUR_TICKS) break
    const step = petBiteTimeline()[tick]
    if (!step) continue
    const attacker = wellCenter(event.attackerUid, battle)
    const target = wellCenter(event.targetUid, battle)
    if (!attacker || !target) continue
    const flipY = attacker.y < target.y
    const scaleA = attacker.w / DESIGN_CARD_W
    const scaleT = target.w / DESIGN_CARD_W
    if (step.swing) drawSprite(engine, step.swing, attacker.x, attacker.y, PET_BITE_SWING_DISPLAY * scaleA, 1, flipY)
    if (step.hit) drawSprite(engine, step.hit, target.x, target.y, PET_BITE_HIT_DISPLAY * scaleT, 1, flipY)
  }

  for (const event of clock.support ?? []) {
    for (const part of supportParts(event, tick, battle)) {
      drawSprite(engine, SUPPORT_BASE + part.asset + '-512.png', part.x, part.y, part.size, part.opacity)
    }
  }

  const jinni = clock.action?.jinni
  if (jinni?.length) {
    for (const part of jinniParts(jinni, tick, battle)) {
      drawSprite(engine, JINNI_BASE + part.asset, part.x, part.y, part.size, part.opacity)
    }
  }

  const batch5 = clock.action?.batch5
  if (batch5?.length) {
    for (const part of batch5Parts(batch5, tick, battle)) {
      drawSprite(engine, BATCH5_BASE + part.asset + '-512.png', part.x, part.y, part.size, part.opacity)
    }
  }

  const approved = clock.action?.approved
  if (approved?.length) {
    const { parts } = approvedParts(approved, clock.progress, battle)
    for (const part of parts) {
      drawSprite(engine, part.href, part.x, part.y, part.size, part.opacity)
    }
  }
}

export function actorOf(clock: ActionClock | undefined, units: Combatant[]) {
  const uid = clock?.action?.casterUid
  return uid ? units.find((unit) => unit.uid === uid) : undefined
}
