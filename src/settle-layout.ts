import { Engine, KAITI_FAMILY } from './engine'

/** 试剑结算卡面定稿格子，与网页 kit.ts SETTLE_SLOTS 一致。卡面只有修为、灵石和两个掉落格。 */
export const SETTLE_SLOTS = {
  subtitle: { x: 160, y: 382, w: 400, h: 52 },
  xiweiLabel: { x: 274, y: 540, w: 70, h: 48 },
  xiweiValue: { x: 354, y: 541, w: 180, h: 48 },
  lingshiLabel: { x: 274, y: 643, w: 70, h: 48 },
  lingshiValue: { x: 354, y: 644, w: 180, h: 48 },
  drops: [
    { icon: { x: 136, y: 758, w: 202, h: 148 }, name: { x: 140, y: 900, w: 190, h: 48 }, quality: { x: 200, y: 948, w: 80, h: 32 }, quantity: { x: 224, y: 953, w: 110, h: 34 } },
    { icon: { x: 386, y: 758, w: 202, h: 148 }, name: { x: 390, y: 900, w: 190, h: 48 }, quality: { x: 450, y: 948, w: 80, h: 32 }, quantity: { x: 476, y: 953, w: 110, h: 34 } },
  ],
  confirm: { x: 216, y: 1044, w: 292, h: 90 },
} as const

/** 品质锁定稿上的透明底完整返回匾落位（不是旧 btn-back 的 140×71）。 */
export const SETTLE_BACK = { x: 21, y: 27, w: 125, h: 63 }

/** 掉落名签木条：锁图约 169×40，顶在 y=916；凡木签 70×30 居中紧挨其下。 */
export const SETTLE_NAMEPLATE = { w: 169, h: 40, y: 916 }
export const SETTLE_FAN = { w: 70, h: 30, y: 956 }


export type SettleReward = {
  cultivation?: number
  stones?: number
  scrolls?: number
  pills?: number
  incense?: number
} | null

export type SettleDrop = {
  name: string
  qty: number
  quality?: string
  defId?: string
}

/** 卡面可见文案。灵兽丹、功法残卷、问灵香只在发奖逻辑里，不出现在卡面中间。 */
export function settleCardCopy(reward: SettleReward, drops: SettleDrop[]) {
  return {
    xiweiLabel: '修为',
    xiweiValue: reward ? `+${reward.cultivation ?? 0}` : '+0',
    lingshiLabel: '灵石',
    lingshiValue: reward ? `+${reward.stones ?? 0}` : '+0',
    drops: drops.slice(0, 2).map((item) => ({
      name: item.name,
      quantity: `×${item.qty}`,
      quality: item.quality ?? '',
      defId: item.defId ?? '',
    })),
  }
}

export function settleCardHasMidExtra(reward: SettleReward, drops: SettleDrop[]) {
  const copy = settleCardCopy(reward, drops)
  const texts = [copy.xiweiLabel, copy.xiweiValue, copy.lingshiLabel, copy.lingshiValue, ...copy.drops.flatMap((d) => [d.name, d.quantity, d.quality])]
  return texts.some((t) => t.includes('灵兽丹') || t.includes('功法残卷') || t.includes('问灵香'))
}

/** 试剑败北结算鼓励活字（trial-settle-defeat-hint-r2）。胜利与论剑不要绘制。 */
export const TRIAL_DEFEAT_HINT_LINES = [
  {
    text: '失败了别气馁，',
    baseline: 140,
    chars: [267.5, 298.5, 329.5, 360.5, 391.5, 422.5, 453.5],
  },
  {
    text: '试试回打之前关卡获得更多资源',
    baseline: 178,
    chars: [143.5, 174.5, 205.5, 236.5, 267.5, 298.5, 329.5, 360.5, 391.5, 422.5, 453.5, 484.5, 515.5, 546.5],
  },
] as const

const HINT_FILL = '#fdecc8'
const HINT_STROKE = '#34220f'

export function drawTrialDefeatHint(engine: Engine) {
  for (const line of TRIAL_DEFEAT_HINT_LINES) {
    const glyphs = Array.from(line.text)
    if (glyphs.length !== line.chars.length) throw new Error('败北鼓励文案字位与字数不一致')
    glyphs.forEach((ch, i) => {
      engine.text(ch, line.chars[i]!, line.baseline, {
        size: 30,
        tracking: 0,
        align: 'left',
        baseline: 'alphabetic',
        color: HINT_FILL,
        stroke: HINT_STROKE,
        strokeWidth: 1.8,
        fontFamily: KAITI_FAMILY,
      })
    })
  }
}
