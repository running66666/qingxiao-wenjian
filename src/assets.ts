import rawManifest from '../assets/manifest.json'
import extraManifestRaw from '../extra-ui/manifest.json'
import battleManifestRaw from '../extra-battle/manifest.json'

export interface AssetBox {
  src: string
  x: number
  y: number
  w: number
  h: number
  nativeW: number
  nativeH: number
  kind: string
  bytes?: number
}

type AudioEntry = { src: string; bytes: number }
export type Manifest = Record<string, AssetBox | Record<string, AudioEntry>> & {
  __audio?: Record<string, AudioEntry>
}

const manifest = rawManifest as unknown as Manifest
const extraManifest = extraManifestRaw as unknown as Manifest
const battleManifest = battleManifestRaw as unknown as Manifest
const images = new Map<string, MiniImage>()
let vfxManifest: Manifest | null = null
let revealManifest: Manifest | null = null

export function setVfxManifest(next: Manifest | null) {
  vfxManifest = next
}

export function setRevealManifest(next: Manifest | null) {
  revealManifest = next
}

function createImage(): MiniImage {
  if (typeof wx !== 'undefined' && typeof wx.createImage === 'function') return wx.createImage()
  throw new Error('当前环境无法创建图片')
}

export function getManifest(): Manifest {
  return manifest
}

export function asset(key: string): AssetBox | null {
  if (key === '__audio') return null
  const item = (manifest[key] ?? extraManifest[key] ?? battleManifest[key] ?? vfxManifest?.[key] ?? revealManifest?.[key]) as AssetBox | undefined
  if (!item || typeof item !== 'object' || !('src' in item) || !item.src) return null
  return item as AssetBox
}

export function imageOf(key: string): MiniImage | null {
  return images.get(key) ?? null
}

export function thumbKey(id: string): string {
  return `thumb-${id}`
}

export function loadImage(src: string): Promise<MiniImage> {
  return new Promise((resolve, reject) => {
    const img = createImage()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('图片加载失败'))
    img.src = src
  })
}

export async function loadAllImages(): Promise<void> {
  const keys = Object.keys(manifest).filter((key) => key !== '__audio')
  await Promise.all(keys.map((key) => loadOne(key, manifest)))
}

export async function loadExtraImages(): Promise<void> {
  const keys = Object.keys(extraManifest).filter((key) => key !== '__audio')
  await Promise.all(keys.map((key) => loadOne(key, extraManifest)))
}

export async function loadBattleImages(): Promise<void> {
  const keys = Object.keys(battleManifest).filter((key) => key !== '__audio')
  await Promise.all(keys.map((key) => loadOne(key, battleManifest)))
}

export async function loadVfxImages(): Promise<void> {
  if (!vfxManifest) throw new Error('vfx-manifest-missing')
  const keys = Object.keys(vfxManifest).filter((key) => key !== '__audio')
  const needed = keys.filter((key) => {
    const item = vfxManifest![key]
    return item && typeof item === 'object' && 'src' in item && (item as AssetBox).src
  })
  await Promise.all(needed.map((key) => loadOne(key, vfxManifest!, true)))
  if (needed.some((key) => !images.get(key))) throw new Error('vfx-images-missing')
}

export async function loadRevealImages(): Promise<void> {
  if (!revealManifest) return
  const keys = Object.keys(revealManifest).filter((key) => key !== '__audio')
  const bySrc = new Map<string, MiniImage>()
  await Promise.all(keys.map(async (key) => {
    const item = revealManifest![key]
    if (!item || typeof item !== 'object' || !('src' in item) || !item.src) return
    const src = (item as AssetBox).src
    const hit = bySrc.get(src) ?? images.get(key)
    if (hit) {
      bySrc.set(src, hit)
      images.set(key, hit)
      return
    }
    try {
      const img = await loadImage(src)
      bySrc.set(src, img)
      images.set(key, img)
    } catch (err) {
      throw err
    }
  }))
  const needed = keys.filter((key) => {
    const item = revealManifest![key]
    return item && typeof item === 'object' && 'src' in item && (item as AssetBox).src
  })
  if (needed.some((key) => !images.get(key))) throw new Error('reveal-images-missing')
}

export function portraitKey(id: string): string {
  return `portrait-${id}`
}

export function unitPortraitKey(unit: { side: 'ally' | 'foe'; templateId: string; portraitId?: string }): string {
  if (unit.side === 'foe' && unit.portraitId) return portraitKey(unit.portraitId)
  return portraitKey(unit.templateId)
}

async function loadOne(key: string, source: Manifest, required = false): Promise<boolean> {
  const item = source[key]
  if (!item || typeof item !== 'object' || !('src' in item) || !item.src) return true
  try {
    images.set(key, await loadImage((item as AssetBox).src))
    return true
  } catch (err) {
    if (required) throw err
    return false
  }
}

const extraAudio = new Map<string, string>()
let extraAudioHook: (() => void) | null = null

export function onExtraAudioRegistered(fn: () => void) {
  extraAudioHook = fn
}

export function registerExtraAudio(entries: Record<string, string>) {
  for (const [key, src] of Object.entries(entries)) extraAudio.set(key, src)
  extraAudioHook?.()
}

export function audioSrc(key: string): string | null {
  return manifest.__audio?.[key]?.src ?? extraAudio.get(key) ?? null
}
