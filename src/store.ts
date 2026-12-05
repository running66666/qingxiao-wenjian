import { STAGES, templateOf } from './vendor/data'
import {
  askUnlocked,
  buyIncense,
  canClaimIncense,
  claimDailyIncense,
  performAsk,
  upgradeStar,
} from './vendor/logic/askling'
import {
  claimDispatch,
  recallDispatch,
  startAutoDispatch,
  startDispatch,
} from './vendor/logic/dispatch'
import {
  arenaLock,
  beginGuide,
  confirmFormation,
  finishGuide,
  formationLock,
  lateLock,
  noteBeastOpened,
  noteDiscipleOpened,
} from './vendor/logic/guide'
import {
  chapter2Cleared,
  claimGift,
  clearSaveReadProblem,
  collectIdle,
  formationProblem,
  freshSave,
  loadSave,
  persistSave,
  placeUnit,
  swapFormationSlots,
  recommendFormation,
  refreshDaily,
  setDailyRefreshHook,
  teamPower,
  setTactic as writeTactic,
  settleBattle,
  spendToken,
  spendTrialToken,
  syncGuide,
  teachDisciple,
  updateBond,
  upgradeArt,
  upgradeBeast,
  upgradeDisciple,
  upgradeMaster,
} from './vendor/logic/save'
import { enhanceItem, equipItem, unequipItem } from './vendor/logic/inventory'
import type { GearSlot, Page, SaveData, Tactic } from './vendor/types'
import {
  applyDuelDailyRefresh,
  beginSeekReveal,
  confirmChallenge,
  confirmRematch,
  dismissEncounter,
  DUEL_SEEK_MS,
  DUEL_SIM_ID,
  hasPendingReveal,
} from './vendor/logic/duel-sim'
import { click as sfxClick, deny as sfxDeny, reward as sfxReward, playSfx } from './audio'
import { closeStageList, syncStageSelectionAfterSettle } from './screens/arena'
import { snapFormationTop } from './screens/formation'

setDailyRefreshHook(applyDuelDailyRefresh)

export class GameStore {
  private static fightSeq = 0

  save: SaveData
  now = Date.now()
  stack: Page[] = [{ name: 'home' }]
  toast: string | null = null
  toastAt = 0
  gateOpen = false
  private pendingGate = false
  private spending = false
  onChange: (() => void) | null = null
  duelHallView: 'idle' | 'seeking' | 'revealed' = 'idle'
  duelSeekUntil = 0

  constructor() {
    this.save = loadSave(Date.now())
    this.save = syncGuide(refreshDaily(this.save, this.now), this.now)
    persistSave(this.save)
  }

  get page(): Page {
    return this.stack[this.stack.length - 1] ?? { name: 'home' }
  }

  private bump() {
    persistSave(this.save)
    this.onChange?.()
  }

  private patch(recipe: (prev: SaveData) => SaveData) {
    this.save = syncGuide(recipe(this.save), Date.now())
    this.bump()
  }

  notify(text: string, tone?: 'deny') {
    if (tone === 'deny') requireSfx('deny')
    this.toast = text
    this.toastAt = Date.now()
    this.onChange?.()
  }

  tick() {
    this.now = Date.now()
    this.save = refreshDaily(this.save, this.now)
    persistSave(this.save)
    if (this.toast && this.now - this.toastAt > 1700) this.toast = null
    this.onChange?.()
  }

  startGuide() {
    requireSfx('click')
    this.patch((prev) => beginGuide(prev))
  }

  confirmFormation() {
    const next = confirmFormation(this.save)
    if (next !== this.save) this.save = next
    requireSfx('click')
    this.notify('开场阵容已确认')
    this.bump()
  }

  dismissGate() {
    requireSfx('click')
    this.gateOpen = false
    this.bump()
  }

  open(next: Page) {
    if (next.name === 'dispatch' || next.name === 'master' || next.name === 'warehouse') {
      const reason = lateLock(this.save)
      if (reason) { this.notify(reason, 'deny'); return }
    }
    if (next.name === 'askling' && (!askUnlocked(this.save) || this.save.guideStep === 'beast')) {
      this.notify(this.save.guideStep === 'beast' ? '请先打开青嶂犬的详情' : '山门问灵尚未开放', 'deny')
      return
    }
    if (next.name === 'disciple') this.save = noteDiscipleOpened(this.save, next.id)
    if (next.name === 'beast') this.save = noteBeastOpened(this.save, next.id)
    requireSfx('click')
    this.stack = [...this.stack, next]
    if (next.name === 'askling') this.maybeFinishAsklingGuide()
    this.bump()
  }

