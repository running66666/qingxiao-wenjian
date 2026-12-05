// 青霄问剑 · 小游戏入口
// 兼容补丁须在载入 js/main.js 之前生效。
(function () {
  var g = (typeof GameGlobal !== "undefined" && GameGlobal)
    || (typeof globalThis !== "undefined" && globalThis)
    || (typeof global !== "undefined" && global)
    || this;
  function cloneValue(value, seen) {
    if (value === null || typeof value !== "object") return value;
    if (seen) {
      var prev = seen.get(value);
      if (prev) return prev;
    } else if (typeof Map === "function") {
      seen = new Map();
    }
    if (Object.prototype.toString.call(value) === "[object Date]") return new Date(value.getTime());
    if (Object.prototype.toString.call(value) === "[object RegExp]") return new RegExp(value.source, value.flags || "");
    var i, key, keys;
    if (Array.isArray(value)) {
      var arr = [];
      if (seen) seen.set(value, arr);
      for (i = 0; i < value.length; i++) arr[i] = cloneValue(value[i], seen);
      return arr;
    }
    var out = {};
    if (seen) seen.set(value, out);
    keys = Object.keys(value);
    for (i = 0; i < keys.length; i++) {
      key = keys[i];
      out[key] = cloneValue(value[key], seen);
    }
    return out;
  }
  if (g && typeof g.structuredClone !== "function") g.structuredClone = function (value) { return cloneValue(value); };
  if (typeof Object.hasOwn !== "function") {
    Object.hasOwn = function (obj, prop) { return Object.prototype.hasOwnProperty.call(obj, prop); };
  }
  if (typeof Array.prototype.at !== "function") {
    Array.prototype.at = function (index) {
      var len = this.length;
      var n = Number(index);
      if (n !== n) n = 0;
      n = n < 0 ? Math.ceil(n) : Math.floor(n);
      if (n < 0) n += len;
      if (n < 0 || n >= len) return undefined;
      return this[n];
    };
  }
  if (typeof String.prototype.replaceAll !== "function") {
    String.prototype.replaceAll = function (search, replacement) {
      if (Object.prototype.toString.call(search) === "[object RegExp]") {
        if (!search.global) throw new TypeError("replaceAll 使用正则时需要带全局标志");
        return this.replace(search, replacement);
      }
      return this.split(String(search)).join(String(replacement));
    };
  }
  if (typeof Array.prototype.findLast !== "function") {
    Array.prototype.findLast = function (fn) {
      for (var i = this.length - 1; i >= 0; i--) {
        if (fn(this[i], i, this)) return this[i];
      }
    };
  }
  if (typeof Array.prototype.findLastIndex !== "function") {
    Array.prototype.findLastIndex = function (fn) {
      for (var i = this.length - 1; i >= 0; i--) {
        if (fn(this[i], i, this)) return i;
      }
      return -1;
    };
  }
})();
(function () {
  var g = (typeof GameGlobal !== "undefined" && GameGlobal) || (typeof globalThis !== "undefined" && globalThis) || this;
  if (!g) return;
  var P = g.__qxP = g.__qxP || {};
  function boot(name) {
    var s = P[name] = { st: 0, w: [] };
    if (typeof wx === "undefined" || typeof wx.loadSubpackage !== "function") { s.st = 1; return; }
    wx.loadSubpackage({
      name: name,
      success: function () { s.st = 1; var q = s.w; s.w = []; for (var i = 0; i < q.length; i++) q[i](1); },
      fail: function (e) { s.st = 2; s.e = e; var q = s.w; s.w = []; for (var i = 0; i < q.length; i++) q[i](0, e); }
    });
  }
  boot("extra-font");
  boot("extra-battle");
})();
require('./js/main.js')
