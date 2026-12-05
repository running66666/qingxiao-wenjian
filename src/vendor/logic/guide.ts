import { STAGES } from '../data.ts'
import { GUIDE_STEPS } from '../types.ts'
import type { GuideStep, Page, SaveData } from '../types.ts'

export { GUIDE_STEPS }
export type { GuideStep }

export const FIRST_STAGE_ID = STAGES[0]?.id ?? 'shanmen'
export const LING_ID = 'ling-qingqiu'
export const QINGZHANG_ID = 'qingzhang-quan'

export const LOCK_FORMATION = '请先看过弟子'
export const LOCK_ARENA = '请先确认布阵'
export const LOCK_LATE = '通过第一场试剑后开放'
export const GATE_OPEN_TEXT = '山门已开。派遣、掌门传功与功法修习现已开放。'

export function isGuideStep(value: unknown): value is GuideStep {
  return typeof value === 'string' && (GUIDE_STEPS as readonly string[]).includes(value)
}

export function normalizeGuide(raw: { guideSeen?: boolean; guideStep?: unknown }): {
  guideSeen: boolean
  guideStep: GuideStep
} {
  if (raw.guideSeen === true) return { guideSeen: true, guideStep: 'done' }
  if (isGuideStep(raw.guideStep)) {
    return { guideSeen: raw.guideStep === 'done', guideStep: raw.guideStep }
  }
  return { guideSeen: false, guideStep: 'welcome' }
}

export function guideFinished(save: Pick<SaveData, 'guideStep'>): boolean {
  return save.guideStep === 'done'
}

export function formationUnlocked(save: Pick<SaveData, 'guideStep'>): boolean {
  return save.guideStep === 'formation' || save.guideStep === 'trial' || save.guideStep === 'beast' || save.guideStep === 'askling' || save.guideStep === 'done'
}

export function arenaUnlocked(save: Pick<SaveData, 'guideStep'>): boolean {
  return save.guideStep === 'trial' || save.guideStep === 'beast' || save.guideStep === 'askling' || save.guideStep === 'done'
}

export function lateSystemsUnlocked(save: Pick<SaveData, 'guideStep'>): boolean {
  return save.guideStep === 'done'
}

export function formationLock(save: Pick<SaveData, 'guideStep'>): string | null {
  return formationUnlocked(save) ? null : LOCK_FORMATION
}

export function arenaLock(save: Pick<SaveData, 'guideStep'>): string | null {
  return arenaUnlocked(save) ? null : LOCK_ARENA
}

export function lateLock(save: Pick<SaveData, 'guideStep'>): string | null {
  return lateSystemsUnlocked(save) ? null : LOCK_LATE
}

export function beginGuide(save: SaveData): SaveData {
  if (save.guideStep !== 'welcome') return save
  return { ...save, guideStep: 'claim' }
}

export function noteDiscipleOpened(save: SaveData, id: string): SaveData {
  if (save.guideStep !== 'disciple' || id !== LING_ID) return save
  return { ...save, guideStep: 'formation' }
}

export function confirmFormation(save: SaveData): SaveData {
  if (save.guideStep !== 'formation') return save
  return { ...save, guideStep: 'trial' }
}


export function noteBeastOpened(save: SaveData, id: string): SaveData {
  if (save.guideStep !== 'beast' || id !== QINGZHANG_ID) return save
  return { ...save, guideStep: 'askling' }
}

export function finishGuide(save: SaveData): SaveData {
  if (save.guideStep === 'done') return save
  return { ...save, guideStep: 'done', guideSeen: true }
}

export interface CoachTarget {
  key: string
  text: string
  tab?: boolean
}

export function coachTarget(
  save: SaveData,
  page: Page,
  idleEmpty: boolean,
): CoachTarget | null {
  if (save.guideStep === 'welcome' || save.guideStep === 'done') return null
  if (page.name === 'battle') return null

  if (save.guideStep === 'claim') {
    if (page.name !== 'home') return { key: 'tab-home', text: '回到宗门，先领取立宗薄礼与挂机修为。', tab: true }
    if (!save.giftClaimed) return { key: 'gift-claim', text: '先把立宗薄礼收入库房。' }
    if (!idleEmpty) return { key: 'idle-claim', text: '再领取山中挂机所得。' }
    return null
  }

  if (save.guideStep === 'disciple') {
    if (page.name === 'disciple' && page.id === LING_ID) return null
    if (page.name === 'disciples') return { key: 'disciple-ling-qingqiu', text: '打开凌清秋的详情，看看这位开场弟子。' }
    if (page.name === 'home') return { key: 'home-disciples', text: '去弟子名册看看凌清秋。' }
    return { key: 'tab-disciples', text: '去弟子名册看看凌清秋。', tab: true }
  }

  if (save.guideStep === 'formation') {
    if (page.name === 'disciple' && page.id === LING_ID) return null
    if (page.name === 'home') return { key: 'home-formation', text: '布阵已开放，去确认这套开场阵容。' }
    if (page.name !== 'formation') return { key: 'tab-formation', text: '布阵已开放，去确认这套开场阵容。', tab: true }
    return { key: 'confirm-formation', text: '确认这套开场阵容，便可前往试剑。' }
  }

  if (save.guideStep === 'trial') {
    if (page.name === 'home') return { key: 'home-arena', text: '试剑已开放，去打第一场试剑。' }
    if (page.name !== 'arena') return { key: 'tab-arena', text: '试剑已开放，去打第一场试剑。', tab: true }
    return { key: 'stage-shanmen', text: '出战山门试剑，把开场阵容试一遍。' }
  }

  if (save.guideStep === 'beast') {
    if (page.name === 'beast' && page.id === QINGZHANG_ID) return null
    if (page.name === 'beasts') return { key: 'beast-qingzhang-quan', text: '打开青嶂犬的详情，看看这只开场灵宠。' }
    if (page.name === 'home') return { key: 'home-beasts', text: '灵宠已收入名册，去看看青嶂犬。' }
    return { key: 'tab-beasts', text: '灵宠已收入名册，去看看青嶂犬。', tab: true }
  }

  if (save.guideStep === 'askling') {
    // A2 结束条件是打开详情；详情页没有引导层，不得在此步改成找底栏页签而整屏压暗。
    if (page.name === 'beast') return null
    if (page.name === 'askling') return { key: 'askling-daily', text: '先领取今日问灵香。' }
    if (page.name === 'beasts') return { key: 'beast-askling', text: '山门问灵已开放，去看看问灵台。' }
    if (page.name === 'home') return { key: 'home-beasts', text: '山门问灵已开放，去看看问灵台。' }
    return { key: 'tab-beasts', text: '山门问灵已开放，去看看问灵台。', tab: true }
  }

  return null
}