  back() {
    requireSfx('click')
    this.stack = this.stack.length > 1 ? this.stack.slice(0, -1) : [{ name: 'home' }]
    this.bump()
  }

  tab(name: 'home' | 'disciples' | 'beasts' | 'formation' | 'arena') {
    if (this.pendingGate && name === 'arena') {
      requireSfx('click')
      this.stack = [{ name: 'home' }]
      this.bump()
      return
    }
    if (name === 'formation') {
      const reason = formationLock(this.save)
      if (reason) { this.notify(reason, 'deny'); return }
    }
    if (name === 'arena') {
      const reason = arenaLock(this.save)
      if (reason) { this.notify(reason, 'deny'); return }
    }
    requireSfx('click')
    // 引导结束后再点「试剑」页签落到六章入口；从战斗结算返回关卡列表时保留当前章。
    if (name === 'arena' && this.save.guideStep === 'done' && this.page.name !== 'battle') closeStageList()
    if (name === 'formation') snapFormationTop()
    this.stack = [{ name }]
    this.afterLeaveBattle()
    this.bump()
  }

  private afterLeaveBattle() {
    if (!this.pendingGate) return
    this.pendingGate = false
    this.gateOpen = true
  }

  maybeOpenGate() {
    if (!this.pendingGate) return
    if (this.page.name === 'battle') return
    if (this.page.name !== 'home') {
      this.stack = [{ name: 'home' }]
    } else {
      this.pendingGate = false
      this.gateOpen = true
    }
    this.bump()
  }

  /** 今日香已领完（或刚领完）后：先撤引导层、回到首页，再弹「山门已开」，这时才把 guideStep 设为 done。 */
  maybeFinishAsklingGuide() {
    if (this.save.guideStep !== 'askling') return false
    if (!canClaimIncense(this.save).reason?.includes('领过')) return false
    this.save = finishGuide(this.save)
    this.stack = [{ name: 'home' }]
    this.pendingGate = false
    this.gateOpen = true
    return true
  }

  rename(name: string) {
    const trimmed = name.trim()
    if (!trimmed) { this.notify('宗门名不能为空', 'deny'); return }
    this.save = { ...this.save, sectName: trimmed.slice(0, 8) }
    requireSfx('click')
    this.notify('宗门名已记下')
    this.bump()
  }

  claimGift() {
    if (this.save.giftClaimed) { this.notify('薄礼已经收过了', 'deny'); return }
    this.patch((prev) => claimGift(prev))
    requireSfx('reward')
    this.notify('薄礼已入库')
  }

  collect() {
    const result = collectIdle(this.save, Date.now())
    if (result.gained.cultivation <= 0 && result.gained.stones <= 0) {
      this.notify('暂时还没有可领的挂机', 'deny')
      return
    }
    requireSfx('reward')
    this.patch(() => result.save)
    this.notify(`领到修为 ${result.gained.cultivation}、灵石 ${result.gained.stones}`)
  }

  reset() {
    requireSfx('click')
    clearSaveReadProblem()
    this.save = freshSave()
    this.stack = [{ name: 'home' }]
    this.gateOpen = false
    this.pendingGate = false
    this.notify('修行已重置')
    this.bump()
  }

  upgradeDisciple(id: string) {
    const result = upgradeDisciple(this.save, id)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能升级')
    this.bump()
  }

  upgradeBeast(id: string) {
    const result = upgradeBeast(this.save, id)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能升级')
    this.bump()
  }

  enhanceItem(itemId: string) {
    const result = enhanceItem(this.save, itemId)
    if (result.error) requireSfx('deny')
    else playSfx('sfx_enhance_success')
    this.save = result.save
    this.notify(result.note || result.error || '未能强化')
    this.bump()
    return result
  }

  equipItem(discipleId: string, itemId: string, slot?: GearSlot) {
    const result = equipItem(this.save, discipleId, itemId, slot)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能装备')
    this.bump()
  }

