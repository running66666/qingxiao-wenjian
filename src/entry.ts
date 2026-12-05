import { installPolyfills } from './compat'
installPolyfills()

import { startGame } from './app'

if (typeof wx !== 'undefined' && typeof wx.createCanvas === 'function') {
  startGame()
}

export { startGame }
