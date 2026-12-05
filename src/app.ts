import { loadAllImages } from './assets'
import { initAudio, playMusic, unlockAudio } from './audio'
import { Engine } from './engine'
import { GameStore } from './store'
import {
  drawCoach,
  drawGate,
  drawSettings,
  drawTabBar,
  drawToast,
  drawWelcome,
  type SettingsPanel,
} from './chrome'
import { drawHome } from './screens/home'
import { drawFormation } from './screens/formation'
import { drawArena, isDuelLobbyOpen } from './screens/arena'
import {
  clearBattleSession,
  drawBattle,
  hasBattleSession,
  startBattleSession,
  tickBattle,
} from './screens/battle'
import { drawDiscipleDetail, drawDisciples } from './screens/roster'
import { drawBeastDetail, drawBeasts } from './screens/beasts'
import { drawBoot } from './screens/extras'
import { drawDispatch } from './screens/dispatch'
import { drawMaster } from './screens/master'
import { drawAskling } from './screens/askling'
import { drawExtraGate, drawVfxGate, ensureBattlePack, ensureExtraPack, ensureVfxPack, isExtraReady, isVfxPackReady, needsExtraPack, retryExtraPack, retryVfxPack, setExtraDirty } from './subpack'
import { drawWarehouse } from './screens/warehouse'
import { ensureKaiti, isKaitiSettled, setFontDirty } from './font'

function raf(cb: (t: number) => void) {
  const fn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (typeof GameGlobal !== 'undefined' && GameGlobal.requestAnimationFrame)
  if (typeof fn === 'function') return fn(cb)
  return setTimeout(() => cb(Date.now()), 16) as unknown as number
}

/** 首次下载 extra-font 约 4.87MB。已就绪不加假等待；失败或满此时限后结束加载页，允许回退系统衬线。 */
const FONT_BOOT_TIMEOUT_MS = 45_000

export function startGame() {
  initAudio()
  void ensureBattlePack()
  void ensureVfxPack()
  const engine = new Engine()
  setFontDirty(() => { engine.dirty = true })
  ensureKaiti()
  const game = new GameStore()
  let boot: 'show' | 'fade' | 'off' = 'show'
  let bootFadeAt = 0
  const bootStart = Date.now()
  let imagesReady = false
  let settings: SettingsPanel = null
  let lastPage = game.page.name
  let lastMusic: 'home' | 'battle' | null = null

  loadAllImages()
    .then(() => {
      imagesReady = true
      engine.dirty = true
    })
    .catch(() => {
      imagesReady = true
    })

  game.onChange = () => {
    engine.dirty = true
  }
  setExtraDirty(() => { engine.dirty = true })

  const originalStart = engine['touchStart']?.bind(engine)
  void originalStart
  const unlockOnce = () => unlockAudio()
  wx.onTouchStart(() => unlockOnce())

  setInterval(() => game.tick(), 20000)

  function syncBattle() {
    const page = game.page
    if (page.name === 'battle') {
      if (hasBattleSession()) return
      if (isVfxPackReady()) startBattleSession(game, page.mode, page.id, page.seed, page.nonce)
      else void ensureVfxPack()
    } else if (hasBattleSession()) {
      clearBattleSession()
    }
  }

  function syncMusic() {
    const want: 'home' | 'battle' = game.page.name === 'battle' ? 'battle' : 'home'
    if (want === lastMusic || boot !== 'off') return
    lastMusic = want
    playMusic(want === 'battle' ? 'bgm_battle' : 'bgm_home')
  }

  function draw() {
    syncBattle()
    if (game.page.name === 'battle') tickBattle(game)
    if (boot === 'off') game.maybeFinishAsklingGuide()
    if (game.page.name !== lastPage) {
      lastPage = game.page.name
      engine.clearScroll()
    }
    engine.begin()
    const page = game.page
    if (needsExtraPack(page.name)) void ensureExtraPack()
    if (needsExtraPack(page.name) && !isExtraReady()) {
      drawExtraGate(engine, () => { void retryExtraPack() })
    } else if (page.name === 'home') drawHome(engine, game, (p) => { settings = p; engine.dirty = true })
    else if (page.name === 'formation') drawFormation(engine, game)
    else if (page.name === 'arena') drawArena(engine, game)
    else if (page.name === 'battle') {
      if (!hasBattleSession() && !isVfxPackReady()) drawVfxGate(engine, () => { void retryVfxPack() })
      else drawBattle(engine, game)
    }
    else if (page.name === 'disciples') drawDisciples(engine, game)
    else if (page.name === 'disciple') drawDiscipleDetail(engine, game, page.id)
    else if (page.name === 'beasts') drawBeasts(engine, game)
    else if (page.name === 'beast') drawBeastDetail(engine, game, page.id)
    else if (page.name === 'warehouse') drawWarehouse(engine, game)
    else if (page.name === 'dispatch') drawDispatch(engine, game)
    else if (page.name === 'master') drawMaster(engine, game)
    else if (page.name === 'askling') drawAskling(engine, game)
    else drawHome(engine, game, (p) => { settings = p; engine.dirty = true })

    if (!(page.name === 'arena' && isDuelLobbyOpen())) drawTabBar(engine, game)
    if (boot === 'off' && game.save.guideStep !== 'welcome' && game.save.guideStep !== 'done' && !game.gateOpen) {
      drawCoach(engine, game)
    }
    drawToast(engine, game)
    if (boot === 'off' && game.save.guideStep === 'welcome') drawWelcome(engine, game)
    if (boot === 'off' && game.gateOpen) drawGate(engine, game)
    if (boot === 'off') drawSettings(engine, game, settings, (p) => { settings = p; engine.dirty = true })
    if (boot !== 'off') drawBoot(engine, boot === 'fade')
    engine.end()
    syncMusic()
  }

  function loop() {
    const now = Date.now()
    if (boot === 'show' && imagesReady && (isKaitiSettled() || now - bootStart >= FONT_BOOT_TIMEOUT_MS)) {
      boot = 'fade'
      bootFadeAt = now
    }
    if (boot === 'fade' && now - bootFadeAt >= 420) boot = 'off'
    if (game.toast && now - game.toastAt > 1700) {
      game.toast = null
      engine.dirty = true
    }
    // 战斗需要持续推进，其它页脏时再画亦可，这里统一每帧绘制以简化。
    draw()
    raf(loop)
  }

  loop()
}