  unequipItem(discipleId: string, slot: GearSlot) {
    const result = unequipItem(this.save, discipleId, slot)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能卸下')
    this.bump()
  }

  bind(beastId: string, discipleId: string | null) {
    const result = updateBond(this.save, beastId, discipleId)
    requireSfx(('error' in result && result.error) ? 'deny' : 'click')
    this.save = result.save
    this.notify(('note' in result && result.note) || ('error' in result && result.error) || '契约已记下')
    this.bump()
  }

  place(area: 'field' | 'bench', index: number, id: string | null) {
    const result = placeUnit(this.save, area, index, id)
    if (result.error) {
      requireSfx('deny')
      this.notify(result.error, 'deny')
    } else {
      requireSfx('place')
      this.save = result.save
    }
    this.bump()
  }

  swapSlots(from: { area: 'field' | 'bench'; index: number }, to: { area: 'field' | 'bench'; index: number }) {
    const result = swapFormationSlots(this.save, from, to)
    if (result.error) {
      requireSfx('deny')
      this.notify(result.error, 'deny')
    } else {
      requireSfx('place')
      this.save = result.save
    }
    this.bump()
  }

  recommend() {
    const next = recommendFormation(this.save)
    const changed = next.field.some((id, i) => id && id !== this.save.field[i]) || next.bench.some((id, i) => id && id !== this.save.bench[i])
    requireSfx(changed ? 'place' : 'click')
    this.save = next
    this.notify('已布下推荐阵容')
    this.bump()
  }

  setTactic(id: string, tactic: Tactic) {
    requireSfx('click')
    this.save = writeTactic(this.save, id, tactic)
    this.bump()
  }

  startFight(mode: 'stage' | 'arena', id: string) {
    if (mode === 'stage') {
      const index = STAGES.findIndex((stage) => stage.id === id)
      if (index < 0 || (index > 0 && !this.save.cleared[STAGES[index - 1]!.id])) {
        this.notify(index > 0 ? `请先通过「${STAGES[index - 1]!.name}」` : '找不到这一关', 'deny')
        return false
      }
    }
    if (mode === 'arena') {
      if (this.save.guideStep !== 'done') { this.notify('请先完成开局引导', 'deny'); return false }
      if (!chapter2Cleared(this.save)) { this.notify('通关第二章即可挑战', 'deny'); return false }
    }
    const problem = formationProblem(this.save, mode, id)
    if (problem) { this.notify(problem, 'deny'); return false }
    if (mode === 'arena' && id !== DUEL_SIM_ID) {
      const spent = spendToken(this.save, Date.now())
      if (!spent) { this.notify('今日论剑令已用尽，明日再来。', 'deny'); return false }
      this.save = spent
    }
    if (mode === 'stage') {
      this.save = refreshDaily(this.save, Date.now())
      if (this.save.trialTokens <= 0) { this.notify('今日试剑令已用尽，明日再来。', 'deny'); return false }
    }
    const seed = Date.now() % 1_000_000_000 || 1
    const nonce = seed * 1000 + ((GameStore.fightSeq = (GameStore.fightSeq + 1) % 1000))
    const next: Page = { name: 'battle', mode, id, seed, nonce }
    requireSfx('click')
    const last = this.page
    if (last.name === 'battle') this.stack = [...this.stack.slice(0, -1), next]
    else this.stack = [...this.stack, next]
    this.bump()
    return true
  }

  settleFight(mode: 'stage' | 'arena', id: string, win: boolean, nonce: number) {
    const result = settleBattle(this.save, mode, id, win, nonce)
    if (this.save.guideStep !== 'done' && result.save.guideStep === 'done') this.pendingGate = true
    if (result.granted && result.granted.length > 0) {
      const names = result.granted.map((unitId) => templateOf(unitId).name).join('、')
      this.notify(`${names}已收入门下`)
    }
    this.save = result.save
    if (mode === 'stage' && win) {
      const spent = spendTrialToken(this.save, Date.now())
      if (spent) this.save = spent
    }
    if (mode === 'stage') syncStageSelectionAfterSettle(this.save, id, win)
    this.bump()
  }


