import { setVfxManifest, type Manifest } from '../assets'

type Tables = typeof import('../../extra-vfx/spec/vfx-four-2s-tables.json')
type Anchors = typeof import('../../extra-vfx/spec/vfx-four-2s-anchors.json')
type ApprovedSpec = typeof import('../../extra-vfx/spec/approved-vfx-spec.json')
type Batch5Spec = typeof import('../../extra-vfx/spec/batch5-vfx-spec.json')
type JinniSpec = typeof import('../../extra-vfx/spec/jinni-vfx-spec.json')

export type VfxSpecPack = {
  tables: Tables
  anchors: Anchors
  approved: ApprovedSpec
  batch5: Batch5Spec
  jinni: JinniSpec
  manifest: Manifest
}

let pack: VfxSpecPack | null = null

export function setVfxSpecPack(next: VfxSpecPack) {
  pack = next
  setVfxManifest(next.manifest)
}

export function getVfxSpecPack() {
  return pack
}

export function vfxTables() {
  return pack?.tables
}

export function vfxAnchors() {
  return pack?.anchors
}

export function vfxApprovedSpec() {
  return pack?.approved
}

export function vfxBatch5Spec() {
  return pack?.batch5
}

export function vfxJinniSpec() {
  return pack?.jinni
}

export function vfxManifest(): Manifest | null {
  return pack?.manifest ?? null
}

export function isVfxSpecReady() {
  return Boolean(pack)
}

export async function readVfxText(rel: string): Promise<string> {
  const fs = typeof wx !== 'undefined' ? wx.getFileSystemManager : undefined
  if (typeof fs === 'function') {
    return new Promise((resolve, reject) => {
      fs().readFile({
        filePath: rel,
        encoding: 'utf8',
        success: (res) => resolve(String(res.data)),
        fail: (err) => reject(err),
      })
    })
  }
  throw new Error('no-wx-read')
}

export async function loadVfxSpecPackFromGame(): Promise<VfxSpecPack> {
  if (pack) return pack
  const [manifest, tables, anchors, approved, batch5, jinni] = await Promise.all([
    readVfxText('extra-vfx/manifest.json').then((text) => JSON.parse(text) as Manifest),
    readVfxText('extra-vfx/spec/vfx-four-2s-tables.json').then((text) => JSON.parse(text) as Tables),
    readVfxText('extra-vfx/spec/vfx-four-2s-anchors.json').then((text) => JSON.parse(text) as Anchors),
    readVfxText('extra-vfx/spec/approved-vfx-spec.json').then((text) => JSON.parse(text) as ApprovedSpec),
    readVfxText('extra-vfx/spec/batch5-vfx-spec.json').then((text) => JSON.parse(text) as Batch5Spec),
    readVfxText('extra-vfx/spec/jinni-vfx-spec.json').then((text) => JSON.parse(text) as JinniSpec),
  ])
  pack = { manifest, tables, anchors, approved, batch5, jinni }
  return pack
}
