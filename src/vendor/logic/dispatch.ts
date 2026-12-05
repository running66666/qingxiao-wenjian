import { BEASTS, DISCIPLES, templateOf } from '../data.ts'
import { addIncense } from './askling.ts'
import { lateLock } from './guide.ts'
import { todayKey } from './time.ts'
import type { DispatchJob, Reward, SaveData, Sect } from '../types.ts'

export interface DispatchTask {
  id: string
  name: string
  blurb: string
  need: string
  slots: number
  durationMs: number
  allow: 'disciple' | 'any'
  sect?: Sect
  reward: Reward
}

export const DISPATCH_TASKS: DispatchTask[] = [
  {
    id: 'shanmen-xunye',
    name: '山门巡夜',
    blurb: '入夜后沿青霄山门走一遭，照看灯笼与门禁。',
    need: '任意一名弟子',
    slots: 1,
    durationMs: 30 * 60 * 1000,
    allow: 'disciple',
    reward: { stones: 60, cultivation: 24, scrolls: 0, pills: 0, points: 0 },
  },
  {
    id: 'baicao-caiyao',
    name: '百草采药',
    blurb: '入谷中采一把清露草药，备作灵兽丹的底料。',
    need: '一名百草医谷弟子',
    slots: 1,
    durationMs: 2 * 60 * 60 * 1000,
    allow: 'disciple',
    sect: '百草医谷',
    reward: { stones: 20, cultivation: 160, scrolls: 0, pills: 1, points: 0 },
  },
  {
    id: 'guanmo-lunjian',
    name: '观摩论剑',
    blurb: '到山前听一场论剑，把招式记在残卷上。',
    need: '两名弟子或灵宠',
    slots: 2,
    durationMs: 4 * 60 * 60 * 1000,
    allow: 'any',
    reward: { stones: 160, cultivation: 0, scrolls: 1, pills: 0, points: 0, incense: 1 },
  },
]

export function taskOf(id: string) {
  return DISPATCH_TASKS.find((task) => task.id === id) ?? null
}

export function jobOf(save: SaveData, taskId: string): DispatchJob | undefined {
  return save.dispatchJobs.find((job) => job.taskId === taskId)
}

export function isDispatched(save: SaveData, unitId: string) {
  return save.dispatchJobs.some((job) => job.members.includes(unitId))
}

export function onFormation(save: SaveData, unitId: string) {
  return save.field.includes(unitId) || save.bench.includes(unitId)
}

export type DispatchStatus = 'idle' | 'running' | 'ready' | 'claimed'

export function dispatchStatus(save: SaveData, taskId: string, now: number): DispatchStatus {
  const job = jobOf(save, taskId)
  if (job) return now >= job.endsAt ? 'ready' : 'running'
  const today = todayKey(new Date(now))
  if (save.dispatchClaimed[taskId] === today) return 'claimed'
  return 'idle'
}

export function dispatchSummary(save: SaveData, now: number) {
  let claimable = 0
  let running = 0
  let available = 0
  for (const task of DISPATCH_TASKS) {
    const status = dispatchStatus(save, task.id, now)
    if (status === 'ready') claimable += 1
    else if (status === 'running') running += 1
    else if (status === 'idle') available += 1
  }
  return { claimable, running, available }
}

function grantReward(save: SaveData, reward: Reward): SaveData {
  const next = {
    ...save,
    stones: save.stones + reward.stones,
    cultivation: save.cultivation + reward.cultivation,
    scrolls: save.scrolls + reward.scrolls,
    pills: save.pills + reward.pills,
  }
  if (!reward.incense) return next
  return addIncense(next, reward.incense).save
}

export function dispatchCandidates(task: DispatchTask, save: SaveData) {
  const disciples = DISCIPLES.filter((unit) => save.disciples[unit.id])
  const pool = task.allow === 'disciple' ? disciples : [...disciples, ...BEASTS.filter((beast) => save.beasts[beast.id])]
  return pool.filter((unit) => {
    if (task.sect && unit.kind === 'disciple' && unit.sect !== task.sect) return false
    return true
  })
}