  beginDuelSeek() {
    const power = teamPower(this.save)
    const result = beginSeekReveal(this.save, power, Date.now())
    if (result.error && !hasPendingReveal(result.save.duelSim) && !result.reveal) {
      this.notify(result.error, 'deny')
      return false
    }
    this.save = result.save
    this.duelHallView = 'seeking'
    this.duelSeekUntil = Date.now() + DUEL_SEEK_MS
    this.bump()
    return true
  }

  cancelDuelReveal() {
    this.duelHallView = 'idle'
    this.duelSeekUntil = 0
    this.bump()
  }

  confirmDuelChallenge() {
    const result = confirmChallenge(this.save, Date.now())
    if (!result.save) { this.notify(result.error || '今日论剑令已用尽，明日再来。', 'deny'); return false }
    this.save = result.save
    this.duelHallView = 'idle'
    this.duelSeekUntil = 0
    return this.startFight('arena', DUEL_SIM_ID)
  }

  rematchDuel() {
    const result = confirmRematch(this.save, Date.now())
    if (!result.save) { this.notify(result.error || '今日论剑令已用尽，明日再来。', 'deny'); return false }
    this.save = result.save
    this.duelHallView = 'idle'
    this.duelSeekUntil = 0
    return this.startFight('arena', DUEL_SIM_ID)
  }

  dismissDuelAfterSettle() {
    this.save = dismissEncounter(this.save, Date.now())
    this.duelHallView = 'idle'
    this.duelSeekUntil = 0
    this.bump()
  }

  spendArenaToken() {
    if (this.spending) { requireSfx('deny'); return false }
    const next = spendToken(this.save, Date.now())
    if (!next) { requireSfx('deny'); return false }
    this.spending = true
    this.save = next
    this.bump()
    setTimeout(() => { this.spending = false }, 400)
    return true
  }

  startDispatch(taskId: string, members?: string[]) {
    const current = Date.now()
    const result = members === undefined ? startAutoDispatch(this.save, taskId, current) : startDispatch(this.save, taskId, members, current)
    this.save = result.save
    this.now = current
    requireSfx(result.error ? 'deny' : 'click')
    this.notify(result.note || result.error || '派遣已发出')
    this.bump()
  }

  claimDispatch(taskId: string) {
    const result = claimDispatch(this.save, taskId, Date.now())
    this.save = result.save
    requireSfx(result.error ? 'deny' : 'reward')
    this.notify(result.note || result.error || '领取完成')
    this.bump()
  }

  recallDispatch(taskId: string) {
    const result = recallDispatch(this.save, taskId)
    this.save = result.save
    requireSfx(result.error ? 'deny' : 'click')
    this.notify(result.note || result.error || '已召回')
    this.bump()
  }

  upgradeMaster() {
    const result = upgradeMaster(this.save)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能修习')
    this.bump()
  }

  teach(id: string) {
    const result = teachDisciple(this.save, id, Date.now())
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能传功')
    this.bump()
  }

  upgradeArt(id: string) {
    const result = upgradeArt(this.save, id)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能修习')
    this.bump()
  }

  upgradeStar(id: string) {
    const result = upgradeStar(this.save, id)
    requireSfx(result.error ? 'deny' : 'click')
    this.save = result.save
    this.notify(result.note || result.error || '未能升星')
    this.bump()
  }

  claimIncense() {
    const result = claimDailyIncense(this.save)
    if (result.error) requireSfx('deny')
    else playSfx('sfx_askling_incense')
    this.save = result.save
    this.maybeFinishAsklingGuide()
    this.notify(result.note || result.error || '领取完成')
    this.bump()
  }

  buyIncense() {
    const result = buyIncense(this.save)
    if (result.error) requireSfx('deny')
    else playSfx('sfx_askling_incense')
    this.save = result.save
    this.notify(result.note || result.error || '未能补香')
    this.bump()
  }

  performAsk(times: 1 | 10) {
    const result = performAsk(this.save, times)
    if (result.error) {
      requireSfx('deny')
      this.notify(result.error)
      return result
    }
    this.save = result.save
    this.bump()
    return result
  }
}


function requireSfx(kind: 'click' | 'deny' | 'reward' | 'place') {
  if (kind === 'click') sfxClick()
  else if (kind === 'deny') sfxDeny()
  else if (kind === 'reward') sfxReward()
  else playSfx('sfx_formation_place')
}
