import { box, Engine, shiftRect } from '../engine'
import { imageOf } from '../assets'
import { GIFT_BUTTON, GIFT_PANEL, giftMask } from '../coach'
import { lateLock } from '../vendor/logic/guide'
import { idlePending, IDLE_CAP_MS } from '../vendor/logic/save'
import { dispatchSummary } from '../vendor/logic/dispatch'
import type { GameStore } from '../store'
import { COLORS, drawDimToTabs, tabBarShift, tabBarTop } from '../chrome'
import type { SettingsPanel } from '../chrome'
import { ensureExtraPack } from '../subpack'
import { openDuelLobby } from './arena'

const RESOURCE_VALUES = { xs: [34, 144, 254, 366, 476, 586] as const, y: 345, w: 100, h: 22 }
const RESOURCE_KEYS = ['stones', 'cultivation', 'scrolls', 'pills', 'tokens', 'trialTokens'] as const
/** 与 Web 首页 `.home-open-value` 一致。格底木色约 #0e0802，原深褐字几乎叠没。 */
const RESOURCE_VALUE_INK = '#f8efd6'

/** home-duel-gate-entry-r1：中门「论剑」入口。覆盖匾与门洞，不与派遣/掌门热区重叠，下沿停在页签栏 y=1165 前。 */
const DUEL_GATE_HIT = box(292, 1044, 116, 120)

export function drawHome(engine: Engine, game: GameStore, setPanel: (p: SettingsPanel) => void) {
  engine.clearScroll()
  void ensureExtraPack()
  // 底栏因安全区上移时，整座山门场景（背景、资源、挂机、三扇门及覆盖层）跟同一位移；
  // 间距保持定稿「门下沿停在底栏顶之前」。底栏不移则位移为 0，画面与改前一致。
  // 仓库/设置仍按安全区独立内收，画在场景之上，不跟场景一起硬挪。
  const sceneD = tabBarShift(engine)
  const save = game.save
  const late = lateLock(save)
  const ctx = engine.ctx
  ctx.save()
  ctx.translate(sceneD.dx, sceneD.dy)
  engine.drawAsset('home-bg')
  // 试剑令 r1：盖底补丁 (576,314,104,28) + 铭文补丁 (592,313,72,28)，数量活字仍走下方基线。
  engine.drawAsset('home-cover-slot6-wood')
  engine.drawAsset('home-text-shijianling')
  const values = {
    stones: save.stones,
    cultivation: save.cultivation,
    scrolls: save.scrolls,
    pills: save.pills,
    tokens: save.tokens,
    trialTokens: save.trialTokens,
  }
  RESOURCE_KEYS.forEach((key, i) => {
    const x = RESOURCE_VALUES.xs[i]!
    engine.text(String(values[key]), x + RESOURCE_VALUES.w / 2, RESOURCE_VALUES.y + 18, {
      size: 18,
      align: 'center',
      color: RESOURCE_VALUE_INK,
    })
  })

  const idle = idlePending(save, game.now)
  const minutes = Math.floor(idle.elapsed / 60000)
  const capMinutes = IDLE_CAP_MS / 60000
  const canClaim = idle.cultivation > 0 || idle.stones > 0
  const fraction = canClaim ? Math.max(0, Math.min(1, minutes / capMinutes)) : 0
  engine.drawAsset('idle-board')
  engine.drawAsset('idle-title')
  if (fraction > 0) engine.drawAsset('idle-fill', { x: 89, y: 809, w: 541 * fraction, h: 29 })
  engine.text(`${minutes} / ${capMinutes} 分钟`, canClaim ? 589 : 590, 774, { size: 18, align: 'center', color: '#0e0802' })
  engine.text(`修为 +${idle.cultivation}`, 139, 917, { size: 20, align: 'center', color: '#0e0802' })
  engine.text(`灵石 +${idle.stones}`, 580, 917, { size: 20, align: 'center', color: '#0e0802' })
  engine.drawAsset(canClaim ? 'idle-lingqu' : 'idle-zanwu')
  engine.drawAsset(late ? 'home-paiqian-locked' : 'home-paiqian-open')
  engine.drawAsset(late ? 'home-zhangmen-locked' : 'home-zhangmen-open')
  if (dispatchSummary(save, game.now).claimable > 0) engine.drawAsset('home-dispatch-dot')
  if (imageOf('home-lintel-heal')) engine.drawAsset('home-lintel-heal')
  if (imageOf('home-duel-plaque-shell')) engine.drawAsset('home-duel-plaque-shell')
  if (imageOf('home-text-lunjian')) engine.drawAsset('home-text-lunjian')
  if (imageOf('home-duel-eave')) engine.drawAsset('home-duel-eave')
  ctx.restore()

  engine.hit('idle-claim', shiftRect(box(211, 868, 298, 71), sceneD), () => game.collect(), !canClaim, 'idle-claim')

  const HOME_WAREHOUSE = box(22, 52, 88, 118)
  const HOME_SETTINGS = box(610, 52, 88, 118)
  const homeTop = engine.hudGroupDelta([HOME_WAREHOUSE, HOME_SETTINGS])
  engine.shiftAsset('home-frame-cangku', homeTop)
  engine.shiftAsset('home-icon-cangku', homeTop)
  engine.shiftAsset('home-text-cangku', homeTop)
  engine.shiftAsset('home-frame-shezhi', homeTop)
  engine.shiftAsset('home-icon-shezhi', homeTop)
  engine.shiftAsset('home-text-shezhi', homeTop)

  engine.hit('warehouse', shiftRect(HOME_WAREHOUSE, homeTop), () => late ? game.notify(late, 'deny') : game.open({ name: 'warehouse' }))
  engine.hit('settings', shiftRect(HOME_SETTINGS, homeTop), () => { void ensureExtraPack(); setPanel('settings') })

  engine.hit('dispatch', shiftRect(box(84, 1028, 140, 134), sceneD), () => late ? game.notify(late, 'deny') : game.open({ name: 'dispatch' }))
  engine.hit('master', shiftRect(box(540, 1030, 144, 132), sceneD), () => late ? game.notify(late, 'deny') : game.open({ name: 'master' }))
  engine.hit('home-duel-gate', shiftRect(DUEL_GATE_HIT, sceneD), () => {
    if (late) { game.notify(late, 'deny'); return }
    openDuelLobby()
    game.tab('arena')
  })

  if (!save.giftClaimed && game.save.guideStep !== 'welcome') {
    drawDimToTabs(engine, 0.72)
    engine.drawAsset('gift-panel')
    engine.drawAsset('gift-title')
    engine.drawAsset('gift-rewards')
    engine.drawAsset('gift-button')
    engine.drawAsset('gift-button-label')
    engine.hit('gift-mask-block', giftMask(tabBarTop(engine)), () => {})
    engine.markGuide('gift-claim', GIFT_PANEL)
    engine.hit('gift-claim', GIFT_BUTTON, () => game.claimGift())
  }
}