/** Pure click-time plan. Data order is deliberate: disciples, then beasts; no RNG. */
export function autoDispatchSelection(save: SaveData, taskId: string, now: number): { members: string[]; error?: string } {
  const task = taskOf(taskId)
  // Keep the original lock/status precedence and wording before examining the pool.
  if (lateLock(save) || !task || dispatchStatus(save, taskId, now) !== 'idle') {
    return { members: [], error: dispatchReason(save, taskId, [], now) ?? '没有这项任务' }
  }
  const pool = dispatchCandidates(task, save)
  const available = pool.filter(unit => !isDispatched(save, unit.id) && !onFormation(save, unit.id))
  if (available.length < task.slots) {
    if (task.sect && !pool.length) return { members: [], error: `暂无空闲${task.sect}弟子` }
    if (!pool.length) return { members: [], error: task.allow === 'disciple' ? '尚未持有合格弟子' : '尚未持有合格人选' }
    return { members: [], error: '合格空闲人选不足' }
  }
  return { members: available.slice(0, task.slots).map(unit => unit.id) }
}

/** Selection and original authoritative validation/commit share one unchanged snapshot. */
export function startAutoDispatch(save: SaveData, taskId: string, now: number) {
  const plan = autoDispatchSelection(save, taskId, now)
  if (plan.error) return { save, error: plan.error }
  return startDispatch(save, taskId, plan.members, now)
}

function uniqueMembers(members: string[]) {
  return [...new Set(members.filter(Boolean))]
}

export function dispatchReason(save: SaveData, taskId: string, members: string[], now: number): string | null {
  const locked = lateLock(save)
  if (locked) return locked
  const task = taskOf(taskId)
  if (!task) return '没有这项任务'
  const status = dispatchStatus(save, taskId, now)
  if (status === 'running') return '此任务正在进行'
  if (status === 'ready') return '请先领取完成的奖励'
  if (status === 'claimed') return '今日已领取，明日再派'
  const picked = uniqueMembers(members)
  if (picked.length !== task.slots) return task.slots === 1 ? '须派出一人' : `须派出 ${task.slots} 人`
  for (const id of picked) {
    let template
    try {
      template = templateOf(id)
    } catch {
      return '找不到此人'
    }
    if (!template) return '找不到此人'
    if (task.allow === 'disciple' && template.kind !== 'disciple') return '须派出一名弟子'
    if (task.sect && (template.kind !== 'disciple' || template.sect !== task.sect)) {
      return `须派出一名${task.sect}弟子`
    }
    if (template.kind === 'beast' && !save.beasts[id]) return '尚未得到此灵宠'
    if (template.kind === 'disciple' && !save.disciples[id]) return '尚未收纳此弟子'
    if (isDispatched(save, id)) return `${template.name}正在派遣中`
    if (onFormation(save, id)) return `${template.name}已在阵上，请先撤下`
  }
  return null
}

export function startDispatch(save: SaveData, taskId: string, members: string[], now: number) {
  const task = taskOf(taskId)
  const error = dispatchReason(save, taskId, members, now)
  if (!task || error) return { save, error: error ?? '没有这项任务' }
  const picked = uniqueMembers(members)
  const job: DispatchJob = {
    taskId,
    members: picked,
    startedAt: now,
    endsAt: now + task.durationMs,
  }
  return {
    save: { ...save, dispatchJobs: [...save.dispatchJobs.filter((item) => item.taskId !== taskId), job] },
    note: `已派出：${task.name}`,
  }
}

export function claimDispatch(save: SaveData, taskId: string, now: number) {
  const task = taskOf(taskId)
  const job = jobOf(save, taskId)
  if (!task || !job) return { save, error: '没有可领取的派遣' }
  if (now < job.endsAt) return { save, error: '尚未完成' }
  const today = todayKey(new Date(now))
  return {
    save: {
      ...grantReward(save, task.reward),
      dispatchJobs: save.dispatchJobs.filter((item) => item.taskId !== taskId),
      dispatchClaimed: { ...save.dispatchClaimed, [taskId]: today },
    },
    reward: task.reward,
    note: task.reward.incense
      ? `领取了「${task.name}」的收获，含问灵香 ${task.reward.incense} 炷`
      : `领取了「${task.name}」的收获`,
  }
}

export function recallDispatch(save: SaveData, taskId: string) {
  const task = taskOf(taskId)
  const job = jobOf(save, taskId)
  if (!task || !job) return { save, error: '没有进行中的派遣' }
  return {
    save: {
      ...save,
      dispatchJobs: save.dispatchJobs.filter((item) => item.taskId !== taskId),
    },
    note: `已召回「${task.name}」的人，此次没有收获`,
  }
}
