export {}

declare const wx: {
  createCanvas(): MiniCanvas
  createImage(): MiniImage
  getWindowInfo?: () => WindowInfo
  getSystemInfoSync(): WindowInfo
  getMenuButtonBoundingClientRect?: () => {
    top: number
    bottom: number
    left: number
    right: number
    width: number
    height: number
  }
  onMouseWheel?: (cb: (e: { deltaX?: number; deltaY?: number }) => void) => void
  onWindowResize?: (cb: () => void) => void
  onShow?: (cb: () => void) => void
  onHide?: (cb: () => void) => void
  onTouchStart(cb: (e: TouchEvt) => void): void
  onTouchMove(cb: (e: TouchEvt) => void): void
  onTouchEnd(cb: (e: TouchEvt) => void): void
  onTouchCancel?(cb: (e: TouchEvt) => void): void
  getStorageSync(key: string): unknown
  setStorageSync(key: string, value: string): void
  removeStorageSync?(key: string): void
  createInnerAudioContext(): InnerAudio
  loadSubpackage?(opts: {
    name: string
    success?: () => void
    fail?: (err?: unknown) => void
    complete?: () => void
  }): void
  env?: { USER_DATA_PATH?: string }
  getFileSystemManager?(): {
    readFile(opts: {
      filePath: string
      encoding?: string
      success?: (res: { data: string | ArrayBuffer }) => void
      fail?: (err?: unknown) => void
    }): void
    writeFile?(opts: {
      filePath: string
      data: string | ArrayBuffer
      encoding?: string
      success?: () => void
      fail?: (err?: unknown) => void
    }): void
    copyFile?(opts: {
      srcPath: string
      destPath: string
      success?: () => void
      fail?: (err?: unknown) => void
    }): void
    unlink?(opts: {
      filePath: string
      success?: () => void
      fail?: (err?: unknown) => void
    }): void
  }
  loadFont?(path: string): string | null
  loadFontFace?(opts: {
    family: string
    source: string
    global?: boolean
    success?: () => void
    fail?: (err?: unknown) => void
    complete?: () => void
  }): void
  vibrateShort?(opts?: {
    type?: 'heavy' | 'medium' | 'light'
    success?: () => void
    fail?: () => void
  }): void
    showModal?(opts: {
    title?: string
    content?: string
    showCancel?: boolean
    confirmText?: string
    cancelText?: string
    editable?: boolean
    placeholderText?: string
    success?: (res: { confirm: boolean; cancel: boolean; content?: string }) => void
  }): void
}

declare const GameGlobal: any
declare function requestAnimationFrame(cb: (t: number) => void): number
declare function cancelAnimationFrame(id: number): void

interface WindowInfo {
  windowWidth?: number
  windowHeight?: number
  screenWidth?: number
  screenHeight?: number
  pixelRatio?: number
  statusBarHeight?: number
  safeArea?: { top: number; bottom: number; left: number; right: number; width?: number; height?: number }
}

interface MiniCanvas {
  width: number
  height: number
  getContext(type: '2d'): CanvasRenderingContext2D
}

interface MiniImage {
  src: string
  width: number
  height: number
  onload: ((ev?: unknown) => void) | null
  onerror: ((ev?: unknown) => void) | null
}

interface TouchPoint {
  clientX?: number
  clientY?: number
  x?: number
  y?: number
  identifier?: number
}

interface TouchEvt {
  touches?: TouchPoint[]
  changedTouches?: TouchPoint[]
  timeStamp?: number
}

interface InnerAudio {
  src: string
  loop: boolean
  volume: number
  autoplay: boolean
  startTime: number
  obeyMuteSwitch?: boolean
  play(): void
  pause(): void
  stop(): void
  destroy(): void
  onEnded?: (cb: () => void) => void
  onError?: (cb: (e: unknown) => void) => void
  onCanplay?: (cb: () => void) => void
}

declare module '*.json' {
  const value: any
  export default value
}
