/** 微信小游戏 JS 引擎可能没有 structuredClone 等较新 API。这里提供实现，不依赖浏览器消息通道。 */

export function deepClone<T>(value: T): T {
  return cloneValue(value) as T
}

function cloneValue(value: unknown, seen?: Map<object, unknown>): unknown {
  if (value === null || typeof value !== 'object') return value
  if (seen) {
    const prev = seen.get(value)
    if (prev) return prev
  } else if (typeof Map === 'function') {
    seen = new Map()
  }
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return new Date((value as Date).getTime())
  }
  if (Object.prototype.toString.call(value) === '[object RegExp]') {
    const re = value as RegExp
    return new RegExp(re.source, re.flags || '')
  }
  if (Array.isArray(value)) {
    const arr: unknown[] = []
    if (seen) seen.set(value, arr)
    for (let i = 0; i < value.length; i++) arr[i] = cloneValue(value[i], seen)
    return arr
  }
  const out: Record<string, unknown> = {}
  if (seen) seen.set(value, out)
  const keys = Object.keys(value)
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!
    out[key] = cloneValue((value as Record<string, unknown>)[key], seen)
  }
  return out
}

function globalObject(): any {
  if (typeof GameGlobal !== 'undefined') return GameGlobal
  if (typeof globalThis !== 'undefined') return globalThis
  return undefined
}

export function installPolyfills() {
  const g = globalObject()
  if (g && typeof g.structuredClone !== 'function') g.structuredClone = deepClone
  if (typeof Object.hasOwn !== 'function') {
    Object.hasOwn = function (obj: object, prop: PropertyKey) {
      return Object.prototype.hasOwnProperty.call(obj, prop)
    }
  }
  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', {
      configurable: true,
      writable: true,
      value: function at(index: number) {
        const len = this.length
        let n = Number(index)
        if (n !== n) n = 0
        n = n < 0 ? Math.ceil(n) : Math.floor(n)
        if (n < 0) n += len
        if (n < 0 || n >= len) return undefined
        return this[n]
      },
    })
  }
  if (typeof String.prototype.replaceAll !== 'function') {
    Object.defineProperty(String.prototype, 'replaceAll', {
      configurable: true,
      writable: true,
      value: function replaceAll(search: string | RegExp, replacement: string) {
        if (search instanceof RegExp) {
          if (!search.global) throw new TypeError('replaceAll 使用正则时需要带全局标志')
          return this.replace(search, replacement)
        }
        return this.split(String(search)).join(String(replacement))
      },
    })
  }
  if (typeof Array.prototype.findLast !== 'function') {
    Object.defineProperty(Array.prototype, 'findLast', {
      configurable: true,
      writable: true,
      value: function findLast(fn: (item: unknown, i: number, arr: unknown[]) => unknown) {
        for (let i = this.length - 1; i >= 0; i--) {
          if (fn(this[i], i, this)) return this[i]
        }
      },
    })
  }
  if (typeof Array.prototype.findLastIndex !== 'function') {
    Object.defineProperty(Array.prototype, 'findLastIndex', {
      configurable: true,
      writable: true,
      value: function findLastIndex(fn: (item: unknown, i: number, arr: unknown[]) => unknown) {
        for (let i = this.length - 1; i >= 0; i--) {
          if (fn(this[i], i, this)) return i
        }
        return -1
      },
    })
  }
}

