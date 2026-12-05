var localStorage={getItem(){return null},setItem(){},removeItem(){}};
try { delete global.structuredClone; } catch (e) {}
try { delete globalThis.structuredClone; } catch (e) {}
try { delete Object.hasOwn; } catch (e) {}
try { delete Array.prototype.at; } catch (e) {}

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// src/vendor/data/items.ts
function def(id, kind, quality, name, stats = {}) {
  var _a5, _b2, _c, _d, _e;
  return {
    id,
    kind,
    quality,
    name,
    hp: (_a5 = stats.hp) != null ? _a5 : 0,
    atk: (_b2 = stats.atk) != null ? _b2 : 0,
    def: (_c = stats.def) != null ? _c : 0,
    spd: (_d = stats.spd) != null ? _d : 0,
    crit: (_e = stats.crit) != null ? _e : 0,
    effect: stats.effect,
    effectValue: stats.effectValue
  };
}
var ITEM_DEFS = [
  def("sword-fan", "\u5175\u5668", "\u51E1", "\u7C97\u70BC\u77ED\u5251", { atk: 12 }),
  def("blade-fan", "\u5175\u5668", "\u51E1", "\u7CBE\u953B\u6A2A\u5200", { atk: 14 }),
  def("sword-ling", "\u5175\u5668", "\u7075", "\u9752\u950B\u6B8B\u5251", { atk: 20 }),
  def("blade-ling", "\u5175\u5668", "\u7075", "\u7075\u7EB9\u957F\u5200", { atk: 22 }),
  def("sword-bao", "\u5175\u5668", "\u5B9D", "\u971C\u7EB9\u5251", { atk: 30 }),
  def("blade-bao", "\u5175\u5668", "\u5B9D", "\u7384\u94C1\u5200", { atk: 32 }),
  def("sword-zhen", "\u5175\u5668", "\u73CD", "\u5B97\u95E8\u95EE\u5251", { atk: 40 }),
  def("cloth-fan", "\u7532\u80C4", "\u51E1", "\u5E03\u8863", { hp: 80, def: 8 }),
  def("leather-fan", "\u7532\u80C4", "\u51E1", "\u76AE\u7532", { hp: 90, def: 9 }),
  def("chain-ling", "\u7532\u80C4", "\u7075", "\u9501\u5B50\u7532", { hp: 130, def: 13 }),
  def("rune-ling", "\u7532\u80C4", "\u7075", "\u7075\u7EB9\u7532", { hp: 140, def: 14 }),
  def("iron-bao", "\u7532\u80C4", "\u5B9D", "\u7384\u94C1\u7532", { hp: 200, def: 20 }),
  def("guard-zhen", "\u7532\u80C4", "\u73CD", "\u62A4\u5B97\u5B9D\u7532", { hp: 260, def: 26 }),
  def("bone-fan", "\u7075\u4F69", "\u51E1", "\u9AA8\u4F69", { hp: 40, spd: 3, crit: 2 }),
  def("jade-fan", "\u7075\u4F69", "\u7075", "\u7389\u4F69", { hp: 48, spd: 3, crit: 2 }),
  def("lingyu-ling", "\u7075\u4F69", "\u7075", "\u7075\u7389", { hp: 64, spd: 5, crit: 3 }),
  def("gather-ling", "\u7075\u4F69", "\u5B9D", "\u805A\u6C14\u4F69", { hp: 72, spd: 5, crit: 4 }),
  def("heart-bao", "\u7075\u4F69", "\u5B9D", "\u62A4\u5FC3\u4F69", { hp: 100, spd: 7, crit: 5 }),
  def("qingxiao-zhen", "\u7075\u4F69", "\u73CD", "\u9752\u9704\u4F69", { hp: 130, spd: 9, crit: 7 }),
  def("crit-fan", "\u6CD5\u5B9D", "\u51E1", "\u4F1A\u5FC3\u6728\u7B7E", { crit: 4, effect: "crit", effectValue: 4 }),
  def("shield-ling", "\u6CD5\u5B9D", "\u7075", "\u62A4\u5FC3\u94DC\u955C", { hp: 60, def: 4, effect: "shield", effectValue: 8 }),
  def("break-ling", "\u6CD5\u5B9D", "\u7075", "\u7834\u7532\u77ED\u9525", { atk: 8, effect: "break", effectValue: 8 }),
  def("heal-bao", "\u6CD5\u5B9D", "\u5B9D", "\u56DE\u6625\u836F\u58F6", { hp: 80, effect: "heal", effectValue: 12 }),
  def("spd-bao", "\u6CD5\u5B9D", "\u5B9D", "\u8FFD\u98CE\u94DC\u94C3", { spd: 8, effect: "spd", effectValue: 4 }),
  def("seal-zhen", "\u6CD5\u5B9D", "\u73CD", "\u9752\u9704\u5370", { hp: 80, crit: 4, effect: "shield", effectValue: 10 }),
  def("mat-fan", "\u6750\u6599", "\u51E1", "\u7384\u94C1\u5C51"),
  def("mat-ling", "\u6750\u6599", "\u7075", "\u7075\u7EB9\u7802"),
  def("mat-bao", "\u6750\u6599", "\u5B9D", "\u805A\u7075\u9AD3"),
  def("mat-zhen", "\u6750\u6599", "\u73CD", "\u6DEC\u5B9D\u9732")
];
var map = new Map(ITEM_DEFS.map((item) => [item.id, item]));
function itemDefOf(id) {
  const found = map.get(id);
  if (!found) throw new Error(`\u627E\u4E0D\u5230\u7269\u54C1\uFF1A${id}`);
  return found;
}
var MATERIAL_BY_QUALITY = {
  \u51E1: "mat-fan",
  \u7075: "mat-ling",
  \u5B9D: "mat-bao",
  \u73CD: "mat-zhen"
};
var QUALITY_INDEX = {
  \u51E1: 0,
  \u7075: 1,
  \u5B9D: 2,
  \u73CD: 3
};
var ENHANCE_MAX = 6;
var SLOT_KIND = {
  weapon: "\u5175\u5668",
  armor: "\u7532\u80C4",
  charm: "\u7075\u4F69",
  fabao: "\u6CD5\u5B9D"
};
var FABAO_EFFECT_TEXT = {
  crit: "\u989D\u5916\u63D0\u9AD8\u4F1A\u5FC3",
  shield: "\u5F00\u573A\u83B7\u5F97\u5C11\u91CF\u62A4\u76FE",
  break: "\u653B\u51FB\u9644\u5E26\u7834\u7532",
  heal: "\u6CBB\u7597\u4E0E\u56DE\u590D\u66F4\u6709\u6548",
  spd: "\u8EAB\u6CD5\u66F4\u8FC5\u6377"
};

// src/vendor/data/stages.ts
var STAGE_CHAPTERS = [
  { name: "\u5C71\u95E8\u521D\u95EE", band: "\u70BC\u6C14" },
  { name: "\u7AF9\u6D77\u98CE\u6CE2", band: "\u70BC\u6C14" },
  { name: "\u836F\u8C37\u95EE\u8BCA", band: "\u7B51\u57FA" },
  { name: "\u591C\u5F71\u4E34\u95E8", band: "\u7B51\u57FA" },
  { name: "\u5C71\u5916\u98CE\u96F7", band: "\u91D1\u4E39" },
  { name: "\u91D1\u4E39\u524D\u8DEF", band: "\u91D1\u4E39" }
];
function foe(name, templateId, rank, layer, scale, position, onField = true, extra = {}) {
  return { name, templateId, rank, layer, scale, position, onField, ...extra };
}
function prize(n, first) {
  if (n === 1) {
    return first ? { stones: 220, cultivation: 110, scrolls: 0, pills: 1, points: 0 } : { stones: 90, cultivation: 48, scrolls: 0, pills: 0, points: 0 };
  }
  const stones = first ? 200 + n * 16 : 80 + n * 6;
  const cultivation = first ? 100 + n * 8 : 42 + n * 3;
  let scrolls = 0;
  let pills = 0;
  if (first) {
    if (n >= 5 && n % 5 === 0) scrolls += 1;
    if (n >= 6 && n % 3 === 0) scrolls += 1;
    if (n >= 18) scrolls += 1;
    if (n >= 10 && n % 5 === 0) pills += 1;
    if (n >= 22 && n % 2 === 0) pills += 1;
    if (n === 30) {
      scrolls = 3;
      pills = 2;
    }
  } else if (n >= 15 && n % 5 === 0) {
    scrolls = 1;
    if (n >= 25) pills = 1;
  }
  return { stones, cultivation, scrolls, pills, points: 0 };
}
function drop(defId, chance, qty = 1) {
  return { defId, chance, qty };
}
function lootFor(n, first) {
  if (first) {
    const drops2 = [drop("mat-fan", n <= 10 ? 80 : 45, n >= 20 ? 2 : 1)];
    if (n >= 4 && n <= 12) drops2.push(drop("sword-fan", 35), drop("cloth-fan", 30), drop("bone-fan", 30));
    if (n >= 6) drops2.push(drop("crit-fan", n === 10 || n === 5 ? 40 : 18));
    if (n >= 8) drops2.push(drop("mat-ling", n % 5 === 0 ? 70 : 35));
    if (n >= 11 && n <= 20) drops2.push(drop("sword-ling", 28), drop("chain-ling", 24), drop("lingyu-ling", 24), drop("shield-ling", 18));
    if (n >= 15) drops2.push(drop("mat-bao", n % 5 === 0 ? 50 : 22), drop("break-ling", 16));
    if (n >= 18) drops2.push(drop("blade-bao", 18), drop("iron-bao", 16), drop("heal-bao", 14), drop("heart-bao", 14));
    if (n >= 22) drops2.push(drop("mat-zhen", n % 5 === 0 ? 40 : 16), drop("spd-bao", 14));
    if (n >= 26) drops2.push(drop("sword-zhen", 12), drop("guard-zhen", 12), drop("qingxiao-zhen", 10));
    if (n === 30) drops2.push(drop("seal-zhen", 80), drop("sword-zhen", 40), drop("mat-zhen", 100, 2));
    if (n % 5 === 0 && n !== 30) drops2.push(drop(n >= 25 ? "mat-zhen" : n >= 15 ? "mat-bao" : n >= 10 ? "mat-ling" : "mat-fan", 100, 2));
    return drops2;
  }
  const drops = [drop("mat-fan", n <= 12 ? 70 : 40, 1)];
  if (n >= 8) drops.push(drop("mat-ling", n % 5 === 0 ? 55 : 28));
  if (n >= 15) drops.push(drop("mat-bao", n % 5 === 0 ? 40 : 16));
  if (n >= 22) drops.push(drop("mat-zhen", n % 5 === 0 ? 28 : 10));
  if (n >= 12 && n % 5 === 0) drops.push(drop(n >= 20 ? "blade-ling" : "leather-fan", 18));
  if (n >= 25 && n % 5 === 0) drops.push(drop("spd-bao", 10));
  return drops;
}
function stage(index, chapter, id, name, intro, enemies) {
  return {
    id,
    name,
    intro,
    chapter: chapter.name,
    band: chapter.band,
    reward: prize(index, true),
    repeat: prize(index, false),
    drops: lootFor(index, true),
    repeatDrops: lootFor(index, false),
    enemies
  };
}
var c1 = STAGE_CHAPTERS[0];
var c2 = STAGE_CHAPTERS[1];
var c3 = STAGE_CHAPTERS[2];
var c4 = STAGE_CHAPTERS[3];
var c5 = STAGE_CHAPTERS[4];
var c6 = STAGE_CHAPTERS[5];
var STAGES = [
  stage(1, c1, "shanmen", "\u5C71\u95E8\u8BD5\u5251", "\u51E0\u4E2A\u8FC7\u8DEF\u7684\u6563\u4FEE\u5728\u5C71\u811A\u8BA8\u6559\uFF0C\u6B63\u597D\u62FF\u6765\u8BD5\u9635\u3002", [
    foe("\u5200\u5BA2\u718A\u5C71", "huo-lieshan", 0, 1, 0.7, 0),
    foe("\u706B\u72D0", "chiyan-luan", 0, 1, 0.68, 1),
    foe("\u6E38\u4FA0\u79E6\u6717", "ling-qingqiu", 0, 1, 0.7, 3),
    foe("\u91C7\u836F\u5973\u5C0F\u79BE", "su-wanqing", 0, 1, 0.68, 4)
  ]),
  stage(2, c1, "xiqu", "\u6EAA\u66F2\u8BBF\u5251", "\u5C71\u811A\u6EAA\u8FB9\u53C8\u6765\u4E86\u51E0\u4E2A\u8FC7\u8DEF\u7684\u5251\u5BA2\uFF0C\u60F3\u548C\u5C71\u95E8\u6BD4\u4E00\u62DB\u3002", [
    foe("\u6EAA\u8FB9\u5251\u5BA2", "shen-wuya", 0, 2, 0.76, 0),
    foe("\u9752\u9E7F\u5E7C\u5D3D", "qingwu-linglu", 0, 2, 0.74, 1),
    foe("\u884C\u8DEF\u5200\u5BA2", "huo-lieshan", 0, 2, 0.76, 3),
    foe("\u91C7\u836F\u7AE5", "bai-lu", 0, 2, 0.74, 4)
  ]),
  stage(3, c1, "linjian", "\u6797\u95F4\u95FB\u98CE", "\u5C71\u9053\u6797\u836B\u91CC\u6709\u4EBA\u62E6\u8DEF\uFF0C\u8BF4\u662F\u6765\u5BFB\u540D\u5E08\uFF0C\u51FA\u624B\u5374\u4E0D\u5BA2\u6C14\u3002", [
    foe("\u62E6\u8DEF\u5200\u536B", "tie-wushuang", 0, 3, 0.8, 0),
    foe("\u6797\u95F4\u706B\u72D0", "chiyan-luan", 0, 3, 0.78, 1),
    foe("\u5BFB\u5E08\u5251\u5F92", "ling-qingqiu", 0, 3, 0.82, 3),
    foe("\u6697\u54E8", "ye-wuhen", 0, 3, 0.8, 4),
    foe("\u968F\u884C\u836F\u7AE5", "su-wanqing", 0, 2, 0.76, 5)
  ]),
  stage(4, c1, "shiban", "\u77F3\u962A\u8F83\u6280", "\u9752\u77F3\u962A\u4E0A\u6446\u5F00\u4E86\u573A\u5B50\uFF0C\u6563\u4FEE\u56F4\u89C2\uFF0C\u6307\u540D\u8981\u8BD5\u9752\u9704\u7684\u9635\u6CD5\u3002", [
    foe("\u962A\u4E0A\u5200\u5BA2", "huo-lieshan", 0, 4, 0.84, 0),
    foe("\u5B88\u576A\u9F9F", "zhenyue-xuangui", 0, 3, 0.82, 1),
    foe("\u56F4\u89C2\u5251\u4FEE", "shen-wuya", 0, 4, 0.84, 2),
    foe("\u6BD4\u8BD5\u5251\u5BA2", "ling-qingqiu", 0, 4, 0.86, 3),
    foe("\u770B\u573A\u533B\u4FEE", "bai-lu", 0, 3, 0.8, 4)
  ]),
  stage(5, c1, "yunyan", "\u4E91\u5CA9\u5B88\u5173", "\u4E91\u5CA9\u9698\u53E3\u6709\u4E00\u4F19\u4FEE\u58EB\u5360\u9053\uFF0C\u6BD4\u524D\u9762\u7684\u66F4\u9F50\u6574\uFF0C\u662F\u70BC\u6C14\u8FD9\u4E00\u6BB5\u7684\u786C\u4ED7\u3002", [
    foe("\u9698\u53E3\u5200\u536B", "tie-wushuang", 0, 5, 0.9, 0),
    foe("\u5B88\u5173\u7384\u9F9F", "zhenyue-xuangui", 0, 5, 0.88, 1),
    foe("\u9698\u53E3\u91D1\u730A", "pojun-jinni", 0, 5, 0.88, 2),
    foe("\u5B88\u5173\u5251\u9996", "ling-qingqiu", 0, 5, 0.9, 3),
    foe("\u968F\u884C\u533B\u4FEE", "su-wanqing", 0, 5, 0.86, 4),
    foe("\u5D16\u540E\u6697\u54E8", "ye-wuhen", 0, 5, 0.88, 5)
  ]),
  stage(6, c2, "zhuhai", "\u7AF9\u6D77\u4F0F\u51FB", "\u7AF9\u6D77\u6DF1\u5904\u6709\u4E00\u4F19\u5200\u76D7\uFF0C\u524D\u540E\u90FD\u57CB\u4E86\u4EBA\u3002", [
    foe("\u7AF9\u76D7\u5200\u624B", "huo-lieshan", 0, 6, 0.88, 0),
    foe("\u7AF9\u76D7\u5934\u76EE", "tie-wushuang", 0, 6, 0.9, 1),
    foe("\u5B88\u5C71\u9F9F", "zhenyue-xuangui", 0, 6, 0.86, 2),
    foe("\u7AF9\u76D7\u5251\u5F92", "shen-wuya", 0, 6, 0.88, 3),
    foe("\u6C34\u5BE8\u86DF\u7AE5", "xuan-shui-jiao", 0, 6, 0.86, 4),
    foe("\u7AF9\u76D7\u6697\u54E8", "ye-wuhen", 0, 6, 0.88, 5)
  ]),
  stage(7, c2, "zhuying", "\u7AF9\u5F71\u8FFD\u5BC7", "\u7AF9\u76D7\u4F59\u515A\u6CBF\u6EAA\u9003\u7A9C\uFF0C\u8FD8\u5728\u6797\u6DF1\u5904\u8BBE\u4E86\u7ECA\u9A6C\u7D22\u3002", [
    foe("\u9003\u5BC7\u5200\u624B", "huo-lieshan", 0, 7, 0.9, 0),
    foe("\u6797\u4E2D\u6C34\u86DF", "xuan-shui-jiao", 0, 7, 0.9, 1),
    foe("\u7ECA\u7D22\u6697\u6869", "ye-wuhen", 0, 7, 0.92, 2, true, { strategy: "\u540E\u6392\u4F18\u5148" }),
    foe("\u4F59\u515A\u5251\u5F92", "shen-wuya", 0, 7, 0.9, 3),
    foe("\u968F\u884C\u836F\u4EBA", "bai-lu", 0, 6, 0.86, 4),
    foe("\u65AD\u540E\u5200\u536B", "tie-wushuang", 0, 7, 0.9, 5)
  ]),
  stage(8, c2, "jianquan", "\u6DA7\u6CC9\u4E89\u6E21", "\u5C71\u6DA7\u6E21\u53E3\u88AB\u4E00\u5E2E\u6C34\u4FEE\u5360\u4E86\uFF0C\u8981\u8FC7\u5BF9\u5CB8\u53EA\u80FD\u5148\u8FC7\u8FD9\u4E00\u9635\u3002", [
    foe("\u6E21\u53E3\u5200\u536B", "tie-wushuang", 0, 8, 0.92, 0),
    foe("\u5B88\u6E21\u6C34\u86DF", "xuan-shui-jiao", 0, 8, 0.94, 1),
    foe("\u6CC9\u8FB9\u7075\u9E7F", "qingwu-linglu", 0, 7, 0.9, 2),
    foe("\u6C34\u4FEE\u5251\u5BA2", "ling-qingqiu", 0, 8, 0.94, 3),
    foe("\u6E21\u53E3\u533B\u4FEE", "su-wanqing", 0, 8, 0.9, 4),
    foe("\u5BF9\u5CB8\u6697\u9999", "liu-anxiang", 0, 7, 0.9, 5)
  ]),
  stage(9, c2, "muyuan", "\u66AE\u733F\u557C\u8C37", "\u8C37\u4E2D\u733F\u557C\u4E0D\u65AD\uFF0C\u6709\u4EBA\u501F\u7740\u66AE\u8272\u57CB\u4F0F\u5728\u4E24\u4FA7\u5D16\u4E0A\u3002", [
    foe("\u8C37\u53E3\u5200\u536B", "huo-lieshan", 0, 8, 0.94, 0),
    foe("\u5D16\u4E0B\u7384\u9F9F", "zhenyue-xuangui", 0, 8, 0.94, 1),
    foe("\u66AE\u8272\u523A\u5BA2", "ye-wuhen", 0, 9, 0.96, 2, true, { strategy: "\u540E\u6392\u4F18\u5148", sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408" }),
    foe("\u8C37\u4E2D\u5251\u4FEE", "shen-wuya", 0, 8, 0.94, 3),
    foe("\u5D16\u4E0A\u9999\u4F7F", "liu-anxiang", 0, 8, 0.94, 4),
    foe("\u968F\u884C\u706B\u9E3E", "chiyan-luan", 0, 8, 0.92, 5)
  ]),
  stage(10, c2, "qingtan", "\u6E05\u6F6D\u8BD5\u950B", "\u6E05\u6F6D\u8FB9\u6709\u70BC\u6C14\u9AD8\u5CF0\u7684\u5BA2\u4FEE\u7EA6\u6218\uFF0C\u60F3\u5728\u5165\u7B51\u57FA\u524D\u518D\u8F83\u4E00\u6B21\u3002", [
    foe("\u6F6D\u8FB9\u5200\u536B", "tie-wushuang", 0, 9, 1, 0),
    foe("\u5B88\u6F6D\u91D1\u730A", "pojun-jinni", 0, 9, 0.98, 1),
    foe("\u6E05\u6F6D\u7384\u9F9F", "zhenyue-xuangui", 0, 9, 0.98, 2),
    foe("\u5BA2\u4FEE\u5251\u9996", "ling-qingqiu", 0, 9, 1.02, 3),
    foe("\u968F\u884C\u533B\u4FEE", "su-wanqing", 0, 9, 0.96, 4),
    foe("\u6F6D\u540E\u5F71\u5BA2", "ye-wuhen", 0, 9, 0.98, 5),
    foe("\u66FF\u8865\u5200\u5BA2", "huo-lieshan", 0, 8, 0.92, 6, false)
  ]),
  stage(11, c3, "jichu", "\u7B51\u57FA\u521D\u9047", "\u5C71\u5916\u6765\u4E86\u7B51\u57FA\u5883\u7684\u884C\u5546\u62A4\u536B\uFF0C\u53E3\u6C14\u5F88\u5927\uFF0C\u9635\u6CD5\u4E5F\u539A\u4E86\u3002", [
    foe("\u5546\u961F\u5200\u536B", "tie-wushuang", 1, 1, 0.88, 0),
    foe("\u62A4\u8D27\u8F66", "zhenyue-xuangui", 1, 1, 0.86, 1),
    foe("\u884C\u5546\u5251\u5BA2", "shen-wuya", 1, 1, 0.88, 2),
    foe("\u62A4\u536B\u5934\u9886", "ling-qingqiu", 1, 1, 0.9, 3),
    foe("\u968F\u961F\u533B\u4FEE", "bai-lu", 1, 1, 0.86, 4),
    foe("\u62BC\u8FD0\u91D1\u730A", "pojun-jinni", 1, 1, 0.88, 5)
  ]),
  stage(12, c3, "yaogu", "\u836F\u8C37\u6765\u8BD5", "\u767E\u8349\u533B\u8C37\u7684\u4EBA\u4E0A\u95E8\u5207\u78CB\uFF0C\u6CBB\u7597\u62D6\u5F97\u5F88\u957F\u3002", [
    foe("\u62A4\u8C37\u5200\u536B", "tie-wushuang", 1, 2, 0.9, 0),
    foe("\u9752\u9E7F", "qingwu-linglu", 1, 2, 0.88, 1),
    foe("\u62A4\u8C37\u5200\u536B\u4E59", "huo-lieshan", 1, 2, 0.88, 2),
    foe("\u5251\u5BA2\u6797\u758F", "ling-qingqiu", 1, 3, 0.92, 3),
    foe("\u836F\u7AE5\u82CF\u8605", "su-wanqing", 1, 2, 0.9, 4),
    foe("\u836F\u7AE5\u767D\u828D", "bai-lu", 1, 2, 0.88, 5),
    foe("\u5DE1\u5C71\u4EBA", "shen-wuya", 1, 2, 0.86, 6, false, { sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210" })
  ]),
  stage(13, c3, "yaolu", "\u836F\u9732\u8FF7\u5F84", "\u8C37\u4E2D\u836F\u96FE\u5F25\u6F2B\uFF0C\u533B\u4FEE\u5E76\u4E0D\u6025\u7740\u5206\u80DC\u8D1F\uFF0C\u53EA\u628A\u4EBA\u8017\u5728\u8DEF\u4E0A\u3002", [
    foe("\u96FE\u4E2D\u5200\u536B", "tie-wushuang", 1, 3, 0.92, 0),
    foe("\u836F\u8C37\u9752\u9E7F", "qingwu-linglu", 1, 3, 0.92, 1),
    foe("\u96FE\u4E2D\u6C34\u86DF", "xuan-shui-jiao", 1, 3, 0.9, 2),
    foe("\u8C37\u4E2D\u6E38\u533B", "su-wanqing", 1, 3, 0.94, 3),
    foe("\u836F\u96FE\u7AE5\u5B50", "bai-lu", 1, 3, 0.92, 4),
    foe("\u5B88\u5F84\u5251\u4FEE", "shen-wuya", 1, 3, 0.9, 5)
  ]),
  stage(14, c3, "caolu", "\u8349\u5E90\u95EE\u8BCA", "\u4E00\u95F4\u8349\u5E90\u91CC\u5750\u7740\u8C37\u5916\u6E38\u533B\uFF0C\u8BF4\u662F\u6765\u9001\u836F\uFF0C\u5F00\u573A\u5374\u5148\u8BD5\u5251\u3002", [
    foe("\u5E90\u5916\u5200\u536B", "huo-lieshan", 1, 4, 0.94, 0),
    foe("\u5B88\u5E90\u7384\u9F9F", "zhenyue-xuangui", 1, 4, 0.94, 1),
    foe("\u5E90\u8FB9\u7075\u9E7F", "qingwu-linglu", 1, 4, 0.92, 2),
    foe("\u6E38\u533B\u5148\u751F", "su-wanqing", 1, 4, 0.96, 3),
    foe("\u9001\u836F\u7AE5\u5B50", "bai-lu", 1, 4, 0.94, 4),
    foe("\u966A\u8BCA\u5251\u5BA2", "ling-qingqiu", 1, 4, 0.94, 5)
  ]),
  stage(15, c3, "gukou", "\u8C37\u53E3\u4F1A\u9635", "\u836F\u8C37\u8C37\u53E3\u6392\u5F00\u5B8C\u6574\u9635\u6CD5\uFF0C\u7B51\u57FA\u4E2D\u6BB5\u8FD9\u4E00\u4ED7\u4E0D\u80FD\u786C\u95EF\u3002", [
    foe("\u8C37\u53E3\u5200\u536B", "tie-wushuang", 1, 5, 0.98, 0),
    foe("\u8C37\u53E3\u7384\u9F9F", "zhenyue-xuangui", 1, 5, 0.96, 1),
    foe("\u8C37\u53E3\u9752\u9E7F", "qingwu-linglu", 1, 5, 0.96, 2),
    foe("\u4F1A\u9635\u5251\u9996", "ling-qingqiu", 1, 5, 1, 3),
    foe("\u8C37\u53E3\u4E3B\u8BCA", "su-wanqing", 1, 5, 0.98, 4),
    foe("\u8C37\u53E3\u836F\u7AE5", "bai-lu", 1, 5, 0.96, 5),
    foe("\u66FF\u8865\u5200\u536B", "huo-lieshan", 1, 4, 0.9, 6, false)
  ]),
  stage(16, c4, "yewu", "\u591C\u96FE\u4E34\u6EAA", "\u6EAA\u4E0A\u8D77\u4E86\u591C\u96FE\uFF0C\u5BF9\u5CB8\u4EBA\u5F71\u7EF0\u7EF0\uFF0C\u6B65\u6CD5\u5374\u4E0D\u89C1\u4E8E\u5C18\u3002", [
    foe("\u96FE\u5CB8\u5200\u536B", "tie-wushuang", 1, 6, 0.96, 0),
    foe("\u6EAA\u4E2D\u6C34\u86DF", "xuan-shui-jiao", 1, 6, 0.96, 1),
    foe("\u96FE\u4E2D\u9999\u4F7F", "liu-anxiang", 1, 6, 0.98, 2),
    foe("\u5BF9\u5CB8\u5F71\u5BA2", "ye-wuhen", 1, 6, 0.98, 3, true, { strategy: "\u540E\u6392\u4F18\u5148" }),
    foe("\u968F\u884C\u5251\u4FEE", "shen-wuya", 1, 6, 0.96, 4),
    foe("\u96FE\u540E\u5200\u5BA2", "huo-lieshan", 1, 6, 0.94, 5)
  ]),
  stage(17, c4, "anqiao", "\u6697\u6865\u4F0F\u9999", "\u5C71\u95E8\u65E7\u6865\u4E0A\u6709\u4EBA\u9057\u4E0B\u9999\u56CA\uFF0C\u8D70\u8FD1\u624D\u53D1\u73B0\u524D\u540E\u90FD\u662F\u5F71\u536B\u3002", [
    foe("\u6865\u5934\u94C1\u9762", "tie-wushuang", 1, 7, 0.98, 0),
    foe("\u6865\u4E0B\u6C34\u5F71", "xuan-shui-jiao", 1, 7, 0.98, 1),
    foe("\u9057\u9999\u4F7F", "liu-anxiang", 1, 7, 1, 2),
    foe("\u6865\u4E0A\u523A\u5BA2", "ye-wuhen", 1, 7, 1, 3, true, { strategy: "\u540E\u6392\u4F18\u5148", sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408" }),
    foe("\u6697\u9999\u526F\u4F7F", "liu-anxiang", 1, 7, 0.98, 4),
    foe("\u6865\u5C3E\u5200\u5F71", "huo-lieshan", 1, 7, 0.96, 5)
  ]),
  stage(18, c4, "yexi", "\u591C\u63A2\u65E0\u5F71", "\u591C\u91CC\u6709\u4EBA\u6478\u4E0A\u5C71\u95E8\uFF0C\u8EAB\u6CD5\u90AA\uFF0C\u9999\u4E5F\u90AA\u3002", [
    foe("\u5F71\u536B\u94C1\u9762", "tie-wushuang", 1, 7, 1, 0),
    foe("\u6C34\u5F71", "xuan-shui-jiao", 1, 8, 0.98, 1),
    foe("\u9999\u5F71", "liu-anxiang", 1, 8, 1, 2),
    foe("\u591C\u523A\u5BA2", "ye-wuhen", 1, 8, 1.04, 3, true, { strategy: "\u540E\u6392\u4F18\u5148", sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408" }),
    foe("\u6697\u9999\u4F7F", "liu-anxiang", 1, 8, 1, 4),
    foe("\u5200\u5F71", "huo-lieshan", 1, 7, 0.98, 5),
    foe("\u6697\u6869", "ye-wuhen", 1, 7, 0.96, 6, false, { sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210" })
  ]),
  stage(19, c4, "yingbi", "\u5F71\u58C1\u6B8B\u9999", "\u591C\u63A2\u4E4B\u540E\uFF0C\u6B8B\u9999\u672A\u6563\uFF0C\u8FD8\u6709\u4EBA\u8D34\u7740\u5F71\u58C1\u4E0D\u80AF\u8D70\u3002", [
    foe("\u58C1\u4E0B\u5200\u536B", "tie-wushuang", 1, 8, 1, 0),
    foe("\u6B8B\u9999\u6C34\u86DF", "xuan-shui-jiao", 1, 8, 1, 1),
    foe("\u58C1\u540E\u9999\u4F7F", "liu-anxiang", 1, 8, 1.02, 2),
    foe("\u4E0D\u80AF\u8D70\u7684\u5F71", "ye-wuhen", 1, 8, 1.02, 3, true, { strategy: "\u540E\u6392\u4F18\u5148" }),
    foe("\u58C1\u95F4\u5251\u5BA2", "shen-wuya", 1, 8, 1, 4),
    foe("\u65AD\u540E\u5200\u5F71", "huo-lieshan", 1, 8, 0.98, 5)
  ]),
  stage(20, c4, "xianyue", "\u5F26\u6708\u5C01\u95E8", "\u5F26\u6708\u5F53\u7A7A\uFF0C\u4E00\u961F\u7B51\u57FA\u9AD8\u5CF0\u7684\u5F71\u4FEE\u628A\u5C71\u95E8\u5C01\u4E86\u534A\u5BBF\u3002", [
    foe("\u5C01\u95E8\u94C1\u536B", "tie-wushuang", 1, 9, 1.04, 0),
    foe("\u6708\u4E0B\u6C34\u86DF", "xuan-shui-jiao", 1, 9, 1.02, 1),
    foe("\u5F26\u6708\u9999\u4F7F", "liu-anxiang", 1, 9, 1.04, 2),
    foe("\u5C01\u95E8\u523A\u5BA2", "ye-wuhen", 1, 9, 1.06, 3, true, { strategy: "\u540E\u6392\u4F18\u5148", sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408" }),
    foe("\u6708\u4E0B\u5251\u4FEE", "shen-wuya", 1, 9, 1.02, 4),
    foe("\u5C01\u95E8\u5200\u536B", "huo-lieshan", 1, 9, 1.02, 5),
    foe("\u66FF\u8865\u5F71\u536B", "ye-wuhen", 1, 8, 0.96, 6, false),
    foe("\u66FF\u8865\u533B\u4FEE", "bai-lu", 1, 8, 0.96, 7, false)
  ]),
  stage(21, c5, "shanwai", "\u5C71\u5916\u98CE\u8D77", "\u5C71\u5916\u7A81\u7136\u6765\u4E86\u91D1\u4E39\u5883\u7684\u65A5\u5019\uFF0C\u8BF4\u53EA\u662F\u8DEF\u8FC7\uFF0C\u9635\u52BF\u5374\u4E0D\u50CF\u8DEF\u8FC7\u3002", [
    foe("\u65A5\u5019\u5200\u536B", "tie-wushuang", 2, 1, 0.9, 0),
    foe("\u65A5\u5019\u7384\u9F9F", "zhenyue-xuangui", 2, 1, 0.88, 1),
    foe("\u65A5\u5019\u706B\u9E3E", "chiyan-luan", 2, 1, 0.9, 2),
    foe("\u65A5\u5019\u5251\u4FEE", "ling-qingqiu", 2, 1, 0.92, 3),
    foe("\u968F\u884C\u533B\u4FEE", "su-wanqing", 2, 1, 0.88, 4),
    foe("\u65A5\u5019\u91D1\u730A", "pojun-jinni", 2, 1, 0.9, 5)
  ]),
  stage(22, c5, "fengmen", "\u98CE\u95E8\u8FC7\u5BA2", "\u98CE\u95E8\u5CAD\u4E0A\u8FC7\u5BA2\u4E0D\u505C\uFF0C\u8FD9\u4E00\u4F19\u91D1\u4E39\u4FEE\u58EB\u5374\u505C\u4E0B\u6765\u8981\u8FC7\u51E0\u62DB\u3002", [
    foe("\u5CAD\u4E0A\u5200\u536B", "huo-lieshan", 2, 2, 0.92, 0),
    foe("\u98CE\u95E8\u7384\u9F9F", "zhenyue-xuangui", 2, 2, 0.92, 1),
    foe("\u8FC7\u5BA2\u5251\u4FEE", "shen-wuya", 2, 2, 0.94, 2),
    foe("\u505C\u6B65\u5251\u9996", "ling-qingqiu", 2, 2, 0.94, 3),
    foe("\u968F\u884C\u836F\u4FEE", "bai-lu", 2, 2, 0.9, 4),
    foe("\u5CAD\u4E0A\u91D1\u730A", "pojun-jinni", 2, 2, 0.92, 5)
  ]),
  stage(23, c5, "chitang", "\u8D64\u5858\u843D\u9E3E", "\u8D64\u5858\u4E0A\u7A7A\u6709\u706B\u9E3E\u76D8\u65CB\uFF0C\u5858\u8FB9\u5200\u536B\u4E5F\u4E0D\u8BA9\u4EBA\u9760\u8FD1\u3002", [
    foe("\u5858\u8FB9\u5200\u536B", "tie-wushuang", 2, 3, 0.94, 0),
    foe("\u8D64\u5858\u706B\u9E3E", "chiyan-luan", 2, 3, 0.96, 1),
    foe("\u5858\u4E2D\u91D1\u730A", "pojun-jinni", 2, 3, 0.94, 2),
    foe("\u5B88\u5858\u5251\u5BA2", "ling-qingqiu", 2, 3, 0.96, 3),
    foe("\u5858\u8FB9\u533B\u4FEE", "su-wanqing", 2, 3, 0.92, 4),
    foe("\u5BF9\u5CB8\u5200\u5BA2", "huo-lieshan", 2, 3, 0.94, 5)
  ]),
  stage(24, c5, "tieqiao", "\u94C1\u6865\u6A2A\u6C5F", "\u6C5F\u4E0A\u94C1\u6865\u53EA\u5BB9\u4E00\u9635\u901A\u8FC7\uFF0C\u5BF9\u5CB8\u5200\u7532\u6210\u5217\uFF0C\u8981\u786C\u95EF\u5C31\u5F97\u5148\u7834\u6865\u5934\u3002", [
    foe("\u6865\u5934\u5200\u536B", "tie-wushuang", 2, 4, 0.96, 0),
    foe("\u9547\u6865\u7384\u9F9F", "zhenyue-xuangui", 2, 4, 0.96, 1),
    foe("\u6865\u4E0A\u91D1\u730A", "pojun-jinni", 2, 4, 0.96, 2),
    foe("\u5BF9\u5CB8\u5251\u9996", "ling-qingqiu", 2, 4, 0.98, 3),
    foe("\u6865\u5C3E\u533B\u4FEE", "su-wanqing", 2, 4, 0.94, 4),
    foe("\u6C5F\u4E0A\u6C34\u86DF", "xuan-shui-jiao", 2, 4, 0.94, 5),
    foe("\u66FF\u8865\u5200\u7532", "huo-lieshan", 2, 3, 0.9, 6, false)
  ]),
  stage(25, c5, "leipo", "\u96F7\u5761\u5BF9\u5792", "\u96F7\u5761\u4E0A\u91D1\u4E39\u4E2D\u6BB5\u7684\u961F\u4F0D\u6446\u5F00\u5BF9\u5792\uFF0C\u8FD9\u4E00\u4ED7\u8981\u8BA4\u771F\u517B\u6210\u518D\u4E0A\u3002", [
    foe("\u5761\u524D\u5200\u536B", "tie-wushuang", 2, 5, 1, 0),
    foe("\u9547\u5761\u7384\u9F9F", "zhenyue-xuangui", 2, 5, 0.98, 1),
    foe("\u96F7\u5761\u706B\u9E3E", "chiyan-luan", 2, 5, 1, 2),
    foe("\u5BF9\u5792\u5251\u9996", "ling-qingqiu", 2, 5, 1.02, 3),
    foe("\u5761\u540E\u533B\u4FEE", "su-wanqing", 2, 5, 0.98, 4),
    foe("\u7834\u9635\u91D1\u730A", "pojun-jinni", 2, 5, 1, 5),
    foe("\u66FF\u8865\u5F71\u5BA2", "ye-wuhen", 2, 4, 0.94, 6, false),
    foe("\u66FF\u8865\u7075\u9E7F", "qingwu-linglu", 2, 4, 0.94, 7, false)
  ]),
  stage(26, c6, "wuyun", "\u4E4C\u4E91\u538B\u5CAD", "\u4E4C\u4E91\u538B\u5728\u9752\u9704\u540E\u5C71\uFF0C\u5CAD\u4E0A\u6709\u4EBA\u7ED3\u9635\u7EC3\u624B\uFF0C\u5E76\u4E0D\u56DE\u907F\u6765\u8005\u3002", [
    foe("\u5CAD\u4E0A\u5200\u536B", "tie-wushuang", 2, 6, 1.02, 0),
    foe("\u4E91\u4E2D\u7384\u9F9F", "zhenyue-xuangui", 2, 6, 1, 1),
    foe("\u538B\u5CAD\u706B\u9E3E", "chiyan-luan", 2, 6, 1.02, 2),
    foe("\u7EC3\u9635\u5251\u4FEE", "shen-wuya", 2, 6, 1.02, 3),
    foe("\u5CAD\u4E0A\u533B\u4FEE", "bai-lu", 2, 6, 0.98, 4),
    foe("\u4E91\u4E2D\u91D1\u730A", "pojun-jinni", 2, 6, 1.02, 5),
    foe("\u66FF\u8865\u523A\u5BA2", "ye-wuhen", 2, 5, 0.96, 6, false)
  ]),
  stage(27, c6, "hanquan", "\u5BD2\u6CC9\u95EE\u5FC3", "\u5BD2\u6CC9\u8FB9\u6709\u91D1\u4E39\u5251\u4FEE\u5750\u5173\uFF0C\u89C1\u6709\u4EBA\u6765\uFF0C\u4FBF\u8D77\u8EAB\u95EE\u8FD9\u4E00\u5251\u3002", [
    foe("\u6CC9\u8FB9\u5200\u536B", "huo-lieshan", 2, 7, 1.02, 0),
    foe("\u5B88\u6CC9\u7384\u9F9F", "zhenyue-xuangui", 2, 7, 1.02, 1),
    foe("\u5BD2\u6CC9\u91D1\u730A", "pojun-jinni", 2, 7, 1.04, 2),
    foe("\u95EE\u5FC3\u5251\u4FEE", "ling-qingqiu", 2, 7, 1.04, 3),
    foe("\u65C1\u89C2\u533B\u4FEE", "su-wanqing", 2, 7, 1, 4),
    foe("\u6CC9\u540E\u5251\u5BA2", "shen-wuya", 2, 7, 1.02, 5),
    foe("\u66FF\u8865\u706B\u9E3E", "chiyan-luan", 2, 6, 0.98, 6, false)
  ]),
  stage(28, c6, "shiku", "\u77F3\u7A9F\u4F0F\u7532", "\u540E\u5C71\u77F3\u7A9F\u91CC\u85CF\u7740\u4E00\u961F\u7532\u58EB\u548C\u7075\u517D\uFF0C\u51FA\u53E3\u53EA\u6709\u4E00\u6761\u7A84\u9053\u3002", [
    foe("\u7A9F\u53E3\u5200\u7532", "tie-wushuang", 2, 8, 1.04, 0),
    foe("\u9547\u7A9F\u7384\u9F9F", "zhenyue-xuangui", 2, 8, 1.04, 1),
    foe("\u7A9F\u4E2D\u91D1\u730A", "pojun-jinni", 2, 8, 1.04, 2),
    foe("\u4F0F\u7532\u5251\u9996", "ling-qingqiu", 2, 8, 1.06, 3),
    foe("\u7A9F\u4E2D\u533B\u4FEE", "su-wanqing", 2, 8, 1.02, 4),
    foe("\u7A84\u9053\u5F71\u5BA2", "ye-wuhen", 2, 8, 1.04, 5, true, { strategy: "\u540E\u6392\u4F18\u5148" }),
    foe("\u66FF\u8865\u5200\u536B", "huo-lieshan", 2, 7, 0.98, 6, false),
    foe("\u66FF\u8865\u7075\u9E7F", "qingwu-linglu", 2, 7, 0.98, 7, false)
  ]),
  stage(29, c6, "xingyuan", "\u661F\u57A3\u591C\u9635", "\u661F\u57A3\u53F0\u4E0B\u591C\u9635\u5DF2\u6210\uFF0C\u91D1\u4E39\u5883\u7684\u4EBA\u5728\u6B64\u5019\u5C71\u95E8\u6700\u540E\u4E00\u8BD5\u3002", [
    foe("\u53F0\u4E0B\u5200\u536B", "tie-wushuang", 2, 8, 1.06, 0),
    foe("\u661F\u57A3\u7384\u9F9F", "zhenyue-xuangui", 2, 8, 1.04, 1),
    foe("\u591C\u9635\u706B\u9E3E", "chiyan-luan", 2, 9, 1.06, 2),
    foe("\u5019\u9635\u5251\u9996", "ling-qingqiu", 2, 9, 1.06, 3),
    foe("\u53F0\u4E0B\u533B\u4FEE", "su-wanqing", 2, 8, 1.04, 4),
    foe("\u591C\u9635\u5F71\u5BA2", "ye-wuhen", 2, 9, 1.06, 5),
    foe("\u66FF\u8865\u91D1\u730A", "pojun-jinni", 2, 8, 1, 6, false),
    foe("\u66FF\u8865\u6C34\u86DF", "xuan-shui-jiao", 2, 8, 1, 7, false)
  ]),
  stage(30, c6, "jindan", "\u91D1\u4E39\u524D\u54E8", "\u91D1\u4E39\u5883\u7684\u524D\u54E8\u505C\u5728\u5C71\u5916\uFF0C\u516D\u4EBA\u6210\u9635\uFF0C\u8FD8\u6709\u66FF\u8865\u3002", [
    foe("\u524D\u54E8\u5200\u536B", "tie-wushuang", 2, 9, 1.06, 0),
    foe("\u524D\u54E8\u7384\u9F9F", "zhenyue-xuangui", 2, 9, 1.04, 1),
    foe("\u524D\u54E8\u706B\u9E3E", "chiyan-luan", 2, 9, 1.06, 2),
    foe("\u524D\u54E8\u5251\u9996", "ling-qingqiu", 2, 9, 1.08, 3),
    foe("\u524D\u54E8\u533B\u4FEE", "su-wanqing", 2, 9, 1.04, 4),
    foe("\u524D\u54E8\u5F71\u5BA2", "ye-wuhen", 2, 9, 1.06, 5),
    foe("\u524D\u54E8\u91D1\u730A", "pojun-jinni", 2, 8, 1.02, 6, false),
    foe("\u524D\u54E8\u7075\u9E7F", "qingwu-linglu", 2, 8, 1.02, 7, false)
  ])
];

// src/vendor/data.ts
function skill(init) {
  var _a5, _b2, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _A, _B;
  const heal = (_a5 = init.heal) != null ? _a5 : false;
  const shield = (_b2 = init.shield) != null ? _b2 : false;
  const passive = (_c = init.passive) != null ? _c : null;
  const damage = (_d = init.damage) != null ? _d : !passive && !heal && !shield;
  return {
    id: init.id,
    name: init.name,
    slot: init.slot,
    desc: init.desc,
    cost: (_e = init.cost) != null ? _e : 0,
    cooldown: (_f = init.cooldown) != null ? _f : 0,
    gate: (_g = init.gate) != null ? _g : "always",
    target: (_h = init.target) != null ? _h : "enemy",
    ratio: (_i = init.ratio) != null ? _i : 1,
    hits: (_j = init.hits) != null ? _j : 1,
    scale: (_k = init.scale) != null ? _k : "atk",
    heal,
    shield,
    shieldSelf: (_l = init.shieldSelf) != null ? _l : false,
    shieldRatio: (_n = (_m = init.shieldRatio) != null ? _m : init.ratio) != null ? _n : 1,
    damage,
    armorBreak: (_o = init.armorBreak) != null ? _o : 0,
    stunChance: (_p = init.stunChance) != null ? _p : 0,
    stunTurns: (_q = init.stunTurns) != null ? _q : 0,
    slowPct: (_r = init.slowPct) != null ? _r : 0,
    slowTurns: (_s = init.slowTurns) != null ? _s : 0,
    taunt: (_t = init.taunt) != null ? _t : 0,
    atkBuff: (_u = init.atkBuff) != null ? _u : 0,
    buffTurns: (_v = init.buffTurns) != null ? _v : 0,
    cleanse: (_w = init.cleanse) != null ? _w : false,
    splash: (_x = init.splash) != null ? _x : 0,
    shatterShield: (_y = init.shatterShield) != null ? _y : false,
    burnRatio: (_z = init.burnRatio) != null ? _z : 0,
    critAdd: (_A = init.critAdd) != null ? _A : 0,
    silenceTurns: (_B = init.silenceTurns) != null ? _B : 0,
    passive
  };
}
function unit(base) {
  const usable = base.skills.filter((item) => item.slot !== "passive");
  const ultimate = usable.find((item) => item.slot === "ultimate");
  const active2 = usable.find((item) => item.slot === "active");
  const basic = usable.find((item) => item.slot === "basic");
  const priority = [ultimate, active2, basic].filter((item) => Boolean(item)).map((item) => item.id);
  return { ...base, priority };
}
var ling = unit({
  id: "ling-qingqiu",
  name: "\u51CC\u6E05\u79CB",
  kind: "disciple",
  sect: "\u9752\u950B\u5251\u95E8",
  title: "\u95EE\u5251",
  blurb: "\u5251\u610F\u6E05\u5BD2\uFF0C\u4E13\u7834\u4E00\u4EBA\u3002\u51FA\u624B\u4E0D\u591A\uFF0C\u5200\u5200\u95EE\u8981\u5BB3\u3002",
  hp: 920,
  atk: 150,
  def: 42,
  spd: 112,
  crit: 22,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "ling-basic", name: "\u9752\u950B\u65A9", slot: "basic", desc: "\u5BF9\u4E00\u540D\u654C\u4EBA\u6325\u51FA\u4E00\u5251\u3002", ratio: 1 }),
    skill({
      id: "ling-active",
      name: "\u8FDE\u950B",
      slot: "active",
      desc: "\u4E24\u5251\u8FDE\u51FA\uFF0C\u4E13\u6253\u540C\u4E00\u4EBA\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 0.78,
      hits: 2
    }),
    skill({
      id: "ling-ult",
      name: "\u95EE\u5251\u5F0F",
      slot: "ultimate",
      desc: "\u503E\u529B\u4E00\u5251\uFF0C\u66F4\u5BB9\u6613\u6253\u51FA\u4F1A\u5FC3\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 2.35,
      critAdd: 28
    }),
    skill({ id: "ling-passive", name: "\u5251\u5FC3\u901A\u660E", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit12" })
  ]
});
var shen = unit({
  id: "shen-wuya",
  name: "\u6C88\u65E0\u6DAF",
  kind: "disciple",
  sect: "\u9752\u950B\u5251\u95E8",
  title: "\u6E38\u950B",
  blurb: "\u5251\u8D70\u504F\u950B\uFF0C\u5148\u6495\u5F00\u9632\u5FA1\uFF0C\u518D\u9001\u51FA\u957F\u8679\u4E00\u5251\u3002",
  hp: 880,
  atk: 158,
  def: 38,
  spd: 108,
  crit: 18,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "shen-basic", name: "\u70B9\u950B", slot: "basic", desc: "\u70B9\u5411\u7834\u7EFD\u7684\u4E00\u523A\u3002", ratio: 1.05 }),
    skill({
      id: "shen-active",
      name: "\u7834\u7EFD",
      slot: "active",
      desc: "\u523A\u7A7F\u62A4\u8EAB\u6C14\u52B2\uFF0C\u964D\u4F4E\u9632\u5FA1\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.25,
      armorBreak: 30
    }),
    skill({
      id: "shen-ult",
      name: "\u4E00\u5251\u5343\u91CC",
      slot: "ultimate",
      desc: "\u6781\u8FDC\u7684\u4E00\u5251\uFF0C\u4F24\u5BB3\u5F88\u9AD8\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 2.55
    }),
    skill({ id: "shen-passive", name: "\u950B\u9510", slot: "passive", desc: "\u653B\u51FB\u63D0\u9AD8\u3002", passive: "atk10" })
  ]
});
var tie = unit({
  id: "tie-wushuang",
  name: "\u94C1\u65E0\u53CC",
  kind: "disciple",
  sect: "\u94C1\u8863\u5200\u76DF",
  title: "\u9547\u5CB3",
  blurb: "\u5200\u80CC\u539A\u91CD\uFF0C\u4EBA\u6BD4\u5200\u66F4\u96BE\u64BC\u3002\u4E13\u66FF\u540C\u95E8\u625B\u4F24\u3002",
  hp: 1560,
  atk: 76,
  def: 102,
  spd: 70,
  crit: 6,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "tie-basic", name: "\u5200\u80CC", slot: "basic", desc: "\u4EE5\u5200\u80CC\u7838\u4EBA\uFF0C\u4F24\u5BB3\u504F\u4F4E\u3002", ratio: 0.82 }),
    skill({
      id: "tie-active",
      name: "\u94C1\u58C1",
      slot: "active",
      desc: "\u4E3A\u81EA\u5DF1\u52A0\u4E0A\u539A\u76FE\uFF0C\u5E76\u5F3A\u8FEB\u654C\u4EBA\u653B\u51FB\u81EA\u5DF1\u3002",
      cost: 60,
      cooldown: 2,
      target: "self",
      scale: "def",
      ratio: 1.7,
      shield: true,
      taunt: 2
    }),
    skill({
      id: "tie-ult",
      name: "\u6A2A\u5200\u7ACB",
      slot: "ultimate",
      desc: "\u6A2A\u5200\u62A4\u4F4F\u5168\u961F\uFF0C\u81EA\u5DF1\u7EE7\u7EED\u5632\u8BBD\u3002",
      cost: 100,
      cooldown: 3,
      target: "allies",
      scale: "def",
      ratio: 0.85,
      shield: true,
      taunt: 2
    }),
    skill({ id: "tie-passive", name: "\u539A\u571F", slot: "passive", desc: "\u9632\u5FA1\u63D0\u9AD8\u3002", passive: "def18" })
  ]
});
var huo = unit({
  id: "huo-lieshan",
  name: "\u970D\u70C8\u5C71",
  kind: "disciple",
  sect: "\u94C1\u8863\u5200\u76DF",
  title: "\u88C2\u5C71",
  blurb: "\u5200\u52BF\u5982\u5C71\u5D29\uFF0C\u8D8A\u662F\u53D7\u4F24\u8D8A\u72E0\u3002\u80FD\u538B\u4F4F\u6574\u6392\u654C\u4EBA\u3002",
  hp: 1280,
  atk: 122,
  def: 72,
  spd: 84,
  crit: 10,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "huo-basic", name: "\u5288\u5C71", slot: "basic", desc: "\u6C89\u91CD\u7684\u4E00\u5200\u3002", ratio: 1.05 }),
    skill({
      id: "huo-active",
      name: "\u9707\u5730",
      slot: "active",
      desc: "\u5200\u6C14\u9707\u5F00\u5F53\u9762\u6240\u6709\u654C\u4EBA\u3002",
      cost: 60,
      cooldown: 2,
      target: "enemies",
      ratio: 0.72
    }),
    skill({
      id: "huo-ult",
      name: "\u70C8\u5C71\u65A9",
      slot: "ultimate",
      desc: "\u84C4\u529B\u91CD\u65A9\uFF0C\u5E76\u77ED\u65F6\u95F4\u62C9\u4F4F\u4EC7\u6068\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.85,
      taunt: 1
    }),
    skill({ id: "huo-passive", name: "\u8840\u52C7", slot: "passive", desc: "\u6C14\u8840\u4F4E\u4E8E\u4E00\u534A\u65F6\uFF0C\u653B\u51FB\u63D0\u9AD8\u3002", passive: "lowHpAtk" })
  ]
});
var su = unit({
  id: "su-wanqing",
  name: "\u82CF\u633D\u9752",
  kind: "disciple",
  sect: "\u767E\u8349\u533B\u8C37",
  title: "\u56DE\u6625",
  blurb: "\u836F\u9999\u6E29\u6DA6\u3002\u961F\u91CC\u6709\u4EBA\u53D7\u4F24\uFF0C\u5979\u7684\u9488\u4E0E\u6C64\u603B\u4F1A\u5148\u5230\u3002",
  hp: 1e3,
  atk: 88,
  def: 54,
  spd: 100,
  crit: 8,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "su-basic", name: "\u836F\u9488", slot: "basic", desc: "\u4EE5\u94F6\u9488\u70B9\u7A74\uFF0C\u4F24\u5BB3\u4E0D\u9AD8\u3002", ratio: 0.7 }),
    skill({
      id: "su-active",
      name: "\u56DE\u6625",
      slot: "active",
      desc: "\u4E3A\u6C14\u8840\u6700\u4F4E\u7684\u53CB\u65B9\u7EED\u4E0A\u6C14\u8840\u3002",
      cost: 60,
      cooldown: 2,
      gate: "injured",
      target: "ally",
      ratio: 1.9,
      heal: true
    }),
    skill({
      id: "su-ult",
      name: "\u767E\u8349\u56DE\u751F",
      slot: "ultimate",
      desc: "\u836F\u96FE\u7F69\u4F4F\u5168\u961F\uFF0C\u4E00\u8D77\u6062\u590D\u3002",
      cost: 100,
      cooldown: 3,
      gate: "injured",
      target: "allies",
      ratio: 1.15,
      heal: true
    }),
    skill({ id: "su-passive", name: "\u836F\u9999", slot: "passive", desc: "\u6BCF\u56DE\u5408\u5F00\u59CB\uFF0C\u5728\u573A\u53CB\u65B9\u7F13\u7F13\u6062\u590D\u3002", passive: "regen" })
  ]
});
var bai = unit({
  id: "bai-lu",
  name: "\u767D\u9732",
  kind: "disciple",
  sect: "\u767E\u8349\u533B\u8C37",
  title: "\u6E05\u5FC3",
  blurb: "\u6027\u5B50\u9759\uFF0C\u64C5\u957F\u89E3\u5F00\u5B9A\u8EAB\u4E0E\u8FDF\u6EDE\uFF0C\u4E5F\u80FD\u628A\u58EB\u6C14\u6258\u8D77\u6765\u3002",
  hp: 960,
  atk: 82,
  def: 50,
  spd: 104,
  crit: 8,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "bai-basic", name: "\u9732\u534E", slot: "basic", desc: "\u6E05\u6DE1\u7684\u4E00\u51FB\u3002", ratio: 0.66 }),
    skill({
      id: "bai-active",
      name: "\u6E05\u5FC3",
      slot: "active",
      desc: "\u89E3\u5F00\u4E00\u540D\u53CB\u65B9\u7684\u63A7\u5236\uFF0C\u5E76\u6062\u590D\u4E00\u4E9B\u6C14\u8840\u3002",
      cost: 60,
      cooldown: 2,
      gate: "cc",
      target: "ally",
      ratio: 1.15,
      heal: true,
      cleanse: true
    }),
    skill({
      id: "bai-ult",
      name: "\u7518\u9732",
      slot: "ultimate",
      desc: "\u5168\u961F\u6062\u590D\u6C14\u8840\uFF0C\u5E76\u77ED\u65F6\u95F4\u63D0\u9AD8\u653B\u51FB\u3002",
      cost: 100,
      cooldown: 3,
      gate: "injured",
      target: "allies",
      ratio: 0.72,
      heal: true,
      atkBuff: 0.15,
      buffTurns: 2
    }),
    skill({ id: "bai-passive", name: "\u6DA6\u6CFD", slot: "passive", desc: "\u6CBB\u7597\u66F4\u6709\u6548\u3002", passive: "heal15" })
  ]
});
var ye = unit({
  id: "ye-wuhen",
  name: "\u591C\u65E0\u75D5",
  kind: "disciple",
  sect: "\u65E0\u5F71\u697C",
  title: "\u65E0\u9762",
  blurb: "\u5148\u85CF\u5728\u540E\u6392\u7684\u5F71\u5B50\u91CC\u3002\u6C14\u8840\u8FD8\u6EE1\u7684\u4EBA\uFF0C\u6700\u5BB9\u6613\u88AB\u4ED6\u76EF\u4E0A\u3002",
  hp: 820,
  atk: 160,
  def: 36,
  spd: 126,
  crit: 28,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "ye-basic", name: "\u5F71\u523A", slot: "basic", desc: "\u81EA\u6697\u5904\u523A\u51FA\u3002", ratio: 1.12 }),
    skill({
      id: "ye-active",
      name: "\u9501\u5589",
      slot: "active",
      desc: "\u9501\u4F4F\u54BD\u5589\uFF0C\u8F83\u9AD8\u51E0\u7387\u4EE4\u76EE\u6807\u4E00\u56DE\u5408\u65E0\u6CD5\u51FA\u624B\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.35,
      stunChance: 0.72,
      stunTurns: 1
    }),
    skill({
      id: "ye-ult",
      name: "\u65E0\u5F71\u6740",
      slot: "ultimate",
      desc: "\u4E13\u53D6\u540E\u6392\u7684\u81F4\u547D\u4E00\u51FB\u3002",
      cost: 100,
      cooldown: 3,
      target: "back",
      ratio: 2.25
    }),
    skill({ id: "ye-passive", name: "\u6697\u6740", slot: "passive", desc: "\u5BF9\u6C14\u8840\u5C1A\u6EE1\u7684\u76EE\u6807\u4F24\u5BB3\u66F4\u9AD8\u3002", passive: "highHp" })
  ]
});
var liu = unit({
  id: "liu-anxiang",
  name: "\u67F3\u6697\u9999",
  kind: "disciple",
  sect: "\u65E0\u5F71\u697C",
  title: "\u6697\u9999",
  blurb: "\u8896\u4E2D\u85CF\u9999\u3002\u9999\u8FC7\u4E4B\u5904\uFF0C\u4EBA\u4F1A\u53D8\u6162\uFF0C\u961F\u5F62\u4E5F\u4F1A\u4E71\u3002",
  hp: 860,
  atk: 134,
  def: 40,
  spd: 118,
  crit: 16,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "liu-basic", name: "\u9999\u5203", slot: "basic", desc: "\u6CBE\u9999\u7684\u77ED\u5203\u3002", ratio: 0.95, slowPct: 12, slowTurns: 1 }),
    skill({
      id: "liu-active",
      name: "\u8FF7\u70DF",
      slot: "active",
      desc: "\u70DF\u7F69\u5168\u4F53\uFF0C\u4F7F\u4EBA\u53D8\u6162\uFF0C\u5E76\u6709\u51E0\u7387\u5B9A\u8EAB\u3002",
      cost: 60,
      cooldown: 2,
      target: "enemies",
      ratio: 0.5,
      slowPct: 22,
      slowTurns: 2,
      stunChance: 0.28,
      stunTurns: 1
    }),
    skill({
      id: "liu-ult",
      name: "\u6697\u9999\u88AD",
      slot: "ultimate",
      desc: "\u9999\u6F6E\u5377\u5411\u540E\u6392\u6240\u6709\u4EBA\uFF0C\u5E76\u8FDF\u6EDE\u4ED6\u4EEC\u3002",
      cost: 100,
      cooldown: 3,
      target: "backs",
      ratio: 0.92,
      slowPct: 24,
      slowTurns: 2
    }),
    skill({ id: "liu-passive", name: "\u6BD2\u9999", slot: "passive", desc: "\u653B\u51FB\u4F1A\u9644\u5E26\u707C\u70E7\u3002", passive: "burnHit" })
  ]
});
var gu = unit({
  id: "gu-changkong",
  name: "\u987E\u957F\u7A7A",
  kind: "disciple",
  sect: "\u9752\u950B\u5251\u95E8",
  title: "\u5B88\u950B",
  blurb: "\u4EE5\u5251\u4E3A\u76FE\u3002\u88AD\u5411\u540C\u95E8\u7684\u4E00\u51FB\uFF0C\u5E38\u5148\u843D\u5728\u4ED6\u7684\u5251\u4E0A\uFF0C\u518D\u88AB\u4ED6\u53CD\u523A\u56DE\u53BB\u3002",
  hp: 1280,
  atk: 110,
  def: 88,
  spd: 96,
  crit: 12,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "gu-basic", name: "\u6A2A\u5251", slot: "basic", desc: "\u6A2A\u5251\u683C\u6321\u540E\u7684\u4E00\u523A\uFF0C\u4F24\u5BB3\u4E2D\u7B49\u3002", ratio: 0.9 }),
    skill({
      id: "gu-active",
      name: "\u5B88\u950B",
      slot: "active",
      desc: "\u4EE5\u5251\u4E3A\u76FE\uFF0C\u4E3A\u81EA\u5DF1\u52A0\u4E0A\u62A4\u76FE\u3002",
      cost: 60,
      cooldown: 2,
      target: "self",
      scale: "def",
      ratio: 1.5,
      shield: true
    }),
    skill({
      id: "gu-ult",
      name: "\u56DE\u950B\u523A",
      slot: "ultimate",
      desc: "\u683C\u5B8C\u4E4B\u540E\u5168\u529B\u56DE\u523A\uFF0C\u4F24\u5BB3\u4E0D\u4F4E\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.95
    }),
    skill({ id: "gu-passive", name: "\u540C\u95E8\u5B88", slot: "passive", desc: "\u6BCF\u56DE\u5408\u53EF\u66FF\u540C\u95E8\u6321\u4F4F\u4E00\u6B21\u4F24\u5BB3\uFF0C\u5E76\u7ACB\u5373\u53CD\u523A\u6765\u4EBA\u3002", passive: "sectGuard" })
  ]
});
var xieFrost = unit({
  id: "xie-shuangbai",
  name: "\u8C22\u971C\u767D",
  kind: "disciple",
  sect: "\u9752\u950B\u5251\u95E8",
  title: "\u971C\u88C1",
  blurb: "\u5251\u6C14\u94FA\u5F00\u5982\u971C\uFF0C\u4E13\u5272\u4E00\u6574\u6392\uFF0C\u4E0D\u4E0E\u51CC\u6E05\u79CB\u4E89\u90A3\u4E00\u5251\u7684\u6740\u673A\u3002",
  hp: 900,
  atk: 148,
  def: 40,
  spd: 114,
  crit: 20,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "xie-frost-basic", name: "\u971C\u4E1D", slot: "basic", desc: "\u7EC6\u82E5\u971C\u4E1D\u7684\u4E00\u5251\u3002", ratio: 1 }),
    skill({
      id: "xie-frost-active",
      name: "\u971C\u88C1",
      slot: "active",
      desc: "\u5251\u6C14\u6A2A\u626B\u524D\u6392\u3002",
      cost: 60,
      cooldown: 2,
      target: "fronts",
      ratio: 0.88
    }),
    skill({
      id: "xie-frost-ult",
      name: "\u5343\u971C",
      slot: "ultimate",
      desc: "\u971C\u6C14\u94FA\u6EE1\u524D\u6392\uFF0C\u5251\u4F24\u94FA\u5F00\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 1.15
    }),
    skill({ id: "xie-frost-passive", name: "\u5251\u971C", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit12" })
  ]
});
var qi = unit({
  id: "qi-zhanguan",
  name: "\u9F50\u65A9\u5173",
  kind: "disciple",
  sect: "\u94C1\u8863\u5200\u76DF",
  title: "\u7834\u9635",
  blurb: "\u4E13\u627E\u524D\u6392\u7F1D\u9699\u3002\u4E00\u5200\u4E0B\u53BB\uFF0C\u9632\u7EBF\u4E0E\u7532\u80C4\u90FD\u4F1A\u88C2\u5F00\u3002",
  hp: 1180,
  atk: 140,
  def: 70,
  spd: 90,
  crit: 12,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "qi-basic", name: "\u88C2\u53E3", slot: "basic", desc: "\u780D\u5411\u524D\u6392\uFF0C\u5E76\u5E26\u4E00\u70B9\u7834\u7532\u3002", target: "front", ratio: 1.05, armorBreak: 12 }),
    skill({
      id: "qi-active",
      name: "\u65A9\u5173",
      slot: "active",
      desc: "\u4E13\u5207\u4E00\u540D\u524D\u6392\uFF0C\u649E\u5F00\u62A4\u76FE\u5E76\u524A\u5F31\u9632\u5FA1\u3002",
      cost: 60,
      cooldown: 2,
      target: "front",
      ratio: 1.4,
      shatterShield: true,
      armorBreak: 28
    }),
    skill({
      id: "qi-ult",
      name: "\u7834\u9635\u5200",
      slot: "ultimate",
      desc: "\u5200\u52BF\u6A2A\u626B\u524D\u6392\uFF0C\u62A4\u76FE\u4E0E\u7532\u80C4\u4E00\u5E76\u5207\u5F00\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 1.08,
      shatterShield: true,
      armorBreak: 20
    }),
    skill({ id: "qi-passive", name: "\u5F00\u950B", slot: "passive", desc: "\u653B\u51FB\u989D\u5916\u7834\u7532\u3002", passive: "breakHit" })
  ]
});
var wei = unit({
  id: "wei-hongzhuang",
  name: "\u536B\u7EA2\u5986",
  kind: "disciple",
  sect: "\u94C1\u8863\u5200\u76DF",
  title: "\u76DF\u5FC3",
  blurb: "\u5200\u5149\u4E00\u632F\uFF0C\u540C\u95E8\u58EB\u6C14\u4FBF\u8DDF\u4E0A\u3002\u5979\u4E0D\u662F\u7B2C\u4E8C\u4E2A\u82CF\u633D\u9752\uFF0C\u4E3B\u4E8B\u662F\u9F13\u821E\uFF0C\u4E0D\u662F\u7EED\u547D\u3002",
  hp: 1080,
  atk: 100,
  def: 64,
  spd: 98,
  crit: 10,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "wei-basic", name: "\u5200\u82B1", slot: "basic", desc: "\u8F7B\u5FEB\u7684\u4E00\u5200\u3002", ratio: 0.88 }),
    skill({
      id: "wei-active",
      name: "\u76DF\u5FC3",
      slot: "active",
      desc: "\u632F\u594B\u5168\u961F\u653B\u51FB\uFF0C\u5E76\u7565\u8865\u4E00\u70B9\u6C14\u8840\u3002",
      cost: 60,
      cooldown: 2,
      target: "allies",
      ratio: 0.35,
      heal: true,
      atkBuff: 0.18,
      buffTurns: 2
    }),
    skill({
      id: "wei-ult",
      name: "\u7EA2\u5986\u4EE4",
      slot: "ultimate",
      desc: "\u5200\u5149\u4E00\u632F\uFF0C\u5168\u961F\u653B\u51FB\u518D\u63D0\uFF0C\u52A0\u4E0A\u8584\u76FE\uFF0C\u5E76\u7565\u8865\u6C14\u8840\u3002",
      cost: 100,
      cooldown: 3,
      target: "allies",
      scale: "def",
      ratio: 0.55,
      shield: true,
      heal: true,
      atkBuff: 0.22,
      buffTurns: 2
    }),
    skill({ id: "wei-passive", name: "\u52B1\u5203", slot: "passive", desc: "\u653B\u51FB\u63D0\u9AD8\u3002", passive: "atk10" })
  ]
});
var wen = unit({
  id: "wen-jian",
  name: "\u6E29\u65E2\u5B89",
  kind: "disciple",
  sect: "\u767E\u8349\u533B\u8C37",
  title: "\u56FA\u672C",
  blurb: "\u836F\u76FE\u5F80\u5F80\u5148\u4E8E\u9488\u77F3\u3002\u4ED6\u5148\u62A4\u4F4F\u4EBA\uFF0C\u518D\u6162\u6162\u8C03\u606F\uFF0C\u6709\u522B\u4E8E\u82CF\u633D\u9752\u7684\u56DE\u8840\u548C\u767D\u9732\u7684\u89E3\u63A7\u3002",
  hp: 1040,
  atk: 80,
  def: 66,
  spd: 96,
  crit: 8,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "wen-basic", name: "\u6E29\u9488", slot: "basic", desc: "\u6E29\u548C\u7684\u4E00\u523A\uFF0C\u4F24\u5BB3\u4E0D\u9AD8\u3002", ratio: 0.62 }),
    skill({
      id: "wen-active",
      name: "\u56FA\u672C",
      slot: "active",
      desc: "\u4E3A\u6C14\u8840\u6700\u4F4E\u7684\u53CB\u65B9\u5148\u52A0\u4E0A\u836F\u76FE\uFF0C\u5E76\u7565\u4F5C\u8C03\u606F\u3002",
      cost: 60,
      cooldown: 2,
      gate: "injured",
      target: "ally",
      scale: "def",
      ratio: 1.55,
      shield: true,
      heal: true
    }),
    skill({
      id: "wen-ult",
      name: "\u836F\u76FE\u9635",
      slot: "ultimate",
      desc: "\u4E3A\u5168\u961F\u5E03\u4E0B\u836F\u76FE\u3002",
      cost: 100,
      cooldown: 3,
      target: "allies",
      scale: "def",
      ratio: 0.95,
      shield: true
    }),
    skill({ id: "wen-passive", name: "\u56FA\u5143", slot: "passive", desc: "\u62A4\u76FE\u66F4\u539A\u3002", passive: "shield20" })
  ]
});
var ji = unit({
  id: "ji-qingluo",
  name: "\u5B63\u9752\u841D",
  kind: "disciple",
  sect: "\u767E\u8349\u533B\u8C37",
  title: "\u836F\u5203",
  blurb: "\u770B\u8D77\u6765\u662F\u836F\uFF0C\u9001\u51FA\u53BB\u7684\u5374\u662F\u6BD2\u3002\u5979\u4E0D\u8D70\u7EAF\u7597\u7684\u8DEF\u5B50\uFF0C\u4E13\u7ED9\u4EBA\u7559\u4E0B\u96BE\u6D88\u7684\u4F24\u3002",
  hp: 920,
  atk: 128,
  def: 46,
  spd: 110,
  crit: 16,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "ji-basic", name: "\u836F\u5203", slot: "basic", desc: "\u5203\u4E0A\u5E26\u7740\u836F\u6BD2\u3002", ratio: 0.95, burnRatio: 0.16 }),
    skill({
      id: "ji-active",
      name: "\u6BD2\u6C64",
      slot: "active",
      desc: "\u704C\u4E0B\u4E00\u5242\u6BD2\u6C64\uFF0C\u707C\u4F24\u5E76\u524A\u5F31\u9632\u5FA1\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.2,
      armorBreak: 16,
      burnRatio: 0.22
    }),
    skill({
      id: "ji-ult",
      name: "\u841D\u70DF",
      slot: "ultimate",
      desc: "\u6BD2\u70DF\u7F69\u4F4F\u654C\u4EBA\uFF0C\u9644\u4E0A\u707C\u70E7\u5E76\u4F7F\u4EBA\u53D8\u6162\u3002",
      cost: 100,
      cooldown: 3,
      target: "enemies",
      ratio: 0.7,
      burnRatio: 0.24,
      slowPct: 16,
      slowTurns: 2
    }),
    skill({ id: "ji-passive", name: "\u836F\u6BD2", slot: "passive", desc: "\u653B\u51FB\u66F4\u5BB9\u6613\u9644\u5E26\u707C\u70E7\u3002", passive: "burnHit" })
  ]
});
var luWusheng = unit({
  id: "lu-wusheng",
  name: "\u9646\u65E0\u58F0",
  kind: "disciple",
  sect: "\u65E0\u5F71\u697C",
  title: "\u7EDD\u606F",
  blurb: "\u70B9\u4F4F\u6C14\u6D77\uFF0C\u8BA9\u4EBA\u4E00\u65F6\u8FD0\u4E0D\u51FA\u4E3B\u52A8\u4E0E\u7EDD\u6280\uFF0C\u53EA\u80FD\u4EE5\u5BFB\u5E38\u62DB\u5F0F\u5E94\u4ED8\u3002",
  hp: 800,
  atk: 152,
  def: 38,
  spd: 122,
  crit: 20,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "lu-basic", name: "\u70B9\u8109", slot: "basic", desc: "\u70B9\u5411\u6C14\u6D77\u9644\u8FD1\u7684\u4E00\u6307\u3002", ratio: 1.08 }),
    skill({
      id: "lu-active",
      name: "\u5C01\u6D77",
      slot: "active",
      desc: "\u5C01\u4F4F\u76EE\u6807\u6C14\u6D77\u4E24\u56DE\u5408\uFF0C\u671F\u95F4\u4E0D\u80FD\u65BD\u653E\u4E3B\u52A8\u4E0E\u7EDD\u6280\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.25,
      silenceTurns: 2
    }),
    skill({
      id: "lu-ult",
      name: "\u7EDD\u606F",
      slot: "ultimate",
      desc: "\u70B9\u5411\u540E\u6392\u6C14\u6D77\uFF0C\u5C01\u606F\u66F4\u7A33\uFF0C\u4F24\u5BB3\u4E5F\u66F4\u9AD8\u3002",
      cost: 100,
      cooldown: 3,
      target: "back",
      ratio: 2.1,
      silenceTurns: 2
    }),
    skill({ id: "lu-passive", name: "\u7AA5\u606F", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit15" })
  ]
});
var yan = unit({
  id: "yan-chuanyang",
  name: "\u71D5\u7A7F\u6768",
  kind: "disciple",
  sect: "\u65E0\u5F71\u697C",
  title: "\u98DE\u661F",
  blurb: "\u8896\u4E2D\u6697\u5668\u4E13\u53D6\u540E\u6392\uFF0C\u51FA\u624B\u6781\u5FEB\u3002\u4E0D\u4E0E\u591C\u65E0\u75D5\u62A2\u90A3\u300C\u5148\u6253\u6EE1\u8840\u300D\u7684\u6D3B\u3002",
  hp: 780,
  atk: 154,
  def: 34,
  spd: 138,
  crit: 24,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "yan-basic", name: "\u98DE\u661F", slot: "basic", desc: "\u6697\u5668\u98DE\u5411\u540E\u6392\u3002", target: "back", ratio: 1.1 }),
    skill({
      id: "yan-active",
      name: "\u8FDE\u5C04",
      slot: "active",
      desc: "\u4E24\u679A\u6697\u5668\u8FDE\u6253\u540E\u6392\u540C\u4E00\u4EBA\u3002",
      cost: 60,
      cooldown: 2,
      target: "back",
      ratio: 0.72,
      hits: 2
    }),
    skill({
      id: "yan-ult",
      name: "\u7A7F\u6768",
      slot: "ultimate",
      desc: "\u6781\u5FEB\u7684\u4E00\u51FB\uFF0C\u4E13\u53D6\u540E\u6392\u3002",
      cost: 100,
      cooldown: 3,
      target: "back",
      ratio: 2.15
    }),
    skill({ id: "yan-passive", name: "\u75BE\u624B", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit15" })
  ]
});
var jinni = unit({
  id: "pojun-jinni",
  name: "\u7834\u519B\u91D1\u730A",
  kind: "beast",
  root: "\u91D1",
  quality: "\u73CD",
  title: "\u7834\u7532",
  blurb: "\u91D1\u884C\u7075\u5BA0\u3002\u722A\u8FC7\u4E4B\u5904\uFF0C\u7532\u80C4\u50CF\u7EB8\u4E00\u6837\u88C2\u5F00\u3002",
  destiny: {
    id: "pojun-xiao",
    name: "\u7834\u519B\u5578",
    desc: "\u5F00\u6218\u65F6\u4F7F\u654C\u5168\u4F53\u7834\u7532 20%\uFF0C\u6301\u7EED 2 \u56DE\u5408\u3002\u53EF\u4E0E\u6280\u80FD\u7834\u7532\u53E0\u52A0\uFF0C\u6700\u591A\u7834\u7532 55%\u3002\u4E00\u573A\u4E00\u6B21\uFF0C\u4E0D\u8017\u7075\u529B\u3002"
  },
  hp: 1120,
  atk: 138,
  def: 62,
  spd: 98,
  crit: 14,
  strategy: "\u62A4\u5951\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "jinni-basic", name: "\u91D1\u722A", slot: "basic", desc: "\u4E00\u722A\u6495\u88C2\u9632\u5FA1\u3002", ratio: 1, armorBreak: 18 }),
    skill({
      id: "jinni-active",
      name: "\u88C2\u7532\u543C",
      slot: "active",
      desc: "\u5486\u54EE\u9707\u88C2\u4E00\u540D\u654C\u4EBA\u7684\u62A4\u8EAB\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.3,
      armorBreak: 36
    }),
    skill({
      id: "jinni-ult",
      name: "\u91D1\u730A\u7834\u519B",
      slot: "ultimate",
      desc: "\u91D1\u6C14\u626B\u8FC7\u5168\u573A\uFF0C\u524A\u5F31\u6240\u6709\u654C\u4EBA\u7684\u9632\u5FA1\u3002",
      cost: 100,
      cooldown: 3,
      target: "enemies",
      ratio: 0.95,
      armorBreak: 24
    }),
    skill({ id: "jinni-passive", name: "\u5E9A\u91D1", slot: "passive", desc: "\u653B\u51FB\u989D\u5916\u7834\u7532\u3002", passive: "breakHit" })
  ]
});
var deer = unit({
  id: "qingwu-linglu",
  name: "\u9752\u68A7\u7075\u9E7F",
  kind: "beast",
  root: "\u6728",
  quality: "\u73CD",
  title: "\u751F\u606F",
  blurb: "\u6728\u884C\u7075\u5BA0\u3002\u89D2\u4E0A\u751F\u7740\u65B0\u679D\uFF0C\u80FD\u628A\u6625\u610F\u5206\u7ED9\u4F24\u8005\u3002",
  destiny: {
    id: "chun-hui",
    name: "\u6625\u56DE",
    desc: "\u53CB\u65B9\u9996\u6B21\u6709\u4EBA\u6C14\u8840\u4F4E\u4E8E\u4E00\u534A\u65F6\uFF0C\u7ACB\u5373\u4E3A\u5168\u4F53\u6062\u590D\u6700\u5927\u6C14\u8840\u7684 12%\u3002\u4E00\u573A\u4E00\u6B21\uFF0C\u4E0D\u8017\u7075\u529B\u3002"
  },
  hp: 1040,
  atk: 80,
  def: 52,
  spd: 102,
  crit: 6,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "deer-basic", name: "\u82D4\u89D2", slot: "basic", desc: "\u4EE5\u89D2\u8F7B\u70B9\uFF0C\u4F24\u5BB3\u6E29\u548C\u3002", ratio: 0.72 }),
    skill({
      id: "deer-active",
      name: "\u6625\u751F",
      slot: "active",
      desc: "\u4E3A\u6700\u4F24\u7684\u53CB\u65B9\u50AC\u751F\u6C14\u8840\u3002",
      cost: 60,
      cooldown: 2,
      gate: "injured",
      target: "ally",
      ratio: 2,
      heal: true
    }),
    skill({
      id: "deer-ult",
      name: "\u4E07\u6728\u56DE\u6625",
      slot: "ultimate",
      desc: "\u6625\u610F\u94FA\u5F00\uFF0C\u5168\u961F\u4E00\u8D77\u6062\u590D\u3002",
      cost: 100,
      cooldown: 3,
      gate: "injured",
      target: "allies",
      ratio: 1.2,
      heal: true
    }),
    skill({ id: "deer-passive", name: "\u751F\u606F", slot: "passive", desc: "\u6BCF\u56DE\u5408\u5F00\u59CB\uFF0C\u5728\u573A\u53CB\u65B9\u5C11\u91CF\u6062\u590D\u3002", passive: "regenSmall" })
  ]
});
var jiao = unit({
  id: "xuan-shui-jiao",
  name: "\u7384\u6C34\u86DF",
  kind: "beast",
  root: "\u6C34",
  quality: "\u73CD",
  title: "\u8FDF\u6EDE",
  blurb: "\u6C34\u884C\u7075\u5BA0\u3002\u6F6E\u58F0\u4E00\u8D77\uFF0C\u518D\u5FEB\u7684\u8EAB\u6CD5\u4E5F\u4F1A\u53D1\u6C89\u3002",
  destiny: {
    id: "chao-men",
    name: "\u6F6E\u95E8",
    desc: "\u9996\u6B21\u65BD\u5C55\u7EDD\u6280\u65F6\uFF0C\u989D\u5916\u4F7F\u654C\u5168\u4F53\u8FDF\u6EDE 15%\uFF0C\u6301\u7EED 2 \u56DE\u5408\u3002\u4E00\u573A\u4E00\u6B21\uFF0C\u4E0D\u8017\u7075\u529B\u3002"
  },
  hp: 1080,
  atk: 126,
  def: 48,
  spd: 114,
  crit: 12,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "jiao-basic", name: "\u6C34\u7BAD", slot: "basic", desc: "\u6C34\u7BAD\u5C04\u4EBA\uFF0C\u5E76\u7A0D\u7A0D\u8FDF\u6EDE\u3002", ratio: 1, slowPct: 14, slowTurns: 2 }),
    skill({
      id: "jiao-active",
      name: "\u5BD2\u6F6E",
      slot: "active",
      desc: "\u5BD2\u6F6E\u88F9\u4F4F\u4E00\u4EBA\uFF0C\u4F7F\u901F\u5EA6\u660E\u663E\u4E0B\u964D\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.2,
      slowPct: 32,
      slowTurns: 2
    }),
    skill({
      id: "jiao-ult",
      name: "\u86DF\u541F",
      slot: "ultimate",
      desc: "\u957F\u541F\u538B\u8FC7\u5168\u573A\uFF0C\u5168\u4F53\u53D8\u6162\u5E76\u53D7\u5230\u4F24\u5BB3\u3002",
      cost: 100,
      cooldown: 3,
      target: "enemies",
      ratio: 0.7,
      slowPct: 26,
      slowTurns: 2
    }),
    skill({ id: "jiao-passive", name: "\u7384\u51A5", slot: "passive", desc: "\u81EA\u8EAB\u66F4\u5FEB\uFF0C\u8FDF\u6EDE\u4E5F\u66F4\u6DF1\u3002", passive: "spdSlow" })
  ]
});
var luan = unit({
  id: "chiyan-luan",
  name: "\u8D64\u7130\u9E3E",
  kind: "beast",
  root: "\u706B",
  quality: "\u73CD",
  title: "\u711A\u91CE",
  blurb: "\u706B\u884C\u7075\u5BA0\u3002\u7FBD\u7130\u843D\u4E0B\u65F6\uFF0C\u5F88\u5C11\u53EA\u70E7\u5230\u4E00\u4E2A\u4EBA\u3002",
  destiny: {
    id: "liao-yuan",
    name: "\u71CE\u539F",
    desc: "\u9996\u6B21\u6709\u654C\u4EBA\u88AB\u707C\u70E7\u65F6\uFF0C\u5C06\u8BE5\u6B21\u707C\u70E7\u7ACB\u5373\u6269\u6563\u5230\u76F8\u90BB\u654C\u4EBA\u4E00\u6B21\u3002\u4E00\u573A\u4E00\u6B21\uFF0C\u4E0D\u8017\u7075\u529B\u3002"
  },
  hp: 960,
  atk: 142,
  def: 40,
  spd: 120,
  crit: 16,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({
      id: "luan-basic",
      name: "\u7130\u7FBD",
      slot: "basic",
      desc: "\u7130\u7FBD\u51FB\u4E2D\u4E00\u4EBA\uFF0C\u5E76\u71CE\u5230\u8EAB\u65C1\u3002",
      ratio: 0.95,
      splash: 0.38,
      burnRatio: 0.12
    }),
    skill({
      id: "luan-active",
      name: "\u711A\u5929",
      slot: "active",
      desc: "\u706B\u96E8\u843D\u5411\u5168\u4F53\u654C\u4EBA\u3002",
      cost: 60,
      cooldown: 2,
      target: "enemies",
      ratio: 0.82,
      burnRatio: 0.1
    }),
    skill({
      id: "luan-ult",
      name: "\u9E3E\u706B",
      slot: "ultimate",
      desc: "\u6574\u7247\u706B\u6D77\uFF0C\u4F24\u5BB3\u9AD8\uFF0C\u5E76\u7559\u4E0B\u707C\u70E7\u3002",
      cost: 100,
      cooldown: 3,
      target: "enemies",
      ratio: 1.2,
      burnRatio: 0.14
    }),
    skill({ id: "luan-passive", name: "\u79BB\u706B", slot: "passive", desc: "\u653B\u51FB\u66F4\u5BB9\u6613\u70B9\u71C3\u76EE\u6807\u3002", passive: "burnHit" })
  ]
});
var gui = unit({
  id: "zhenyue-xuangui",
  name: "\u9547\u5CB3\u7384\u9F9F",
  kind: "beast",
  root: "\u571F",
  quality: "\u73CD",
  title: "\u62A4\u76FE",
  blurb: "\u571F\u884C\u7075\u5BA0\u3002\u58F3\u5982\u5C0F\u5C71\uFF0C\u6700\u64C5\u957F\u628A\u4F24\u5BB3\u6321\u5728\u5916\u9762\u3002",
  destiny: {
    id: "shanmen-buqing",
    name: "\u5C71\u95E8\u4E0D\u503E",
    desc: "\u9996\u6B21\u6709\u53CB\u65B9\u5C06\u8981\u5012\u4E0B\u65F6\uFF0C\u4E3A\u5176\u4FDD\u7559 1 \u70B9\u6C14\u8840\uFF0C\u5E76\u52A0\u4E0A\u8FD9\u53EA\u7384\u9F9F\u9632\u5FA1\xD71.2 \u7684\u62A4\u76FE\u3002\u4E00\u573A\u4E00\u6B21\uFF0C\u4E0D\u8017\u7075\u529B\u3002"
  },
  hp: 1680,
  atk: 68,
  def: 116,
  spd: 62,
  crit: 4,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({
      id: "gui-basic",
      name: "\u9F9F\u606F",
      slot: "basic",
      desc: "\u7F13\u6162\u4E00\u649E\uFF0C\u5E76\u4E3A\u81EA\u5DF1\u8865\u4E0A\u4E00\u5C42\u8584\u76FE\u3002",
      ratio: 0.62,
      damage: true,
      shield: true,
      shieldSelf: true,
      shieldRatio: 0.55,
      scale: "def"
    }),
    skill({
      id: "gui-active",
      name: "\u5CA9\u76FE",
      slot: "active",
      desc: "\u628A\u5CA9\u76FE\u7F69\u5728\u6700\u4F24\u7684\u53CB\u65B9\u8EAB\u4E0A\u3002",
      cost: 60,
      cooldown: 2,
      target: "ally",
      scale: "def",
      ratio: 1.55,
      shield: true
    }),
    skill({
      id: "gui-ult",
      name: "\u9547\u5CB3",
      slot: "ultimate",
      desc: "\u5C71\u5F71\u538B\u4F4F\u5168\u961F\u5F62\u6210\u62A4\u76FE\uFF0C\u81EA\u8EAB\u5632\u8BBD\u3002",
      cost: 100,
      cooldown: 3,
      target: "allies",
      scale: "def",
      ratio: 0.95,
      shield: true,
      taunt: 2
    }),
    skill({ id: "gui-passive", name: "\u539A\u8F7D", slot: "passive", desc: "\u62A4\u76FE\u66F4\u539A\u3002", passive: "shield20" })
  ]
});
var diao = unit({
  id: "shijin-diao",
  name: "\u566C\u91D1\u96D5",
  kind: "beast",
  root: "\u91D1",
  quality: "\u5B9D",
  title: "\u7A7F\u4E91",
  blurb: "\u91D1\u884C\u7075\u5BA0\u3002\u4ECE\u9AD8\u5904\u9501\u5B9A\u540E\u6392\uFF0C\u4E00\u51FB\u4FBF\u8981\u89C1\u8840\u3002",
  perfection: { id: "guan-yun", name: "\u8D2F\u4E91", desc: "\u5706\u6EE1\u540E\uFF0C\u5BF9\u540E\u6392\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u9AD8 15%\u3002" },
  hp: 900,
  atk: 152,
  def: 36,
  spd: 130,
  crit: 24,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "diao-basic", name: "\u4FEF\u51B2", slot: "basic", desc: "\u81EA\u9AD8\u5904\u6251\u5411\u4E0B\u65B9\uFF0C\u4F18\u5148\u540E\u6392\u3002", target: "back", ratio: 1.2 }),
    skill({
      id: "diao-active",
      name: "\u9501\u7FBD",
      slot: "active",
      desc: "\u91D1\u7FBD\u9501\u4F4F\u4E00\u4EBA\uFF0C\u5E76\u6495\u5F00\u9632\u5FA1\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.45,
      armorBreak: 28
    }),
    skill({
      id: "diao-ult",
      name: "\u91D1\u7FBD\u88C2\u7A7A",
      slot: "ultimate",
      desc: "\u91D1\u7FBD\u63A0\u8FC7\u540E\u6392\u6240\u6709\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      target: "backs",
      ratio: 1.05
    }),
    skill({ id: "diao-passive", name: "\u9510\u76EE", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit15" })
  ]
});
var xi = unit({
  id: "zhanjin-xi",
  name: "\u65A9\u91D1\u7280",
  kind: "beast",
  root: "\u91D1",
  quality: "\u7075",
  title: "\u5F00\u5C71",
  blurb: "\u91D1\u884C\u7075\u5BA0\u3002\u94DC\u89D2\u4E00\u9876\uFF0C\u62A4\u76FE\u4E0E\u524D\u6392\u90FD\u4F1A\u88AB\u649E\u5F00\u3002",
  perfection: { id: "sui-jia", name: "\u788E\u7532", desc: "\u5706\u6EE1\u540E\uFF0C\u51FB\u7834\u62A4\u76FE\u65F6\u518D\u9644\u52A0 10% \u7834\u7532\uFF0C\u6301\u7EED\u4E24\u56DE\u5408\u3002" },
  hp: 1240,
  atk: 118,
  def: 70,
  spd: 80,
  crit: 8,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "xi-basic", name: "\u94DC\u89D2", slot: "basic", desc: "\u4EE5\u94DC\u89D2\u9876\u5411\u524D\u6392\uFF0C\u5E76\u649E\u5F00\u62A4\u76FE\u3002", target: "front", ratio: 1, shatterShield: true, armorBreak: 12 }),
    skill({
      id: "xi-active",
      name: "\u5F00\u5C71\u62B5",
      slot: "active",
      desc: "\u5168\u529B\u524D\u51B2\uFF0C\u649E\u5F00\u4E00\u540D\u524D\u6392\u7684\u62A4\u76FE\u4E0E\u7532\u80C4\u3002",
      cost: 60,
      cooldown: 2,
      target: "front",
      ratio: 1.35,
      shatterShield: true,
      armorBreak: 28
    }),
    skill({
      id: "xi-ult",
      name: "\u88C2\u9635\u9876",
      slot: "ultimate",
      desc: "\u94DC\u89D2\u6A2A\u626B\u524D\u6392\uFF0C\u62A4\u76FE\u5C3D\u788E\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 1.05,
      shatterShield: true,
      armorBreak: 18
    }),
    skill({ id: "xi-passive", name: "\u94DC\u9AA8", slot: "passive", desc: "\u653B\u51FB\u989D\u5916\u7834\u7532\u3002", passive: "breakHit" })
  ]
});
var xie = unit({
  id: "jinxian-xie",
  name: "\u91D1\u7EBF\u874E",
  kind: "beast",
  root: "\u91D1",
  quality: "\u7075",
  title: "\u91D1\u6BD2",
  blurb: "\u91D1\u884C\u7075\u5BA0\u3002\u5C3E\u9488\u5E26\u91D1\u6BD2\uFF0C\u8BA9\u4EBA\u53C8\u6162\u53C8\u75BC\u3002",
  perfection: { id: "yu-du", name: "\u4F59\u6BD2", desc: "\u5706\u6EE1\u540E\uFF0C\u707C\u70E7\u6301\u7EED\u65F6\u95F4\u518D\u5EF6\u957F 1 \u56DE\u5408\u3002" },
  hp: 860,
  atk: 128,
  def: 40,
  spd: 110,
  crit: 14,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "xie-basic", name: "\u91D1\u9488", slot: "basic", desc: "\u5C3E\u9488\u70B9\u4EBA\uFF0C\u5E26\u4E0A\u91D1\u6BD2\u4E0E\u8FDF\u6EDE\u3002", ratio: 0.9, slowPct: 14, slowTurns: 1, burnRatio: 0.1 }),
    skill({
      id: "xie-active",
      name: "\u91D1\u6BD2\u523A",
      slot: "active",
      desc: "\u91D1\u6BD2\u6CE8\u5165\u4E00\u4EBA\uFF0C\u4F7F\u5176\u53C8\u6162\u53C8\u75BC\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.15,
      slowPct: 24,
      slowTurns: 2,
      burnRatio: 0.16
    }),
    skill({
      id: "xie-ult",
      name: "\u874E\u6F6E",
      slot: "ultimate",
      desc: "\u6BD2\u9488\u8FDE\u70B9\u540C\u4E00\u4EBA\uFF0C\u91D1\u6BD2\u52A0\u6DF1\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.45,
      hits: 2,
      slowPct: 22,
      slowTurns: 2,
      burnRatio: 0.18
    }),
    skill({ id: "xie-passive", name: "\u91D1\u6BD2", slot: "passive", desc: "\u653B\u51FB\u66F4\u5BB9\u6613\u9644\u5E26\u707C\u70E7\u3002", passive: "burnHit" })
  ]
});
var mang = unit({
  id: "cangteng-mang",
  name: "\u82CD\u85E4\u87D2",
  kind: "beast",
  root: "\u6728",
  quality: "\u7075",
  title: "\u7F20\u679D",
  blurb: "\u6728\u884C\u7075\u5BA0\u3002\u85E4\u8513\u968F\u8EAB\uFF0C\u4E13\u628A\u654C\u4EBA\u7F20\u4F4F\u3002",
  perfection: { id: "si-chan", name: "\u6B7B\u7F20", desc: "\u5706\u6EE1\u540E\uFF0C\u63A7\u5236\u7C7B\u6280\u80FD\u7684\u5236\u654C\u51E0\u7387\u518D\u63D0\u9AD8 10%\u3002" },
  hp: 1e3,
  atk: 110,
  def: 50,
  spd: 96,
  crit: 8,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "mang-basic", name: "\u85E4\u97AD", slot: "basic", desc: "\u85E4\u8513\u62BD\u6253\u4E00\u4EBA\uFF0C\u5E76\u7A0D\u7A0D\u7F20\u4F4F\u3002", ratio: 0.9, slowPct: 16, slowTurns: 1 }),
    skill({
      id: "mang-active",
      name: "\u7F20\u679D",
      slot: "active",
      desc: "\u4E13\u628A\u4E00\u540D\u654C\u4EBA\u7F20\u4F4F\uFF0C\u4F7F\u5176\u96BE\u4EE5\u8131\u8EAB\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.1,
      stunChance: 0.5,
      stunTurns: 1,
      slowPct: 22,
      slowTurns: 2
    }),
    skill({
      id: "mang-ult",
      name: "\u4E07\u85E4\u56DA",
      slot: "ultimate",
      desc: "\u4E07\u85E4\u6536\u7D27\uFF0C\u7262\u7262\u56F0\u4F4F\u4E00\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.35,
      stunChance: 0.75,
      stunTurns: 1,
      slowPct: 26,
      slowTurns: 2
    }),
    skill({ id: "mang-passive", name: "\u85E4\u8EAF", slot: "passive", desc: "\u8FDF\u6EDE\u6548\u679C\u66F4\u6DF1\u3002", passive: "spdSlow" })
  ]
});
var yuan = unit({
  id: "cuiyu-yuan",
  name: "\u7FE0\u7FBD\u733F",
  kind: "beast",
  root: "\u6728",
  quality: "\u7075",
  title: "\u6458\u661F",
  blurb: "\u6728\u884C\u7075\u5BA0\u3002\u8EAB\u6CD5\u6781\u5FEB\uFF0C\u4E13\u53D6\u540E\u6392\u3002",
  perfection: { id: "zhui-xing", name: "\u8FFD\u661F", desc: "\u5706\u6EE1\u540E\uFF0C\u5BF9\u540E\u6392\u9020\u6210\u7684\u4F24\u5BB3\u63D0\u9AD8 12%\u3002" },
  hp: 820,
  atk: 136,
  def: 32,
  spd: 128,
  crit: 20,
  strategy: "\u540E\u6392\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "yuan-basic", name: "\u6458\u661F", slot: "basic", desc: "\u8F7B\u8EAB\u63A0\u5411\u540E\u6392\uFF0C\u4E00\u51FB\u53D6\u4EBA\u3002", target: "back", ratio: 1.15 }),
    skill({
      id: "yuan-active",
      name: "\u7EB5\u8DC3",
      slot: "active",
      desc: "\u7EB5\u8EAB\u8D8A\u8FC7\u524D\u6392\uFF0C\u4E13\u6253\u540E\u65B9\u4E00\u4EBA\u3002",
      cost: 60,
      cooldown: 2,
      target: "back",
      ratio: 1.4
    }),
    skill({
      id: "yuan-ult",
      name: "\u7A7F\u6797",
      slot: "ultimate",
      desc: "\u8EAB\u5F71\u8FDE\u95EA\uFF0C\u5BF9\u540E\u6392\u4E00\u4EBA\u8FDE\u51FA\u91CD\u51FB\u3002",
      cost: 100,
      cooldown: 3,
      target: "back",
      ratio: 1.05,
      hits: 2
    }),
    skill({ id: "yuan-passive", name: "\u8F7B\u8EAB", slot: "passive", desc: "\u4F1A\u5FC3\u63D0\u9AD8\u3002", passive: "crit15" })
  ]
});
var xiong = unit({
  id: "guchun-xiong",
  name: "\u53E4\u693F\u718A",
  kind: "beast",
  root: "\u6728",
  quality: "\u5B9D",
  title: "\u8D1F\u6728",
  blurb: "\u6728\u884C\u7075\u5BA0\u3002\u76AE\u5982\u53E4\u6811\uFF0C\u80FD\u66FF\u540C\u5217\u6297\u4F24\u3002",
  perfection: { id: "gu-mai", name: "\u53E4\u8109", desc: "\u5706\u6EE1\u540E\uFF0C\u540C\u5217\u62A4\u536B\u62E6\u622A\u65F6\uFF0C\u4E3A\u88AB\u62A4\u8005\u52A0\u4E0A\u9632\u5FA1 \xD70.4 \u7684\u62A4\u76FE\u3002" },
  hp: 1520,
  atk: 72,
  def: 96,
  spd: 68,
  crit: 4,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "xiong-basic", name: "\u6811\u638C", slot: "basic", desc: "\u4EE5\u6811\u76AE\u539A\u638C\u62CD\u51FA\u4E00\u51FB\u3002", ratio: 0.72, scale: "def" }),
    skill({
      id: "xiong-active",
      name: "\u8D1F\u6728",
      slot: "active",
      desc: "\u628A\u6811\u76AE\u62A4\u4F4F\u540C\u5217\uFF0C\u5E76\u4E3A\u81EA\u5DF1\u62C9\u4F4F\u4EC7\u6068\u3002",
      cost: 60,
      cooldown: 2,
      target: "column",
      scale: "def",
      ratio: 1.3,
      shield: true,
      taunt: 2
    }),
    skill({
      id: "xiong-ult",
      name: "\u53E4\u6728\u6210\u57A3",
      slot: "ultimate",
      desc: "\u53E4\u6728\u56F4\u4F4F\u540C\u5217\uFF0C\u5F62\u6210\u539A\u76FE\u3002",
      cost: 100,
      cooldown: 3,
      target: "column",
      scale: "def",
      ratio: 1.6,
      shield: true,
      taunt: 2
    }),
    skill({ id: "xiong-passive", name: "\u540C\u5217\u76F8\u62A4", slot: "passive", desc: "\u80FD\u66FF\u540C\u5217\u7684\u53CB\u65B9\u6321\u4E0B\u4E00\u6B21\u4F24\u5BB3\u3002", passive: "columnGuard" })
  ]
});
var liyu = unit({
  id: "hantan-li",
  name: "\u5BD2\u6F6D\u9CA4",
  kind: "beast",
  root: "\u6C34",
  quality: "\u7075",
  title: "\u6DA4\u5C18",
  blurb: "\u6C34\u884C\u7075\u5BA0\u3002\u6D9F\u6F2A\u8FC7\u5904\uFF0C\u4E3A\u53CB\u65B9\u6E05\u6C14\u5E76\u56DE\u8840\u3002",
  perfection: { id: "shuang-lian", name: "\u53CC\u6D9F", desc: "\u5706\u6EE1\u540E\uFF0C\u6BCF\u6B21\u6CBB\u7597\u989D\u5916\u56DE\u590D\u76EE\u6807\u6700\u5927\u6C14\u8840\u7684 3%\u3002" },
  hp: 920,
  atk: 86,
  def: 46,
  spd: 108,
  crit: 6,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "li-basic", name: "\u6E05\u6D9F", slot: "basic", desc: "\u6C34\u82B1\u8F7B\u62CD\uFF0C\u4F24\u5BB3\u6E29\u548C\u3002", ratio: 0.7 }),
    skill({
      id: "li-active",
      name: "\u6DA4\u5C18",
      slot: "active",
      desc: "\u4E3A\u6700\u4F24\u7684\u53CB\u65B9\u6E05\u6C14\u5E76\u6062\u590D\u6C14\u8840\u3002",
      cost: 60,
      cooldown: 2,
      gate: "cc",
      target: "ally",
      ratio: 1.7,
      heal: true,
      cleanse: true
    }),
    skill({
      id: "li-ult",
      name: "\u5BD2\u6F6D\u6D8C",
      slot: "ultimate",
      desc: "\u5BD2\u6F6D\u94FA\u5F00\uFF0C\u4E3A\u5168\u961F\u6E05\u6C14\u56DE\u8840\u3002",
      cost: 100,
      cooldown: 3,
      gate: "injured",
      target: "allies",
      ratio: 1.05,
      heal: true,
      cleanse: true
    }),
    skill({ id: "li-passive", name: "\u6E05\u6C14", slot: "passive", desc: "\u6CBB\u7597\u66F4\u6709\u6548\u3002", passive: "heal15" })
  ]
});
var ao = unit({
  id: "chaosheng-ao",
  name: "\u6F6E\u58F0\u9CCC",
  kind: "beast",
  root: "\u6C34",
  quality: "\u5B9D",
  title: "\u8D1F\u6E0A",
  blurb: "\u6C34\u884C\u7075\u5BA0\u3002\u7532\u539A\u722A\u6C89\uFF0C\u628A\u4F24\u5BB3\u6297\u5728\u58F3\u4E0A\u3002",
  perfection: { id: "die-ke", name: "\u53E0\u58F3", desc: "\u5706\u6EE1\u540E\uFF0C\u5F00\u573A\u4E3A\u81EA\u5DF1\u52A0\u4E0A\u9632\u5FA1 \xD70.8 \u7684\u62A4\u76FE\u3002" },
  hp: 1480,
  atk: 78,
  def: 100,
  spd: 66,
  crit: 5,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "ao-basic", name: "\u9CCC\u94B3", slot: "basic", desc: "\u5DE8\u94B3\u4E00\u5939\uFF0C\u5E76\u4E3A\u81EA\u5DF1\u8865\u4E00\u5C42\u8584\u7532\u3002", ratio: 0.68, damage: true, shield: true, shieldSelf: true, shieldRatio: 0.5, scale: "def" }),
    skill({
      id: "ao-active",
      name: "\u8D1F\u6E0A",
      slot: "active",
      desc: "\u628A\u4F24\u5BB3\u6297\u5728\u81EA\u5DF1\u58F3\u4E0A\uFF0C\u5E76\u62C9\u4F4F\u4EC7\u6068\u3002",
      cost: 60,
      cooldown: 2,
      target: "self",
      scale: "def",
      ratio: 1.7,
      shield: true,
      shieldSelf: true,
      taunt: 2
    }),
    skill({
      id: "ao-ult",
      name: "\u6F6E\u7532",
      slot: "ultimate",
      desc: "\u6F6E\u7532\u8986\u4F53\uFF0C\u4E3A\u81EA\u5DF1\u52A0\u4E0A\u539A\u76FE\u3002",
      cost: 100,
      cooldown: 3,
      target: "self",
      scale: "def",
      ratio: 2.2,
      shield: true,
      shieldSelf: true,
      taunt: 2
    }),
    skill({ id: "ao-passive", name: "\u539A\u58F3", slot: "passive", desc: "\u62A4\u76FE\u66F4\u539A\u3002", passive: "shield20" })
  ]
});
var shuang = unit({
  id: "shuangpo-hu",
  name: "\u971C\u9B44\u72D0",
  kind: "beast",
  root: "\u6C34",
  quality: "\u7075",
  title: "\u51DD\u971C",
  blurb: "\u6C34\u884C\u7075\u5BA0\u3002\u4E00\u53E3\u5BD2\u6C14\uFF0C\u4E13\u51BB\u4F4F\u4E00\u4E2A\u4EBA\u3002",
  perfection: { id: "dong-gu", name: "\u51BB\u9AA8", desc: "\u5706\u6EE1\u540E\uFF0C\u6210\u529F\u5236\u654C\u65F6\u518D\u9644\u52A0 8% \u7834\u7532\uFF0C\u6301\u7EED\u4E24\u56DE\u5408\u3002" },
  hp: 880,
  atk: 132,
  def: 38,
  spd: 118,
  crit: 16,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "shuang-basic", name: "\u971C\u606F", slot: "basic", desc: "\u5BD2\u6C14\u6251\u9762\uFF0C\u4F7F\u4E00\u4EBA\u53D1\u50F5\u3002", ratio: 0.95, slowPct: 18, slowTurns: 1 }),
    skill({
      id: "shuang-active",
      name: "\u51DD\u971C",
      slot: "active",
      desc: "\u4E13\u51BB\u4F4F\u4E00\u4E2A\u4EBA\uFF0C\u4F7F\u5176\u4E00\u65F6\u96BE\u4EE5\u884C\u52A8\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.2,
      stunChance: 0.58,
      stunTurns: 1,
      slowPct: 28,
      slowTurns: 2
    }),
    skill({
      id: "shuang-ult",
      name: "\u51B0\u9B44",
      slot: "ultimate",
      desc: "\u51B0\u9B44\u5C01\u5589\uFF0C\u5168\u529B\u51BB\u4F4F\u4E00\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.5,
      stunChance: 0.8,
      stunTurns: 1,
      slowPct: 24,
      slowTurns: 2
    }),
    skill({ id: "shuang-passive", name: "\u5BD2\u9B44", slot: "passive", desc: "\u8FDF\u6EDE\u6548\u679C\u66F4\u6DF1\u3002", passive: "spdSlow" })
  ]
});
var fen = unit({
  id: "fentian-hu",
  name: "\u711A\u5929\u864E",
  kind: "beast",
  root: "\u706B",
  quality: "\u5B9D",
  title: "\u711A\u57CE",
  blurb: "\u706B\u884C\u7075\u5BA0\u3002\u4E13\u6495\u4E00\u4EBA\uFF0C\u707C\u70E7\u66F4\u6DF1\u3002",
  perfection: { id: "shen-fen", name: "\u6DF1\u711A", desc: "\u5706\u6EE1\u540E\uFF0C\u81EA\u8EAB\u65BD\u52A0\u7684\u707C\u70E7\u6548\u679C\u52A0\u6DF1 30%\u3002" },
  hp: 1080,
  atk: 148,
  def: 48,
  spd: 112,
  crit: 18,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "fen-basic", name: "\u711A\u722A", slot: "basic", desc: "\u706B\u722A\u6495\u5F00\u4E00\u4EBA\uFF0C\u5E76\u7559\u4E0B\u6DF1\u707C\u3002", ratio: 1.15, burnRatio: 0.18 }),
    skill({
      id: "fen-active",
      name: "\u711A\u57CE",
      slot: "active",
      desc: "\u4E13\u6495\u4E00\u4EBA\uFF0C\u707C\u70E7\u66F4\u6DF1\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.5,
      burnRatio: 0.22
    }),
    skill({
      id: "fen-ult",
      name: "\u88C2\u7130\u6495",
      slot: "ultimate",
      desc: "\u88C2\u7130\u96C6\u4E8E\u4E00\u722A\uFF0C\u91CD\u521B\u5E76\u6DF1\u70E7\u4E00\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      ratio: 1.85,
      burnRatio: 0.25
    }),
    skill({ id: "fen-passive", name: "\u70C8\u7130", slot: "passive", desc: "\u653B\u51FB\u66F4\u5BB9\u6613\u70B9\u71C3\u76EE\u6807\u3002", passive: "burnHit" })
  ]
});
var niu = unit({
  id: "rongyan-niu",
  name: "\u7194\u5CA9\u725B",
  kind: "beast",
  root: "\u706B",
  quality: "\u7075",
  title: "\u9A6E\u706B",
  blurb: "\u706B\u884C\u7075\u5BA0\u3002\u8EAB\u627F\u7194\u5CA9\uFF0C\u80FD\u6297\u80FD\u649E\u3002",
  perfection: { id: "rong-jia", name: "\u7194\u7532", desc: "\u5706\u6EE1\u540E\uFF0C\u81EA\u8EAB\u4ECD\u6709\u62A4\u76FE\u65F6\uFF0C\u53D7\u5230\u7684\u4F24\u5BB3\u51CF\u5C11 8%\u3002" },
  hp: 1400,
  atk: 96,
  def: 88,
  spd: 64,
  crit: 4,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "niu-basic", name: "\u7194\u649E", slot: "basic", desc: "\u4EE5\u7194\u5CA9\u8EAB\u8EAF\u649E\u5411\u524D\u6392\u3002", target: "front", ratio: 0.9, burnRatio: 0.08 }),
    skill({
      id: "niu-active",
      name: "\u9A6E\u706B\u51B2",
      slot: "active",
      desc: "\u625B\u7740\u7194\u706B\u51B2\u649E\u4E00\u4EBA\uFF0C\u5E76\u4E3A\u81EA\u5DF1\u8865\u76FE\u3002",
      cost: 60,
      cooldown: 2,
      target: "front",
      ratio: 1.25,
      burnRatio: 0.1,
      damage: true,
      shield: true,
      shieldSelf: true,
      shieldRatio: 0.8,
      scale: "def"
    }),
    skill({
      id: "niu-ult",
      name: "\u7194\u5CA9\u8E0F",
      slot: "ultimate",
      desc: "\u7194\u5CA9\u8E0F\u5730\uFF0C\u51B2\u649E\u524D\u6392\u5E76\u4E3A\u81EA\u5DF1\u8986\u4E0A\u5CA9\u76FE\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 0.95,
      burnRatio: 0.1,
      damage: true,
      shield: true,
      shieldSelf: true,
      shieldRatio: 1.1,
      scale: "def"
    }),
    skill({ id: "niu-passive", name: "\u5CA9\u8EAF", slot: "passive", desc: "\u62A4\u76FE\u66F4\u539A\u3002", passive: "shield20" })
  ]
});
var ya = unit({
  id: "danhuo-ya",
  name: "\u4E39\u706B\u9E26",
  kind: "beast",
  root: "\u706B",
  quality: "\u7075",
  title: "\u71CE\u7FBD",
  blurb: "\u706B\u884C\u7075\u5BA0\u3002\u706B\u82B1\u843D\u5730\uFF0C\u5F88\u5FEB\u4FBF\u80FD\u71CE\u5F00\u3002",
  perfection: { id: "yu-jin", name: "\u4F59\u70EC", desc: "\u5706\u6EE1\u540E\uFF0C\u4F24\u5BB3\u6E85\u5C04\u518D\u63D0\u9AD8 15%\u3002" },
  hp: 780,
  atk: 134,
  def: 30,
  spd: 124,
  crit: 18,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "ya-basic", name: "\u706B\u661F", slot: "basic", desc: "\u706B\u661F\u70B9\u4E2D\u4E00\u4EBA\uFF0C\u5E76\u6E85\u5230\u8EAB\u65C1\u3002", ratio: 0.9, splash: 0.28, burnRatio: 0.12 }),
    skill({
      id: "ya-active",
      name: "\u71CE\u7FBD",
      slot: "active",
      desc: "\u7FBD\u6BDB\u843D\u5730\u4FBF\u71CE\u5F00\uFF0C\u4F24\u5230\u4E3B\u76EE\u6807\u4E0E\u8EAB\u65C1\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.05,
      splash: 0.42,
      burnRatio: 0.14
    }),
    skill({
      id: "ya-ult",
      name: "\u706B\u96E8",
      slot: "ultimate",
      desc: "\u5C0F\u7247\u706B\u96E8\u843D\u4E0B\uFF0C\u70B9\u71C3\u4F17\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      target: "enemies",
      ratio: 0.7,
      burnRatio: 0.12
    }),
    skill({ id: "ya-passive", name: "\u706B\u79CD", slot: "passive", desc: "\u653B\u51FB\u66F4\u5BB9\u6613\u70B9\u71C3\u76EE\u6807\u3002", passive: "burnHit" })
  ]
});
var shishi = unit({
  id: "zhenshan-shishi",
  name: "\u9547\u5C71\u77F3\u72EE",
  kind: "beast",
  root: "\u571F",
  quality: "\u7075",
  title: "\u9547\u95E8",
  blurb: "\u571F\u884C\u7075\u5BA0\u3002\u77F3\u8EAF\u5B88\u95E8\uFF0C\u540C\u5217\u66F4\u96BE\u88AB\u64BC\u52A8\u3002",
  perfection: { id: "shi-zhi", name: "\u77F3\u5FD7", desc: "\u5706\u6EE1\u540E\uFF0C\u540C\u5217\u62A4\u536B\u65F6\uFF0C\u540C\u5217\u53CB\u65B9\u9632\u5FA1\u518D\u63D0\u9AD8 6%\u3002" },
  hp: 1360,
  atk: 70,
  def: 98,
  spd: 60,
  crit: 4,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "shishi-basic", name: "\u77F3\u7ACB", slot: "basic", desc: "\u77F3\u8EAF\u4E00\u649E\uFF0C\u5E76\u4E3A\u81EA\u5DF1\u8865\u4E00\u5C42\u8584\u76FE\u3002", ratio: 0.6, damage: true, shield: true, shieldSelf: true, shieldRatio: 0.5, scale: "def" }),
    skill({
      id: "shishi-active",
      name: "\u9547\u95E8",
      slot: "active",
      desc: "\u77F3\u6C14\u7F69\u4F4F\u540C\u5217\uFF0C\u4F7F\u8FD9\u4E00\u5217\u66F4\u96BE\u88AB\u64BC\u52A8\u3002",
      cost: 60,
      cooldown: 2,
      target: "column",
      scale: "def",
      ratio: 1.4,
      shield: true
    }),
    skill({
      id: "shishi-ult",
      name: "\u77F3\u5A01",
      slot: "ultimate",
      desc: "\u77F3\u72EE\u9547\u95E8\uFF0C\u62A4\u4F4F\u540C\u5217\u5E76\u62C9\u4F4F\u4EC7\u6068\u3002",
      cost: 100,
      cooldown: 3,
      target: "column",
      scale: "def",
      ratio: 1.2,
      shield: true,
      taunt: 2
    }),
    skill({ id: "shishi-passive", name: "\u9547\u5217", slot: "passive", desc: "\u540C\u5217\u53CB\u65B9\u7684\u9632\u5FA1\u63D0\u9AD8\u3002", passive: "columnFort" })
  ]
});
var e = unit({
  id: "chensha-e",
  name: "\u6C89\u6C99\u9CC4",
  kind: "beast",
  root: "\u571F",
  quality: "\u7075",
  title: "\u9677\u9635",
  blurb: "\u571F\u884C\u7075\u5BA0\u3002\u628A\u654C\u4EBA\u62D6\u8FDB\u6CE5\u6C99\u3002",
  perfection: { id: "mei-ding", name: "\u6CA1\u9876", desc: "\u5706\u6EE1\u540E\uFF0C\u65BD\u52A0\u7684\u8FDF\u6EDE\u518D\u52A0\u6DF1 8%\u3002" },
  hp: 1200,
  atk: 112,
  def: 80,
  spd: 76,
  crit: 8,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408",
  skills: [
    skill({ id: "e-basic", name: "\u62D6\u5C3E", slot: "basic", desc: "\u5C3E\u626B\u4E00\u4EBA\uFF0C\u628A\u4EBA\u5F80\u6CE5\u6C99\u91CC\u5E26\u3002", ratio: 0.9, slowPct: 16, slowTurns: 2 }),
    skill({
      id: "e-active",
      name: "\u9677\u9635",
      slot: "active",
      desc: "\u628A\u4E00\u540D\u654C\u4EBA\u62D6\u8FDB\u6CE5\u6C99\uFF0C\u8EAB\u6CD5\u5927\u6162\u3002",
      cost: 60,
      cooldown: 2,
      ratio: 1.15,
      slowPct: 30,
      slowTurns: 2,
      stunChance: 0.3,
      stunTurns: 1
    }),
    skill({
      id: "e-ult",
      name: "\u6C89\u6C99",
      slot: "ultimate",
      desc: "\u6CE5\u6C99\u7FFB\u8D77\uFF0C\u62D6\u6162\u524D\u6392\u4F17\u4EBA\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 0.95,
      slowPct: 26,
      slowTurns: 2
    }),
    skill({ id: "e-passive", name: "\u6C99\u9690", slot: "passive", desc: "\u8FDF\u6EDE\u6548\u679C\u66F4\u6DF1\u3002", passive: "spdSlow" })
  ]
});
var xiang = unit({
  id: "zheyan-xiang",
  name: "\u8D6D\u5CA9\u8C61",
  kind: "beast",
  root: "\u571F",
  quality: "\u5B9D",
  title: "\u88C2\u5CB3",
  blurb: "\u571F\u884C\u7075\u5BA0\u3002\u77F3\u7259\u4E00\u8E0F\uFF0C\u5730\u9762\u90FD\u4F1A\u88C2\u5F00\u3002",
  perfection: { id: "yu-zhen", name: "\u4F59\u9707", desc: "\u5706\u6EE1\u540E\uFF0C\u4F24\u5BB3\u6E85\u5C04\u518D\u63D0\u9AD8 15%\u3002" },
  hp: 1600,
  atk: 88,
  def: 108,
  spd: 58,
  crit: 4,
  strategy: "\u9AD8\u4F24\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "xiang-basic", name: "\u5CA9\u8E0F", slot: "basic", desc: "\u77F3\u8DB3\u4E00\u8E0F\uFF0C\u9707\u5230\u8EAB\u65C1\u3002", target: "front", ratio: 0.9, splash: 0.28 }),
    skill({
      id: "xiang-active",
      name: "\u88C2\u5CB3",
      slot: "active",
      desc: "\u77F3\u7259\u8E0F\u88C2\u5730\u9762\uFF0C\u4F24\u5230\u4E3B\u76EE\u6807\u4E0E\u8EAB\u65C1\u3002",
      cost: 60,
      cooldown: 2,
      target: "front",
      ratio: 1.2,
      splash: 0.45
    }),
    skill({
      id: "xiang-ult",
      name: "\u5730\u88C2",
      slot: "ultimate",
      desc: "\u5730\u9762\u5927\u88C2\uFF0C\u51B2\u51FB\u6574\u6392\u524D\u519B\u3002",
      cost: 100,
      cooldown: 3,
      target: "fronts",
      ratio: 1.1
    }),
    skill({ id: "xiang-passive", name: "\u77F3\u8EAF", slot: "passive", desc: "\u9632\u5FA1\u63D0\u9AD8\u3002", passive: "def18" })
  ]
});
var quan = unit({
  id: "qingzhang-quan",
  name: "\u9752\u5D82\u72AC",
  kind: "beast",
  root: "\u571F",
  quality: "\u51E1",
  title: "\u5B88\u9E93",
  blurb: "\u5C71\u811A\u5B88\u95E8\u7684\u5C0F\u72AC\u3002\u8840\u9632\u7565\u539A\uFF0C\u6280\u80FD\u7B80\u5355\uFF0C\u53EA\u4F5C\u65E5\u540E\u95EE\u7075\u7684\u8D77\u70B9\u3002",
  hp: 980,
  atk: 72,
  def: 70,
  spd: 78,
  crit: 4,
  strategy: "\u6B8B\u8840\u4F18\u5148",
  sub: "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210",
  skills: [
    skill({ id: "quan-basic", name: "\u6495\u54AC", slot: "basic", desc: "\u5B88\u95E8\u65F6\u7684\u4E00\u53E3\u6495\u54AC\u3002", ratio: 0.85 }),
    skill({
      id: "quan-active",
      name: "\u5B88\u95E8\u5420",
      slot: "active",
      desc: "\u4E00\u58F0\u5420\u53EB\uFF0C\u4E3A\u81EA\u5DF1\u52A0\u4E0A\u62A4\u76FE\u3002",
      cost: 60,
      cooldown: 2,
      target: "self",
      scale: "def",
      ratio: 1,
      shield: true,
      shieldSelf: true
    }),
    skill({
      id: "quan-ult",
      name: "\u770B\u5C71",
      slot: "ultimate",
      desc: "\u5B88\u4F4F\u5C71\u95E8\uFF0C\u4E3A\u5168\u961F\u52A0\u4E0A\u8584\u76FE\u3002",
      cost: 100,
      cooldown: 3,
      target: "allies",
      scale: "def",
      ratio: 0.5,
      shield: true
    }),
    skill({ id: "quan-passive", name: "\u5B88\u9E93", slot: "passive", desc: "\u9632\u5FA1\u63D0\u9AD8\u3002", passive: "def10" })
  ]
});
var TEMPLATES = [
  ling,
  shen,
  tie,
  huo,
  su,
  bai,
  ye,
  liu,
  gu,
  xieFrost,
  qi,
  wei,
  wen,
  ji,
  luWusheng,
  yan,
  jinni,
  deer,
  jiao,
  luan,
  gui,
  diao,
  xi,
  xie,
  mang,
  yuan,
  xiong,
  liyu,
  ao,
  shuang,
  fen,
  niu,
  ya,
  shishi,
  e,
  xiang,
  quan
];
var map2 = new Map(TEMPLATES.map((item) => [item.id, item]));
function templateOf(id) {
  const found = map2.get(id);
  if (!found) throw new Error(`\u627E\u4E0D\u5230\u89D2\u8272\uFF1A${id}`);
  return found;
}
var DISCIPLES = TEMPLATES.filter((item) => item.kind === "disciple");
var BEASTS = TEMPLATES.filter((item) => item.kind === "beast");
var OFFICIAL_BEASTS = BEASTS.filter((item) => item.id !== "qingzhang-quan");
var STARTER_BEAST_ID = "qingzhang-quan";
var STARTER_DISCIPLES = ["tie-wushuang", "ling-qingqiu", "su-wanqing", "ye-wuhen"];
var DISCIPLE_UNLOCKS = {
  yunyan: ["shen-wuya", "huo-lieshan"],
  qingtan: ["bai-lu", "liu-anxiang"],
  gukou: ["gu-changkong", "qi-zhanguan"],
  xianyue: ["wen-jian", "xie-shuangbai"],
  leipo: ["wei-hongzhuang", "lu-wusheng"],
  jindan: ["ji-qingluo", "yan-chuanyang"]
};
var RECOMMENDED_FIELD = [
  "tie-wushuang",
  "ling-qingqiu",
  "su-wanqing",
  "ye-wuhen",
  "shen-wuya",
  "huo-lieshan",
  "gu-changkong",
  "qi-zhanguan",
  "wei-hongzhuang"
];
var RECOMMENDED_BENCH = [
  "bai-lu",
  "wen-jian",
  "liu-anxiang",
  "xie-shuangbai",
  "lu-wusheng",
  "ji-qingluo",
  "yan-chuanyang"
];
var GIFT = { stones: 240, cultivation: 120, scrolls: 2, pills: 2, points: 0 };
function foe2(name, templateId, rank, layer, scale, position, onField = true, extra = {}) {
  return { name, templateId, rank, layer, scale, position, onField, ...extra };
}
var ARENAS = [
  {
    id: "luoxia",
    school: "\u843D\u971E\u5251\u5E90",
    master: "\u5468\u665A\u6674",
    intro: "\u5251\u5E90\u53CC\u5251\u5E76\u7ACB\uFF0C\u62A4\u536B\u628A\u524D\u6392\u5B88\u5F97\u5F88\u6B7B\u3002",
    reward: { stones: 170, cultivation: 0, scrolls: 1, pills: 0, points: 24 },
    enemies: [
      foe2("\u94C1\u62A4\u536B", "tie-wushuang", 0, 4, 0.9, 0),
      foe2("\u5200\u4F8D", "huo-lieshan", 0, 4, 0.88, 1),
      foe2("\u91D1\u7FBD", "shijin-diao", 0, 4, 0.92, 2, true, { bond: 3 }),
      foe2("\u5468\u665A\u6674", "ling-qingqiu", 0, 5, 0.94, 3, true, { bond: 2, strategy: "\u6B8B\u8840\u4F18\u5148" }),
      foe2("\u8D75\u6E05\u5546", "shen-wuya", 0, 4, 0.9, 4),
      foe2("\u836F\u4F8D", "su-wanqing", 0, 4, 0.88, 5)
    ]
  },
  {
    id: "xuantie",
    school: "\u7384\u94C1\u5C71\u5E84",
    master: "\u9A6C\u9B41",
    intro: "\u5E84\u91CC\u7684\u5200\u548C\u9F9F\u90FD\u539A\uFF0C\u91D1\u730A\u4E13\u95E8\u62C6\u7532\u3002",
    reward: { stones: 210, cultivation: 0, scrolls: 1, pills: 0, points: 32 },
    enemies: [
      foe2("\u9A6C\u9B41", "tie-wushuang", 0, 7, 0.96, 0),
      foe2("\u9547\u5C71\u9F9F", "zhenyue-xuangui", 0, 7, 0.96, 1),
      foe2("\u970D\u86EE", "huo-lieshan", 0, 7, 0.96, 2),
      foe2("\u5200\u5F92", "huo-lieshan", 0, 6, 0.92, 3),
      foe2("\u7834\u7532\u730A", "pojun-jinni", 0, 7, 0.98, 4),
      foe2("\u533B\u5F92", "su-wanqing", 0, 6, 0.92, 5),
      foe2("\u5E84\u4E01", "shen-wuya", 0, 6, 0.9, 6, false)
    ]
  },
  {
    id: "biluo",
    school: "\u78A7\u843D\u533B\u820D",
    master: "\u6E29\u5982\u8A00",
    intro: "\u533B\u820D\u4E0D\u6025\u7740\u5206\u80DC\u8D1F\uFF0C\u6728\u706B\u76F8\u90BB\uFF0C\u6CBB\u7597\u6E90\u6E90\u4E0D\u65AD\u3002",
    reward: { stones: 250, cultivation: 0, scrolls: 2, pills: 0, points: 40 },
    enemies: [
      foe2("\u62A4\u820D\u5200\u536B", "tie-wushuang", 0, 9, 1, 0),
      foe2("\u820D\u4E2D\u836F\u7AE5", "bai-lu", 0, 8, 0.96, 2),
      foe2("\u6E29\u5982\u8A00", "su-wanqing", 0, 9, 1.02, 3),
      foe2("\u9752\u68A7\u5E7C\u9E7F", "qingwu-linglu", 0, 8, 1, 4),
      foe2("\u820D\u4E2D\u706B\u9E3E", "chiyan-luan", 0, 8, 1, 5),
      foe2("\u5DE1\u62A4", "huo-lieshan", 0, 8, 0.96, 1),
      foe2("\u6C34\u7AE5", "xuan-shui-jiao", 0, 8, 0.96, 6, false)
    ]
  },
  {
    id: "youming",
    school: "\u5E7D\u51A5\u9601",
    master: "\u8C22\u5B64\u9E3F",
    intro: "\u9601\u4E2D\u4EBA\u4E13\u6253\u540E\u6392\uFF0C\u6C34\u91D1\u76F8\u751F\uFF0C\u63A7\u5236\u5F88\u5BC6\u3002",
    reward: { stones: 310, cultivation: 0, scrolls: 2, pills: 0, points: 52 },
    enemies: [
      foe2("\u91D1\u7FBD\u536B", "shijin-diao", 1, 2, 0.94, 0),
      foe2("\u9601\u4E2D\u6C34\u86DF", "xuan-shui-jiao", 1, 2, 0.96, 1),
      foe2("\u94C1\u95F8", "tie-wushuang", 1, 1, 0.92, 2),
      foe2("\u8C22\u5B64\u9E3F", "ye-wuhen", 1, 3, 0.98, 3, true, { strategy: "\u540E\u6392\u4F18\u5148" }),
      foe2("\u6697\u9999\u4F7F", "liu-anxiang", 1, 2, 0.94, 4),
      foe2("\u5251\u5BA2", "shen-wuya", 1, 1, 0.92, 5),
      foe2("\u66FF\u8865\u5200\u536B", "huo-lieshan", 1, 1, 0.9, 6, false),
      foe2("\u66FF\u8865\u533B\u4FEE", "bai-lu", 1, 1, 0.9, 7, false)
    ]
  },
  {
    id: "wuling",
    school: "\u4E94\u7075\u5C71",
    master: "\u88F4\u7167",
    intro: "\u6728\u706B\u571F\u91D1\u6328\u5728\u4E00\u8D77\uFF0C\u5251\u4FEE\u4E0E\u91D1\u730A\u8FD8\u7ED3\u4E86\u7075\u5951\u3002",
    reward: { stones: 390, cultivation: 0, scrolls: 3, pills: 1, points: 68 },
    enemies: [
      foe2("\u5C71\u4E2D\u7075\u9E7F", "qingwu-linglu", 1, 6, 0.98, 0),
      foe2("\u5C71\u4E2D\u706B\u9E3E", "chiyan-luan", 1, 6, 1, 1),
      foe2("\u5C71\u4E2D\u7384\u9F9F", "zhenyue-xuangui", 1, 6, 1, 2),
      foe2("\u88F4\u7167", "ling-qingqiu", 1, 7, 1.04, 3, true, { bond: 5 }),
      foe2("\u88F4\u6E05\u5546", "shen-wuya", 1, 6, 1, 4),
      foe2("\u5C71\u4E2D\u91D1\u730A", "pojun-jinni", 1, 7, 1.02, 5, true, { bond: 3 }),
      foe2("\u5C71\u4E2D\u533B\u4FEE", "su-wanqing", 1, 5, 0.96, 6, false),
      foe2("\u5C71\u4E2D\u5200\u536B", "tie-wushuang", 1, 6, 1, 7, false),
      foe2("\u5C71\u4E2D\u523A\u5BA2", "ye-wuhen", 1, 6, 1, 8, false)
    ]
  }
];
function stageOf(id) {
  const found = STAGES.find((item) => item.id === id);
  if (!found) throw new Error(`\u627E\u4E0D\u5230\u8BD5\u5251\uFF1A${id}`);
  return found;
}
function arenaOf(id) {
  const found = ARENAS.find((item) => item.id === id);
  if (!found) throw new Error(`\u627E\u4E0D\u5230\u5BF9\u624B\uFF1A${id}`);
  return found;
}
function defaultTactic(id, strategy, sub) {
  const tpl = templateOf(id);
  return {
    priority: [...tpl.priority],
    strategy: strategy != null ? strategy : tpl.strategy,
    sub: sub != null ? sub : tpl.sub
  };
}

// src/vendor/types.ts
var REALMS = ["\u70BC\u6C14", "\u7B51\u57FA", "\u91D1\u4E39"];
var BEAST_STAGES = ["\u5E7C\u517D", "\u7075\u517D", "\u745E\u517D"];

// src/vendor/logic/guide.ts
var _a, _b;
var FIRST_STAGE_ID = (_b = (_a = STAGES[0]) == null ? void 0 : _a.id) != null ? _b : "shanmen";
var LING_ID = "ling-qingqiu";
var LOCK_FORMATION = "\u8BF7\u5148\u770B\u8FC7\u5F1F\u5B50";
var LOCK_ARENA = "\u8BF7\u5148\u786E\u8BA4\u5E03\u9635";
var LOCK_LATE = "\u901A\u8FC7\u7B2C\u4E00\u573A\u8BD5\u5251\u540E\u5F00\u653E";
function formationUnlocked(save2) {
  return save2.guideStep === "formation" || save2.guideStep === "trial" || save2.guideStep === "done";
}
function arenaUnlocked(save2) {
  return save2.guideStep === "trial" || save2.guideStep === "done";
}
function lateSystemsUnlocked(save2) {
  return save2.guideStep === "done";
}
function formationLock(save2) {
  return formationUnlocked(save2) ? null : LOCK_FORMATION;
}
function arenaLock(save2) {
  return arenaUnlocked(save2) ? null : LOCK_ARENA;
}
function lateLock(save2) {
  return lateSystemsUnlocked(save2) ? null : LOCK_LATE;
}
function beginGuide(save2) {
  if (save2.guideStep !== "welcome") return save2;
  return { ...save2, guideStep: "claim" };
}
function noteDiscipleOpened(save2, id) {
  if (save2.guideStep !== "disciple" || id !== LING_ID) return save2;
  return { ...save2, guideStep: "formation" };
}
function confirmFormation(save2) {
  if (save2.guideStep !== "formation") return save2;
  return { ...save2, guideStep: "trial" };
}
function coachTarget(save2, page, idleEmpty) {
  if (save2.guideStep === "welcome" || save2.guideStep === "done") return null;
  if (page.name === "battle") return null;
  if (save2.guideStep === "claim") {
    if (page.name !== "home") return { key: "tab-home", text: "\u56DE\u5230\u5B97\u95E8\uFF0C\u5148\u9886\u53D6\u7ACB\u5B97\u8584\u793C\u4E0E\u6302\u673A\u4FEE\u4E3A\u3002", tab: true };
    if (!save2.giftClaimed) return { key: "gift-claim", text: "\u5148\u628A\u7ACB\u5B97\u8584\u793C\u6536\u5165\u5E93\u623F\u3002" };
    if (!idleEmpty) return { key: "idle-claim", text: "\u518D\u9886\u53D6\u5C71\u4E2D\u6302\u673A\u6240\u5F97\u3002" };
    return null;
  }
  if (save2.guideStep === "disciple") {
    if (page.name === "disciple" && page.id === LING_ID) return null;
    if (page.name === "disciples") return { key: "disciple-ling-qingqiu", text: "\u6253\u5F00\u51CC\u6E05\u79CB\u7684\u8BE6\u60C5\uFF0C\u770B\u770B\u8FD9\u4F4D\u5F00\u573A\u5F1F\u5B50\u3002" };
    if (page.name === "home") return { key: "home-disciples", text: "\u53BB\u5F1F\u5B50\u540D\u518C\u770B\u770B\u51CC\u6E05\u79CB\u3002" };
    return { key: "tab-disciples", text: "\u53BB\u5F1F\u5B50\u540D\u518C\u770B\u770B\u51CC\u6E05\u79CB\u3002", tab: true };
  }
  if (save2.guideStep === "formation") {
    if (page.name === "disciple" && page.id === LING_ID) return null;
    if (page.name === "home") return { key: "home-formation", text: "\u5E03\u9635\u5DF2\u5F00\u653E\uFF0C\u53BB\u786E\u8BA4\u8FD9\u5957\u5F00\u573A\u9635\u5BB9\u3002" };
    if (page.name !== "formation") return { key: "tab-formation", text: "\u5E03\u9635\u5DF2\u5F00\u653E\uFF0C\u53BB\u786E\u8BA4\u8FD9\u5957\u5F00\u573A\u9635\u5BB9\u3002", tab: true };
    return { key: "confirm-formation", text: "\u786E\u8BA4\u8FD9\u5957\u5F00\u573A\u9635\u5BB9\uFF0C\u4FBF\u53EF\u524D\u5F80\u8BD5\u5251\u3002" };
  }
  if (save2.guideStep === "trial") {
    if (page.name === "home") return { key: "home-arena", text: "\u8BD5\u5251\u5DF2\u5F00\u653E\uFF0C\u53BB\u6253\u7B2C\u4E00\u573A\u8BD5\u5251\u3002" };
    if (page.name !== "arena") return { key: "tab-arena", text: "\u8BD5\u5251\u5DF2\u5F00\u653E\uFF0C\u53BB\u6253\u7B2C\u4E00\u573A\u8BD5\u5251\u3002", tab: true };
    return { key: "stage-shanmen", text: "\u51FA\u6218\u5C71\u95E8\u8BD5\u5251\uFF0C\u628A\u5F00\u573A\u9635\u5BB9\u8BD5\u4E00\u904D\u3002" };
  }
  return null;
}

// src/vendor/logic/time.ts
function todayKey(date = /* @__PURE__ */ new Date()) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// src/vendor/logic/askling.ts
var INCENSE_DAILY = 3;
var INCENSE_CAP = 10;
var ASK_SINGLE_COST = 1;
var ASK_TEN_COST = 10;
var PITY_ZHEN = 30;
var STAR_BONUS = 0.06;
var STAR_PERFECT = 5;
var UNLOCK_STAGE_ID = "yunyan";
var BAO_STAGE_ID = "qingtan";
var ZHEN_STAGE_ID = "leipo";
var INCENSE_CLEAR_STAGES = new Set(
  [5, 10, 15, 20, 25, 30].map((n) => {
    var _a5;
    return (_a5 = STAGES[n - 1]) == null ? void 0 : _a5.id;
  }).filter(Boolean)
);
var ESSENCE_GAIN = {
  \u51E1: 0,
  \u7075: 10,
  \u5B9D: 20,
  \u73CD: 40
};
var RAW_QUALITY_WEIGHT = {
  \u51E1: 0,
  \u7075: 70,
  \u5B9D: 25,
  \u73CD: 5
};
function stepAskRand(seed) {
  const next = Math.imul(seed, 1664525) + 1013904223 | 0;
  return { value: (next >>> 0) / 4294967296, seed: next };
}
function askUnlocked(save2) {
  return Boolean(save2.cleared[UNLOCK_STAGE_ID]);
}
function clampStar(star) {
  if (!Number.isFinite(star)) return 1;
  return Math.max(1, Math.min(STAR_PERFECT, Math.round(star)));
}
function starMultiplier(star) {
  return 1 + (clampStar(star) - 1) * STAR_BONUS;
}
function beastQuality(template) {
  var _a5;
  return (_a5 = template.quality) != null ? _a5 : "\u51E1";
}
function poolQualities(save2) {
  const list = [];
  if (save2.cleared[UNLOCK_STAGE_ID]) list.push("\u7075");
  if (save2.cleared[BAO_STAGE_ID]) list.push("\u5B9D");
  if (save2.cleared[ZHEN_STAGE_ID]) list.push("\u73CD");
  return list;
}
function qualityWeights(qualities) {
  const allowed = new Set(qualities);
  const raw = {
    \u51E1: 0,
    \u7075: allowed.has("\u7075") ? RAW_QUALITY_WEIGHT.\u7075 : 0,
    \u5B9D: allowed.has("\u5B9D") ? RAW_QUALITY_WEIGHT.\u5B9D : 0,
    \u73CD: allowed.has("\u73CD") ? RAW_QUALITY_WEIGHT.\u73CD : 0
  };
  const sum = raw.\u7075 + raw.\u5B9D + raw.\u73CD;
  if (sum <= 0) return { \u51E1: 0, \u7075: 0, \u5B9D: 0, \u73CD: 0 };
  return { \u51E1: 0, \u7075: raw.\u7075 / sum, \u5B9D: raw.\u5B9D / sum, \u73CD: raw.\u73CD / sum };
}
function highestPoolQuality(qualities) {
  if (qualities.includes("\u73CD")) return "\u73CD";
  if (qualities.includes("\u5B9D")) return "\u5B9D";
  if (qualities.includes("\u7075")) return "\u7075";
  return null;
}
function addIncense(save2, amount) {
  if (amount <= 0) return { save: save2, gained: 0 };
  const room = Math.max(0, INCENSE_CAP - save2.incense);
  const gained = Math.min(room, amount);
  if (gained <= 0) return { save: save2, gained: 0 };
  return { save: { ...save2, incense: save2.incense + gained }, gained };
}
function firstClearIncense(stageId) {
  return INCENSE_CLEAR_STAGES.has(stageId) ? 2 : 0;
}
function canClaimIncense(save2, today = todayKey()) {
  if (!askUnlocked(save2)) return { ok: false, reason: "\u5C71\u95E8\u95EE\u7075\u5C1A\u672A\u5F00\u653E\u3002" };
  if (save2.incenseClaimDate === today) return { ok: false, reason: "\u4ECA\u65E5\u95EE\u7075\u9999\u5DF2\u7ECF\u9886\u8FC7\u3002" };
  if (save2.incense >= INCENSE_CAP) return { ok: false, reason: "\u95EE\u7075\u9999\u5DF2\u79EF\u6EE1\u5341\u70B7\uFF0C\u5148\u7528\u6389\u4E00\u4E9B\u518D\u9886\u3002" };
  return { ok: true };
}
function claimDailyIncense(save2, today = todayKey()) {
  const gate = canClaimIncense(save2, today);
  if (!gate.ok) return { save: save2, error: gate.reason };
  const { save: next, gained } = addIncense(save2, INCENSE_DAILY);
  return {
    save: { ...next, incenseClaimDate: today },
    note: gained < INCENSE_DAILY ? `\u9886\u5230\u95EE\u7075\u9999 ${gained} \u70B7\uFF0C\u5DF2\u79EF\u81F3\u4E0A\u9650\u3002` : `\u9886\u5230\u95EE\u7075\u9999 ${gained} \u70B7\u3002`
  };
}
function grantStarterBeast(save2) {
  if (!askUnlocked(save2)) return { save: save2, granted: false };
  if (save2.beasts[STARTER_BEAST_ID]) return { save: save2, granted: false };
  return { save: grantOwnedBeast(save2, STARTER_BEAST_ID, 1), granted: true };
}
function grantOwnedBeast(save2, id, star = 1) {
  var _a5;
  const template = templateOf(id);
  if (template.kind !== "beast") return save2;
  const progress = {
    stage: "\u5E7C\u517D",
    level: 1,
    star: id === STARTER_BEAST_ID ? 1 : clampStar(star)
  };
  return {
    ...save2,
    beasts: { ...save2.beasts, [id]: progress },
    tactics: { ...save2.tactics, [id]: { priority: [...template.priority], strategy: template.strategy, sub: template.sub } },
    arts: { ...save2.arts, [id]: (_a5 = save2.arts[id]) != null ? _a5 : 1 }
  };
}
function pickOfQuality(quality, rng2) {
  const pool = OFFICIAL_BEASTS.filter((beast) => beastQuality(beast) === quality);
  const index = Math.min(pool.length - 1, Math.floor(rng2() * pool.length));
  return pool[index];
}
function rollQuality(weights, rng2) {
  const roll = rng2();
  let acc = 0;
  for (const quality of ["\u7075", "\u5B9D", "\u73CD"]) {
    acc += weights[quality];
    if (roll < acc) return quality;
  }
  if (weights.\u5B9D > 0) return "\u5B9D";
  return "\u7075";
}
function applyAskResult(save2, template) {
  const quality = beastQuality(template);
  const essence = ESSENCE_GAIN[quality];
  if (save2.beasts[template.id]) {
    const essences = { ...save2.essences };
    if (quality === "\u7075" || quality === "\u5B9D" || quality === "\u73CD") essences[quality] += essence;
    return {
      save: { ...save2, essences },
      result: { id: template.id, name: template.name, quality, kind: "essence", essence }
    };
  }
  return {
    save: grantOwnedBeast(save2, template.id, 1),
    result: { id: template.id, name: template.name, quality, kind: "new", essence: 0 }
  };
}
function consumePityDraw(state, qualities, forced, rng2) {
  state.askCount += 1;
  const weights = qualityWeights(qualities);
  let quality = forced;
  if (!quality) {
    if (qualities.includes("\u73CD") && state.askCount >= PITY_ZHEN) quality = "\u73CD";
    else quality = rollQuality(weights, rng2);
  }
  if (quality === "\u73CD") state.askCount = 0;
  return quality;
}
function drawMany(save2, times, rng2) {
  const qualities = poolQualities(save2);
  const highest = highestPoolQuality(qualities);
  if (!highest || times <= 0) return { save: save2, results: [] };
  const state = { save: save2, askCount: save2.askCount, seed: save2.askSeed };
  const roll = rng2 != null ? rng2 : (() => {
    const next2 = stepAskRand(state.seed);
    state.seed = next2.seed;
    return next2.value;
  });
  const drawn = [];
  let gotHighest = false;
  for (let i = 0; i < times; i += 1) {
    const last = i === times - 1;
    const force = last && highest !== "\u7075" && !gotHighest ? highest : null;
    const quality = consumePityDraw(state, qualities, force, roll);
    if (quality === highest) gotHighest = true;
    drawn.push(quality);
  }
  let next = state.save;
  const results = [];
  for (const quality of drawn) {
    const template = pickOfQuality(quality, roll);
    const applied = applyAskResult(next, template);
    next = applied.save;
    results.push(applied.result);
  }
  return {
    save: { ...next, askCount: state.askCount, askSeed: rng2 ? next.askSeed : state.seed },
    results
  };
}
function performAsk(save2, times, rng2) {
  if (!askUnlocked(save2)) return { save: save2, results: [], error: "\u5C71\u95E8\u95EE\u7075\u5C1A\u672A\u5F00\u653E\u3002" };
  if (poolQualities(save2).length === 0) return { save: save2, results: [], error: "\u95EE\u7075\u6C60\u5C1A\u672A\u5F00\u653E\u3002" };
  const cost = times === 10 ? ASK_TEN_COST : ASK_SINGLE_COST;
  if (times === 10 && save2.incense < ASK_TEN_COST) {
    return { save: save2, results: [], error: `\u5341\u95EE\u9700\u95EE\u7075\u9999 ${ASK_TEN_COST} \u70B7\uFF0C\u773C\u4E0B\u53EA\u6709 ${save2.incense} \u70B7\u3002` };
  }
  if (save2.incense < cost) return { save: save2, results: [], error: "\u95EE\u7075\u9999\u4E0D\u8DB3\u3002" };
  const drawn = drawMany({ ...save2, incense: save2.incense - cost }, times, rng2);
  const fresh = drawn.results.filter((row) => row.kind === "new").length;
  const essenceRows = drawn.results.filter((row) => row.kind === "essence");
  const note = times === 1 ? describeOne(drawn.results[0]) : `\u5341\u95EE\u5B8C\u6210\uFF1A\u65B0\u5F97 ${fresh} \u53EA\uFF0C\u5316\u4E3A\u7075\u9B44 ${essenceRows.length} \u6B21\u3002`;
  return { save: drawn.save, results: drawn.results, note };
}
function describeOne(result) {
  if (!result) return "\u95EE\u7075\u672A\u6709\u7ED3\u679C\u3002";
  if (result.kind === "new") return `\u95EE\u7075\u5F97\u300C${result.name}\u300D\uFF08${result.quality}\u54C1\uFF0C\u4E00\u661F\uFF09\u3002`;
  return `\u518D\u5F97\u300C${result.name}\u300D\uFF0C\u5316\u4E3A${result.quality}\u9B44 ${result.essence}\u3002`;
}
function withIncenseReward(reward, incense) {
  var _a5;
  if (incense <= 0) return reward;
  return { ...reward, incense: ((_a5 = reward.incense) != null ? _a5 : 0) + incense };
}

// src/vendor/logic/dispatch.ts
var DISPATCH_TASKS = [
  {
    id: "shanmen-xunye",
    name: "\u5C71\u95E8\u5DE1\u591C",
    blurb: "\u5165\u591C\u540E\u6CBF\u9752\u9704\u5C71\u95E8\u8D70\u4E00\u906D\uFF0C\u7167\u770B\u706F\u7B3C\u4E0E\u95E8\u7981\u3002",
    need: "\u4EFB\u610F\u4E00\u540D\u5F1F\u5B50",
    slots: 1,
    durationMs: 30 * 60 * 1e3,
    allow: "disciple",
    reward: { stones: 60, cultivation: 12, scrolls: 0, pills: 0, points: 0 }
  },
  {
    id: "baicao-caiyao",
    name: "\u767E\u8349\u91C7\u836F",
    blurb: "\u5165\u8C37\u4E2D\u91C7\u4E00\u628A\u6E05\u9732\u8349\u836F\uFF0C\u5907\u4F5C\u7075\u517D\u4E39\u7684\u5E95\u6599\u3002",
    need: "\u4E00\u540D\u767E\u8349\u533B\u8C37\u5F1F\u5B50",
    slots: 1,
    durationMs: 2 * 60 * 60 * 1e3,
    allow: "disciple",
    sect: "\u767E\u8349\u533B\u8C37",
    reward: { stones: 20, cultivation: 80, scrolls: 0, pills: 1, points: 0 }
  },
  {
    id: "guanmo-lunjian",
    name: "\u89C2\u6469\u8BBA\u5251",
    blurb: "\u5230\u5C71\u524D\u542C\u4E00\u573A\u8BBA\u5251\uFF0C\u628A\u62DB\u5F0F\u8BB0\u5728\u6B8B\u5377\u4E0A\u3002",
    need: "\u4E24\u540D\u5F1F\u5B50\u6216\u7075\u5BA0",
    slots: 2,
    durationMs: 4 * 60 * 60 * 1e3,
    allow: "any",
    reward: { stones: 160, cultivation: 0, scrolls: 1, pills: 0, points: 0, incense: 1 }
  }
];
function taskOf(id) {
  var _a5;
  return (_a5 = DISPATCH_TASKS.find((task) => task.id === id)) != null ? _a5 : null;
}
function jobOf(save2, taskId) {
  return save2.dispatchJobs.find((job) => job.taskId === taskId);
}
function isDispatched(save2, unitId) {
  return save2.dispatchJobs.some((job) => job.members.includes(unitId));
}
function onFormation(save2, unitId) {
  return save2.field.includes(unitId) || save2.bench.includes(unitId);
}
function dispatchStatus(save2, taskId, now) {
  const job = jobOf(save2, taskId);
  if (job) return now >= job.endsAt ? "ready" : "running";
  const today = todayKey(new Date(now));
  if (save2.dispatchClaimed[taskId] === today) return "claimed";
  return "idle";
}
function dispatchCandidates(task, save2) {
  const disciples = DISCIPLES.filter((unit2) => save2.disciples[unit2.id]);
  const pool = task.allow === "disciple" ? disciples : [...disciples, ...BEASTS.filter((beast) => save2.beasts[beast.id])];
  return pool.filter((unit2) => {
    if (task.sect && unit2.kind === "disciple" && unit2.sect !== task.sect) return false;
    return true;
  });
}
function autoDispatchSelection(save2, taskId, now) {
  var _a5;
  const task = taskOf(taskId);
  if (lateLock(save2) || !task || dispatchStatus(save2, taskId, now) !== "idle") {
    return { members: [], error: (_a5 = dispatchReason(save2, taskId, [], now)) != null ? _a5 : "\u6CA1\u6709\u8FD9\u9879\u4EFB\u52A1" };
  }
  const pool = dispatchCandidates(task, save2);
  const available = pool.filter((unit2) => !isDispatched(save2, unit2.id) && !onFormation(save2, unit2.id));
  if (available.length < task.slots) {
    if (task.sect && !pool.length) return { members: [], error: `\u6682\u65E0\u7A7A\u95F2${task.sect}\u5F1F\u5B50` };
    if (!pool.length) return { members: [], error: task.allow === "disciple" ? "\u5C1A\u672A\u6301\u6709\u5408\u683C\u5F1F\u5B50" : "\u5C1A\u672A\u6301\u6709\u5408\u683C\u4EBA\u9009" };
    return { members: [], error: "\u5408\u683C\u7A7A\u95F2\u4EBA\u9009\u4E0D\u8DB3" };
  }
  return { members: available.slice(0, task.slots).map((unit2) => unit2.id) };
}
function startAutoDispatch(save2, taskId, now) {
  const plan = autoDispatchSelection(save2, taskId, now);
  if (plan.error) return { save: save2, error: plan.error };
  return startDispatch(save2, taskId, plan.members, now);
}
function uniqueMembers(members) {
  return [...new Set(members.filter(Boolean))];
}
function dispatchReason(save2, taskId, members, now) {
  const locked = lateLock(save2);
  if (locked) return locked;
  const task = taskOf(taskId);
  if (!task) return "\u6CA1\u6709\u8FD9\u9879\u4EFB\u52A1";
  const status = dispatchStatus(save2, taskId, now);
  if (status === "running") return "\u6B64\u4EFB\u52A1\u6B63\u5728\u8FDB\u884C";
  if (status === "ready") return "\u8BF7\u5148\u9886\u53D6\u5B8C\u6210\u7684\u5956\u52B1";
  if (status === "claimed") return "\u4ECA\u65E5\u5DF2\u9886\u53D6\uFF0C\u660E\u65E5\u518D\u6D3E";
  const picked = uniqueMembers(members);
  if (picked.length !== task.slots) return task.slots === 1 ? "\u987B\u6D3E\u51FA\u4E00\u4EBA" : `\u987B\u6D3E\u51FA ${task.slots} \u4EBA`;
  for (const id of picked) {
    let template;
    try {
      template = templateOf(id);
    } catch (e2) {
      return "\u627E\u4E0D\u5230\u6B64\u4EBA";
    }
    if (!template) return "\u627E\u4E0D\u5230\u6B64\u4EBA";
    if (task.allow === "disciple" && template.kind !== "disciple") return "\u987B\u6D3E\u51FA\u4E00\u540D\u5F1F\u5B50";
    if (task.sect && (template.kind !== "disciple" || template.sect !== task.sect)) {
      return `\u987B\u6D3E\u51FA\u4E00\u540D${task.sect}\u5F1F\u5B50`;
    }
    if (template.kind === "beast" && !save2.beasts[id]) return "\u5C1A\u672A\u5F97\u5230\u6B64\u7075\u5BA0";
    if (template.kind === "disciple" && !save2.disciples[id]) return "\u5C1A\u672A\u6536\u7EB3\u6B64\u5F1F\u5B50";
    if (isDispatched(save2, id)) return `${template.name}\u6B63\u5728\u6D3E\u9063\u4E2D`;
    if (onFormation(save2, id)) return `${template.name}\u5DF2\u5728\u9635\u4E0A\uFF0C\u8BF7\u5148\u64A4\u4E0B`;
  }
  return null;
}
function startDispatch(save2, taskId, members, now) {
  const task = taskOf(taskId);
  const error = dispatchReason(save2, taskId, members, now);
  if (!task || error) return { save: save2, error: error != null ? error : "\u6CA1\u6709\u8FD9\u9879\u4EFB\u52A1" };
  const picked = uniqueMembers(members);
  const job = {
    taskId,
    members: picked,
    startedAt: now,
    endsAt: now + task.durationMs
  };
  return {
    save: { ...save2, dispatchJobs: [...save2.dispatchJobs.filter((item) => item.taskId !== taskId), job] },
    note: `\u5DF2\u6D3E\u51FA\uFF1A${task.name}`
  };
}

// src/vendor/logic/inventory.ts
function itemOf(inventory, id) {
  var _a5;
  if (!id) return null;
  return (_a5 = inventory.find((item) => item.id === id)) != null ? _a5 : null;
}
function statsFromItems(items) {
  var _a5, _b2;
  let hp = 0;
  let atk = 0;
  let def2 = 0;
  let spd = 0;
  let crit = 0;
  for (const item of items) {
    if (!item || item.kind === "\u6750\u6599") continue;
    hp += item.hp;
    atk += item.atk;
    def2 += item.def;
    spd += item.spd;
    crit += item.crit;
    if (item.effect === "crit") crit += (_a5 = item.effectValue) != null ? _a5 : 0;
    if (item.effect === "spd") spd += (_b2 = item.effectValue) != null ? _b2 : 0;
  }
  return { hp, atk, def: def2, spd, crit };
}
function equippedItems(progress, inventory) {
  return [
    itemOf(inventory, progress.weaponId),
    itemOf(inventory, progress.armorId),
    itemOf(inventory, progress.charmId),
    itemOf(inventory, progress.fabaoId)
  ];
}
function enhanceBonuses(kind, levels) {
  if (kind === "\u5175\u5668") return { hp: 0, atk: 12 * levels, def: 0, spd: 0, crit: 0 };
  if (kind === "\u7532\u80C4") return { hp: 80 * levels, atk: 0, def: 8 * levels, spd: 0, crit: 0 };
  if (kind === "\u7075\u4F69") return { hp: 40 * levels, atk: 0, def: 0, spd: 3 * levels, crit: 2 * levels };
  if (kind === "\u6CD5\u5B9D") return { hp: 20 * levels, atk: 4 * levels, def: 2 * levels, spd: 1 * levels, crit: 1 * levels };
  return { hp: 0, atk: 0, def: 0, spd: 0, crit: 0 };
}
function statsAtLevel(def2, level) {
  const bonus = enhanceBonuses(def2.kind, Math.max(0, Math.min(ENHANCE_MAX, level)));
  return {
    hp: def2.hp + bonus.hp,
    atk: def2.atk + bonus.atk,
    def: def2.def + bonus.def,
    spd: def2.spd + bonus.spd,
    crit: def2.crit + bonus.crit
  };
}
var itemSeq = 0;
function newItemId(prefix = "item") {
  itemSeq += 1;
  return `${prefix}-${itemSeq.toString(36)}`;
}
function instantiateItem(def2, level = 0, opts) {
  var _a5, _b2;
  const clamped = Math.max(0, Math.min(ENHANCE_MAX, level));
  return {
    id: (_a5 = opts == null ? void 0 : opts.id) != null ? _a5 : newItemId(def2.id),
    defId: def2.id,
    kind: def2.kind,
    quality: def2.quality,
    name: def2.name,
    level: clamped,
    qty: (_b2 = opts == null ? void 0 : opts.qty) != null ? _b2 : 1,
    effect: def2.effect,
    effectValue: def2.effectValue,
    ...statsAtLevel(def2, clamped)
  };
}
function addItems(inventory, incoming) {
  const next = inventory.map((item) => ({ ...item }));
  for (const item of incoming) {
    if (item.kind === "\u6750\u6599") {
      const existing = next.find((entry) => entry.defId === item.defId && entry.kind === "\u6750\u6599");
      if (existing) {
        existing.qty += item.qty;
        continue;
      }
    }
    next.push({ ...item });
  }
  return next;
}
function enhanceCost(item) {
  var _a5;
  if (item.kind === "\u6750\u6599") return null;
  if (item.level >= ENHANCE_MAX) return null;
  const q = (_a5 = QUALITY_INDEX[item.quality]) != null ? _a5 : 0;
  return {
    stones: Math.round(45 * (item.level + 1) * (1 + q * 0.35)),
    materialId: MATERIAL_BY_QUALITY[item.quality],
    materialQty: 1 + Math.floor(item.level / 2)
  };
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 1831565813;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function rollDrops(drops, seed) {
  var _a5;
  if (!drops.length) return [];
  const random = rng(seed || 1);
  const rolled = [];
  for (const drop2 of drops) {
    if (random() * 100 >= drop2.chance) continue;
    const def2 = itemDefOf(drop2.defId);
    const qty = (_a5 = drop2.qty) != null ? _a5 : 1;
    rolled.push(instantiateItem(def2, 0, { qty }));
  }
  return rolled;
}
function itemStatLines(item) {
  const lines2 = [];
  if (item.kind === "\u6750\u6599") return [`\u53EF\u7528\u4E8E\u5F3A\u5316${item.quality}\u54C1\u88C5\u5907`];
  if (item.atk) lines2.push(`\u653B\u51FB +${item.atk}`);
  if (item.hp) lines2.push(`\u6C14\u8840 +${item.hp}`);
  if (item.def) lines2.push(`\u9632\u5FA1 +${item.def}`);
  if (item.spd) lines2.push(`\u901F\u5EA6 +${item.spd}`);
  if (item.crit) lines2.push(`\u4F1A\u5FC3 +${item.crit}`);
  if (item.effect) {
    const extra = item.effectValue ? `\uFF08${item.effectValue}${item.effect === "shield" || item.effect === "heal" ? "%" : ""}\uFF09` : "";
    lines2.push(`${FABAO_EFFECT_TEXT[item.effect]}${extra}`);
  }
  lines2.push(`\u5F3A\u5316 ${item.level} / ${ENHANCE_MAX}`);
  return lines2;
}

// src/vendor/logic/stats.ts
function growthFactor(rankIndex, layer) {
  const steps = rankIndex * 9 + (layer - 1);
  return 1 + steps * 0.07;
}
function discipleStats(template, progress, inventory = []) {
  const mul = growthFactor(REALMS.indexOf(progress.realm), progress.layer);
  const gear = statsFromItems(equippedItems(progress, inventory));
  return {
    hp: Math.round((template.hp + gear.hp) * mul),
    atk: Math.round((template.atk + gear.atk) * mul),
    def: Math.round((template.def + gear.def) * mul),
    spd: template.spd + gear.spd,
    crit: template.crit + gear.crit
  };
}
function beastStats(template, progress) {
  var _a5;
  const mul = growthFactor(BEAST_STAGES.indexOf(progress.stage), progress.level);
  const stars = starMultiplier((_a5 = progress.star) != null ? _a5 : 1);
  return {
    hp: Math.round(template.hp * mul * stars),
    atk: Math.round(template.atk * mul * stars),
    def: Math.round(template.def * mul * stars),
    spd: template.spd,
    crit: template.crit
  };
}
function scaledStats(template, rank, layer, scale) {
  const mul = growthFactor(rank, layer) * scale;
  return {
    hp: Math.round(template.hp * mul),
    atk: Math.round(template.atk * mul),
    def: Math.round(template.def * mul),
    spd: template.spd,
    crit: template.crit
  };
}
var ART_MAX = 5;
var ART_RATIO_PER_LEVEL = 0.08;
function artMultiplier(level) {
  const clamped = Math.max(1, Math.min(ART_MAX, level));
  return 1 + (clamped - 1) * ART_RATIO_PER_LEVEL;
}

// src/vendor/logic/save.ts
var IDLE_CAP_MS = 12 * 60 * 60 * 1e3;
var CULT_PER_HOUR = 36;
var STONE_PER_HOUR = 24;
function blankProgress() {
  const disciples = {};
  const beasts = {};
  const tactics = {};
  const arts = {};
  for (const id of STARTER_DISCIPLES) {
    disciples[id] = { realm: "\u70BC\u6C14", layer: 1, weaponId: null, armorId: null, charmId: null, fabaoId: null };
    tactics[id] = defaultTactic(id);
    arts[id] = 1;
  }
  return { disciples, beasts, tactics, arts };
}
function isOwned(save2, id) {
  return Boolean(save2.disciples[id] || save2.beasts[id]);
}
function trialCap(stage2) {
  return {
    field: stage2.enemies.filter((enemy) => enemy.onField).length,
    bench: stage2.enemies.filter((enemy) => !enemy.onField).length
  };
}
function currentTrialStage(save2) {
  var _a5, _b2;
  return (_b2 = (_a5 = STAGES.find((stage2) => stageUnlocked(save2, stage2.id) && !save2.cleared[stage2.id])) != null ? _a5 : [...STAGES].reverse().find((stage2) => stageUnlocked(save2, stage2.id))) != null ? _b2 : STAGES[0];
}
function padLine(line, size) {
  const next = line.slice(0, size);
  while (next.length < size) next.push(null);
  return next;
}
function recommendLines(save2) {
  const cap = trialCap(currentTrialStage(save2));
  const field = padLine([], 6);
  const bench = padLine([], 3);
  let fi = 0;
  for (const id of RECOMMENDED_FIELD) {
    if (fi >= cap.field) break;
    if (!isOwned(save2, id) || isDispatched(save2, id)) continue;
    field[fi] = id;
    fi += 1;
  }
  let bi = 0;
  for (const id of RECOMMENDED_BENCH) {
    if (bi >= cap.bench) break;
    if (!isOwned(save2, id) || isDispatched(save2, id)) continue;
    bench[bi] = id;
    bi += 1;
  }
  return { field, bench };
}
function freshSave(now = Date.now()) {
  const blank = blankProgress();
  const save2 = {
    v: 1,
    sectName: "\u9752\u9704\u95E8",
    stones: 480,
    cultivation: 160,
    scrolls: 4,
    pills: 3,
    tokens: 10,
    points: 0,
    tokenDate: todayKey(new Date(now)),
    lastCollectAt: now - 3 * 60 * 60 * 1e3,
    giftClaimed: false,
    guideSeen: false,
    guideStep: "welcome",
    disciples: blank.disciples,
    beasts: blank.beasts,
    bonds: [],
    field: padLine([], 6),
    bench: padLine([], 3),
    tactics: blank.tactics,
    cleared: {},
    arenaWins: {},
    settledNonce: 0,
    master: { realm: "\u70BC\u6C14", layer: 1 },
    arts: blank.arts,
    tutelage: {},
    teachCount: 0,
    dispatchJobs: [],
    dispatchClaimed: {},
    inventory: [],
    incense: 0,
    incenseClaimDate: "",
    incenseBuyDate: "",
    incenseBought: 0,
    essences: { \u7075: 0, \u5B9D: 0, \u73CD: 0 },
    askCount: 0,
    askSeed: now | 0 || 1
  };
  const lines2 = recommendLines(save2);
  return { ...save2, field: lines2.field, bench: lines2.bench };
}
function refreshDaily(save2, now) {
  const today = todayKey(new Date(now));
  if (save2.tokenDate === today) return save2;
  return { ...save2, tokenDate: today, tokens: 10, teachCount: 0 };
}
function idlePending(save2, now = Date.now()) {
  const elapsed = Math.min(IDLE_CAP_MS, Math.max(0, now - save2.lastCollectAt));
  const hours = elapsed / (60 * 60 * 1e3);
  return {
    elapsed,
    capped: now - save2.lastCollectAt >= IDLE_CAP_MS,
    cultivation: Math.floor(hours * CULT_PER_HOUR),
    stones: Math.floor(hours * STONE_PER_HOUR)
  };
}
function collectIdle(save2, now = Date.now()) {
  const gained = idlePending(save2, now);
  if (gained.cultivation <= 0 && gained.stones <= 0) return { save: save2, gained };
  return {
    gained,
    save: {
      ...save2,
      cultivation: save2.cultivation + gained.cultivation,
      stones: save2.stones + gained.stones,
      lastCollectAt: now
    }
  };
}
function claimGift(save2) {
  if (save2.giftClaimed) return save2;
  return {
    ...save2,
    giftClaimed: true,
    stones: save2.stones + GIFT.stones,
    cultivation: save2.cultivation + GIFT.cultivation,
    scrolls: save2.scrolls + GIFT.scrolls,
    pills: save2.pills + GIFT.pills
  };
}
function syncGuide(save2, now = Date.now()) {
  if (save2.guideStep === "claim") {
    const idle = idlePending(save2, now);
    if (save2.giftClaimed && idle.cultivation <= 0 && idle.stones <= 0) {
      return { ...save2, guideStep: "disciple" };
    }
  }
  if (save2.guideStep === "trial" && save2.cleared[FIRST_STAGE_ID]) {
    return { ...save2, guideStep: "done", guideSeen: true };
  }
  return save2;
}
function statsOf(save2, id) {
  var _a5;
  const template = templateOf(id);
  if (template.kind === "disciple") return discipleStats(template, save2.disciples[id], save2.inventory);
  return beastStats(template, (_a5 = save2.beasts[id]) != null ? _a5 : { stage: "\u5E7C\u517D", level: 1, star: 1 });
}
function placeUnit(save2, area, index, id) {
  if (id && !isOwned(save2, id)) {
    return { save: save2, error: "\u5C1A\u672A\u5F97\u5230\u6B64\u4EBA" };
  }
  if (id && isDispatched(save2, id)) {
    return { save: save2, error: `${templateOf(id).name}\u6B63\u5728\u6D3E\u9063\u4E2D\uFF0C\u4E0D\u80FD\u5165\u9635` };
  }
  const field = padLine([...save2.field], 6);
  const bench = padLine([...save2.bench], 3);
  if (id) {
    for (let i = 0; i < field.length; i += 1) if (field[i] === id) field[i] = null;
    for (let i = 0; i < bench.length; i += 1) if (bench[i] === id) bench[i] = null;
  }
  if (area === "field") field[index] = id;
  else bench[index] = id;
  const stage2 = currentTrialStage(save2);
  const cap = trialCap(stage2);
  const fieldCount = field.filter(Boolean).length;
  const benchCount = bench.filter(Boolean).length;
  if (fieldCount > cap.field) {
    return { save: save2, error: `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A\u4E0A\u573A ${cap.field} \u4EBA` };
  }
  if (benchCount > cap.bench) {
    return {
      save: save2,
      error: cap.bench === 0 ? `\u672C\u5173\u300C${stage2.name}\u300D\u4E0D\u8BBE\u66FF\u8865` : `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A ${cap.bench} \u540D\u66FF\u8865`
    };
  }
  return { save: { ...save2, field, bench } };
}
function swapFormationSlots(save2, from, to) {
  var _a5, _b2;
  if (from.area === to.area && from.index === to.index) return { save: save2 };
  const field = padLine([...save2.field], 6);
  const bench = padLine([...save2.bench], 3);
  const line = (p) => p.area === "field" ? field : bench;
  const a = (_a5 = line(from)[from.index]) != null ? _a5 : null;
  const b = (_b2 = line(to)[to.index]) != null ? _b2 : null;
  line(from)[from.index] = b;
  line(to)[to.index] = a;
  const stage2 = currentTrialStage(save2);
  const cap = trialCap(stage2);
  const fieldCount = field.filter(Boolean).length;
  const benchCount = bench.filter(Boolean).length;
  if (fieldCount > cap.field) return { save: save2, error: `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A\u4E0A\u573A ${cap.field} \u4EBA` };
  if (benchCount > cap.bench) {
    return { save: save2, error: cap.bench === 0 ? `\u672C\u5173\u300C${stage2.name}\u300D\u4E0D\u8BBE\u66FF\u8865` : `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A ${cap.bench} \u540D\u66FF\u8865` };
  }
  return { save: { ...save2, field, bench } };
}
function recommendFormation(save2) {
  const lines2 = recommendLines(save2);
  return { ...save2, field: lines2.field, bench: lines2.bench };
}
function formationProblem(save2, mode, id) {
  const fieldIds = save2.field.filter((unitId) => Boolean(unitId));
  const benchIds = save2.bench.filter((unitId) => Boolean(unitId));
  const ids = [...fieldIds, ...benchIds];
  if (new Set(ids).size !== ids.length) return "\u540C\u4E00\u4EBA\u4E0D\u80FD\u5360\u4E24\u4E2A\u4F4D\u7F6E";
  if (mode === "arena") {
    if (save2.field.some((unitId) => !unitId) || save2.field.length < 6) return "\u4E0A\u573A\u9700\u5E03\u6EE1\u516D\u4EBA";
    if (save2.bench.some((unitId) => !unitId) || save2.bench.length < 3) return "\u66FF\u8865\u9700\u5E03\u6EE1\u4E09\u4EBA";
    return null;
  }
  if (mode === "stage") {
    const stage2 = id ? stageOf(id) : currentTrialStage(save2);
    const cap = trialCap(stage2);
    if (fieldIds.length < 1) return "\u81F3\u5C11\u6D3E\u51FA\u4E00\u4EBA\u4E0A\u573A\uFF0C\u624D\u80FD\u51FA\u6218";
    if (fieldIds.length > cap.field) return `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A\u4E0A\u573A ${cap.field} \u4EBA\uFF0C\u8BF7\u5148\u64A4\u4E0B\u591A\u4F59\u7684\u4EBA`;
    if (benchIds.length > cap.bench) {
      return cap.bench === 0 ? `\u672C\u5173\u300C${stage2.name}\u300D\u4E0D\u8BBE\u66FF\u8865\uFF0C\u8BF7\u5148\u64A4\u4E0B\u66FF\u8865` : `\u672C\u5173\u300C${stage2.name}\u300D\u6700\u591A ${cap.bench} \u540D\u66FF\u8865\uFF0C\u8BF7\u5148\u64A4\u4E0B\u591A\u4F59\u7684\u4EBA`;
    }
    for (const unitId of ids) {
      if (!isOwned(save2, unitId)) return "\u9635\u4E2D\u6709\u4EBA\u5C1A\u672A\u5165\u95E8\u6216\u5C1A\u672A\u5F97\u5230\uFF0C\u8BF7\u91CD\u65B0\u5E03\u9635";
      if (isDispatched(save2, unitId)) return `${templateOf(unitId).name}\u6B63\u5728\u6D3E\u9063\u4E2D\uFF0C\u8BF7\u5148\u53EC\u56DE\u6216\u66F4\u6362\u9635\u5BB9`;
    }
    return null;
  }
  return null;
}
function spendToken(save2, now = Date.now()) {
  const current = refreshDaily(save2, now);
  if (current.tokens <= 0) return null;
  return { ...current, tokens: current.tokens - 1 };
}
function grantDisciple(save2, id) {
  var _a5, _b2;
  if (save2.disciples[id]) return save2;
  const template = templateOf(id);
  if (template.kind !== "disciple") return save2;
  return {
    ...save2,
    disciples: {
      ...save2.disciples,
      [id]: { realm: "\u70BC\u6C14", layer: 1, weaponId: null, armorId: null, charmId: null, fabaoId: null }
    },
    tactics: { ...save2.tactics, [id]: (_a5 = save2.tactics[id]) != null ? _a5 : defaultTactic(id) },
    arts: { ...save2.arts, [id]: (_b2 = save2.arts[id]) != null ? _b2 : 1 }
  };
}
function grantStoryDisciples(save2) {
  const granted = [];
  let next = save2;
  for (const id of STARTER_DISCIPLES) {
    if (next.disciples[id]) continue;
    next = grantDisciple(next, id);
    granted.push(id);
  }
  for (const [stageId, ids] of Object.entries(DISCIPLE_UNLOCKS)) {
    if (!next.cleared[stageId]) continue;
    for (const id of ids) {
      if (next.disciples[id]) continue;
      next = grantDisciple(next, id);
      granted.push(id);
    }
  }
  return { save: next, granted };
}
function settleBattle(save2, mode, id, win, nonce) {
  var _a5;
  const sameFight = nonce !== 0 && save2.settledNonce === nonce;
  if (sameFight && !(win && mode === "stage" && !save2.cleared[id])) {
    return { save: save2, reward: null, first: false, drops: [] };
  }
  if (!win) return { save: { ...save2, settledNonce: nonce }, reward: null, first: false, drops: [] };
  if (mode === "stage") {
    const stage2 = stageOf(id);
    const first = !save2.cleared[id];
    let reward = first ? { ...stage2.reward } : { ...stage2.repeat };
    if (first) reward = withIncenseReward(reward, firstClearIncense(id));
    const drops = rollDrops(first ? stage2.drops : stage2.repeatDrops, nonce || 1);
    let next = {
      ...addReward(save2, reward),
      inventory: addItems(save2.inventory, drops),
      cleared: { ...save2.cleared, [id]: true },
      settledNonce: nonce
    };
    const story = first ? grantStoryDisciples(next) : { save: next, granted: [] };
    next = story.save;
    if (first) next = grantStarterBeast(next).save;
    return {
      first,
      reward,
      drops,
      granted: story.granted,
      save: first && id === FIRST_STAGE_ID ? syncGuide(next) : next
    };
  }
  const arena = arenaOf(id);
  return {
    first: false,
    reward: arena.reward,
    drops: [],
    save: {
      ...addReward(save2, arena.reward),
      points: save2.points + arena.reward.points,
      arenaWins: { ...save2.arenaWins, [id]: ((_a5 = save2.arenaWins[id]) != null ? _a5 : 0) + 1 },
      settledNonce: nonce
    }
  };
}
function addReward(save2, reward) {
  const next = {
    ...save2,
    stones: save2.stones + reward.stones,
    cultivation: save2.cultivation + reward.cultivation,
    scrolls: save2.scrolls + reward.scrolls,
    pills: save2.pills + reward.pills
  };
  if (!reward.incense) return next;
  return addIncense(next, reward.incense).save;
}
function stageUnlocked(save2, id) {
  var _a5, _b2;
  const index = STAGES.findIndex((stage2) => stage2.id === id);
  if (index <= 0) return index === 0;
  return Boolean(save2.cleared[(_b2 = (_a5 = STAGES[index - 1]) == null ? void 0 : _a5.id) != null ? _b2 : ""]);
}
function partnerOf(save2, id) {
  const bond = save2.bonds.find((item) => item.beastId === id || item.discipleId === id);
  if (!bond) return null;
  return bond.beastId === id ? bond.discipleId : bond.beastId;
}

// src/vendor/logic/jinni-vfx-events.ts
var published = /* @__PURE__ */ new WeakMap();
var EMPTY = Object.freeze([]);
var jinniVisualEventsFor = (state) => {
  var _a5;
  return (_a5 = published.get(state)) != null ? _a5 : EMPTY;
};
function observeJinniTarget(state, actor, skill2, target) {
  if (actor.templateId !== "pojun-jinni" || actor.kind !== "beast" || skill2.id !== "jinni-active" && skill2.id !== "jinni-ult") return;
  if (!actor.onField || !actor.alive || !target.onField || !target.alive || target.side === actor.side) return;
  const slot3 = (u) => Object.freeze({ side: u.side, position: u.position });
  const old = jinniVisualEventsFor(state);
  const event = Object.freeze({ id: `${state.beat}:jinni:${old.length}`, skillId: skill2.id, casterUid: actor.uid, targetUid: target.uid, casterSlot: slot3(actor), targetSlot: slot3(target) });
  published.set(state, Object.freeze([...old, event]));
}

// src/vendor/logic/batch5-vfx-events.ts
var BATCH5_HIT_TICK = {
  "shen-active": 3,
  "shen-ult": 4,
  "tie-ult": 2,
  "su-ult": 2
};
var ACTOR = {
  "shen-active": "shen-wuya",
  "shen-ult": "shen-wuya",
  "tie-ult": "tie-wushuang",
  "su-ult": "su-wanqing"
};
var published2 = /* @__PURE__ */ new WeakMap();
var EMPTY2 = Object.freeze([]);
var batch5VisualEventsFor = (state) => {
  var _a5;
  return (_a5 = published2.get(state)) != null ? _a5 : EMPTY2;
};
function isBatch5SkillId(id) {
  return id === "shen-active" || id === "shen-ult" || id === "tie-ult" || id === "su-ult";
}
function slot(u) {
  return Object.freeze({ side: u.side, position: u.position });
}
function append(state, actor, skillId, target) {
  const old = batch5VisualEventsFor(state);
  const event = Object.freeze({
    id: `${state.beat}:batch5:${old.length}`,
    skillId,
    casterUid: actor.uid,
    targetUid: target.uid,
    casterSlot: slot(actor),
    targetSlot: slot(target)
  });
  published2.set(state, Object.freeze([...old, event]));
}
function observeBatch5Target(state, actor, skill2, target) {
  if (!isBatch5SkillId(skill2.id) || actor.templateId !== ACTOR[skill2.id]) return;
  if (skill2.id === "shen-active" || skill2.id === "shen-ult") {
    if (!actor.onField || !actor.alive || !target.onField || !target.alive || target.side === actor.side) return;
    append(state, actor, skill2.id, target);
  }
}
function publishBatch5Support(state, actor, skill2, targets) {
  if (!isBatch5SkillId(skill2.id) || skill2.id !== "tie-ult" && skill2.id !== "su-ult") return;
  if (actor.templateId !== ACTOR[skill2.id] || !actor.onField || !actor.alive) return;
  for (const target of targets) {
    if (!(target == null ? void 0 : target.onField) || !target.alive || target.side !== actor.side) continue;
    append(state, actor, skill2.id, target);
  }
}

// src/vendor/logic/approved-vfx-events.ts
var APPROVED_ACTOR = {
  "ling-active": "ling-qingqiu",
  "ling-ult": "ling-qingqiu",
  "wei-active": "wei-hongzhuang",
  "lu-active": "lu-wusheng",
  "huo-active": "huo-lieshan",
  "huo-ult": "huo-lieshan",
  "bai-active": "bai-lu",
  "bai-ult": "bai-lu",
  "ye-active": "ye-wuhen",
  "ye-ult": "ye-wuhen",
  "liu-active": "liu-anxiang",
  "liu-ult": "liu-anxiang",
  "gu-active": "gu-changkong",
  "gu-ult": "gu-changkong",
  "xie-frost-active": "xie-shuangbai",
  "xie-frost-ult": "xie-shuangbai",
  "qi-active": "qi-zhanguan",
  "qi-ult": "qi-zhanguan",
  "wei-ult": "wei-hongzhuang",
  "wen-active": "wen-jian",
  "wen-ult": "wen-jian",
  "ji-active": "ji-qingluo",
  "ji-ult": "ji-qingluo",
  "lu-ult": "lu-wusheng",
  "yan-active": "yan-chuanyang",
  "yan-ult": "yan-chuanyang",
  "deer-active": "qingwu-linglu",
  "deer-ult": "qingwu-linglu",
  "jiao-active": "xuan-shui-jiao",
  "jiao-ult": "xuan-shui-jiao",
  "luan-active": "chiyan-luan",
  "luan-ult": "chiyan-luan",
  "gui-active": "zhenyue-xuangui",
  "gui-ult": "zhenyue-xuangui",
  "diao-active": "shijin-diao",
  "diao-ult": "shijin-diao",
  "xi-active": "zhanjin-xi",
  "xi-ult": "zhanjin-xi",
  "xie-active": "jinxian-xie",
  "xie-ult": "jinxian-xie",
  "mang-active": "cangteng-mang",
  "mang-ult": "cangteng-mang",
  "yuan-active": "cuiyu-yuan",
  "yuan-ult": "cuiyu-yuan",
  "xiong-active": "guchun-xiong",
  "xiong-ult": "guchun-xiong",
  "li-active": "hantan-li",
  "li-ult": "hantan-li",
  "ao-active": "chaosheng-ao",
  "ao-ult": "chaosheng-ao",
  "shuang-active": "shuangpo-hu",
  "shuang-ult": "shuangpo-hu",
  "fen-active": "fentian-hu",
  "fen-ult": "fentian-hu",
  "niu-active": "rongyan-niu",
  "niu-ult": "rongyan-niu",
  "ya-active": "danhuo-ya",
  "ya-ult": "danhuo-ya",
  "shishi-active": "zhenshan-shishi",
  "shishi-ult": "zhenshan-shishi",
  "e-active": "chensha-e",
  "e-ult": "chensha-e",
  "xiang-active": "zheyan-xiang",
  "xiang-ult": "zheyan-xiang",
  "quan-active": "qingzhang-quan",
  "quan-ult": "qingzhang-quan"
};
var APPROVED_SUPPORT_IDS = /* @__PURE__ */ new Set([
  "wei-active",
  "bai-active",
  "bai-ult",
  "gu-active",
  "wei-ult",
  "wen-active",
  "wen-ult",
  "deer-active",
  "deer-ult",
  "gui-active",
  "gui-ult",
  "xiong-active",
  "xiong-ult",
  "li-active",
  "li-ult",
  "ao-active",
  "ao-ult",
  "shishi-active",
  "shishi-ult",
  "quan-active",
  "quan-ult"
]);
var APPROVED_HIT_MS = {
  "ling-active": 166,
  "ling-ult": 249,
  "wei-active": 166,
  "lu-active": 166,
  "huo-active": 500,
  "huo-ult": 667,
  "bai-active": 333,
  "bai-ult": 333,
  "ye-active": 500,
  "ye-ult": 667,
  "liu-active": 500,
  "liu-ult": 667,
  "gu-active": 333,
  "gu-ult": 667,
  "xie-frost-active": 500,
  "xie-frost-ult": 667,
  "qi-active": 500,
  "qi-ult": 667,
  "wei-ult": 500,
  "wen-active": 500,
  "wen-ult": 667,
  "ji-active": 500,
  "ji-ult": 667,
  "lu-ult": 667,
  "yan-active": 500,
  "yan-ult": 500,
  "deer-active": 500,
  "deer-ult": 667,
  "jiao-active": 500,
  "jiao-ult": 667,
  "luan-active": 500,
  "luan-ult": 667,
  "gui-active": 500,
  "gui-ult": 667,
  "diao-active": 500,
  "diao-ult": 667,
  "xi-active": 500,
  "xi-ult": 667,
  "xie-active": 500,
  "xie-ult": 667,
  "mang-active": 500,
  "mang-ult": 667,
  "yuan-active": 667,
  "yuan-ult": 500,
  "xiong-active": 500,
  "xiong-ult": 667,
  "li-active": 500,
  "li-ult": 667,
  "ao-active": 500,
  "ao-ult": 667,
  "shuang-active": 500,
  "shuang-ult": 667,
  "fen-active": 500,
  "fen-ult": 667,
  "niu-active": 500,
  "niu-ult": 667,
  "ya-active": 500,
  "ya-ult": 667,
  "shishi-active": 500,
  "shishi-ult": 667,
  "e-active": 500,
  "e-ult": 667,
  "xiang-active": 500,
  "xiang-ult": 667,
  "quan-active": 500,
  "quan-ult": 667
};
var published3 = /* @__PURE__ */ new WeakMap();
var EMPTY3 = Object.freeze([]);
var approvedVisualEventsFor = (state) => {
  var _a5;
  return (_a5 = published3.get(state)) != null ? _a5 : EMPTY3;
};
function isApprovedSkillId(id) {
  return Object.prototype.hasOwnProperty.call(APPROVED_ACTOR, id);
}
function slot2(u) {
  return Object.freeze({ side: u.side, position: u.position });
}
function append2(state, actor, skillId, target) {
  const old = approvedVisualEventsFor(state);
  if (old.some((e2) => e2.skillId === skillId && e2.casterUid === actor.uid && e2.targetUid === target.uid)) return;
  const event = Object.freeze({
    id: `${state.beat}:approved:${old.length}`,
    skillId,
    casterUid: actor.uid,
    targetUid: target.uid,
    casterSlot: slot2(actor),
    targetSlot: slot2(target)
  });
  published3.set(state, Object.freeze([...old, event]));
}
function observeApprovedTarget(state, actor, skill2, target) {
  if (!isApprovedSkillId(skill2.id) || APPROVED_SUPPORT_IDS.has(skill2.id)) return;
  if (actor.templateId !== APPROVED_ACTOR[skill2.id]) return;
  if (!actor.onField || !actor.alive || !target.onField || !target.alive || target.side === actor.side) return;
  append2(state, actor, skill2.id, target);
}
function publishApprovedSupport(state, actor, skill2, targets) {
  if (!isApprovedSkillId(skill2.id) || !APPROVED_SUPPORT_IDS.has(skill2.id)) return;
  if (actor.templateId !== APPROVED_ACTOR[skill2.id] || !actor.onField || !actor.alive) return;
  for (const target of targets) {
    if (!(target == null ? void 0 : target.onField) || !target.alive || target.side !== actor.side) continue;
    append2(state, actor, skill2.id, target);
  }
}

// src/vendor/logic/support-vfx-events.ts
var published4 = /* @__PURE__ */ new WeakMap();
var EMPTY4 = Object.freeze([]);
function supportVisualEventsFor(state) {
  var _a5;
  return (_a5 = published4.get(state)) != null ? _a5 : EMPTY4;
}
function publishSupportVisual(state, skillId, casterUid, targetUids) {
  if (skillId !== "su-active" && skillId !== "tie-active") return;
  const caster = state.units.find((u) => u.uid === casterUid);
  if ((caster == null ? void 0 : caster.templateId) !== (skillId === "su-active" ? "su-wanqing" : "tie-wushuang")) return;
  const targets = skillId === "tie-active" ? targetUids.filter((uid) => uid === casterUid) : targetUids;
  const events = targets.map((targetUid) => Object.freeze({ id: `${state.beat}:${state.sfxSeq}:${skillId}:${casterUid}:${targetUid}`, skillId, casterUid, targetUid }));
  if (events.length) published4.set(state, Object.freeze([...supportVisualEventsFor(state), ...events]));
}

// src/compat.ts
function deepClone(value) {
  return cloneValue(value);
}
function cloneValue(value, seen) {
  if (value === null || typeof value !== "object") return value;
  if (seen) {
    const prev = seen.get(value);
    if (prev) return prev;
  } else if (typeof Map === "function") {
    seen = /* @__PURE__ */ new Map();
  }
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return new Date(value.getTime());
  }
  if (Object.prototype.toString.call(value) === "[object RegExp]") {
    const re = value;
    return new RegExp(re.source, re.flags || "");
  }
  if (Array.isArray(value)) {
    const arr = [];
    if (seen) seen.set(value, arr);
    for (let i = 0; i < value.length; i++) arr[i] = cloneValue(value[i], seen);
    return arr;
  }
  const out = {};
  if (seen) seen.set(value, out);
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    out[key] = cloneValue(value[key], seen);
  }
  return out;
}

// src/vendor/logic/presentation-trace.ts
var builders = /* @__PURE__ */ new WeakMap();
var traces = /* @__PURE__ */ new WeakMap();
function copy(v) {
  return deepClone(v);
}
function freeze(v) {
  if (v && typeof v === "object" && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const x of Object.values(v)) freeze(x);
  }
  return v;
}
function snapshot(state, floats = 0) {
  return copy({ units: state.units, floats: state.floats.slice(floats), log: state.log, round: state.round, actorUid: state.actorUid });
}
function offset(state) {
  return {
    floats: state.floats.length,
    slash: state.basicSlashEvents.length,
    bite: state.petBiteEvents.length,
    support: supportVisualEventsFor(state).length,
    jinni: jinniVisualEventsFor(state).length,
    batch5: batch5VisualEventsFor(state).length,
    approved: approvedVisualEventsFor(state).length,
    sfx: state.sfxEvents.length
  };
}
function presentationTraceFor(state) {
  return traces.get(state);
}
function beginPresentationTrace(state, previous) {
  const before = snapshot(previous);
  before.floats = [];
  const root = {
    id: `${state.beat + 1}:0`,
    parent: null,
    seq: 0,
    kind: "system",
    casterUid: null,
    skillId: null,
    before,
    after: before,
    steps: [],
    slash: [],
    bite: [],
    support: [],
    cues: [],
    sfx: [],
    batch5: [],
    approved: [],
    closed: false
  };
  const trace = { beat: state.beat + 1, before, after: before, actions: [root] };
  builders.set(state, {
    trace,
    current: root,
    root,
    seq: 0,
    group: 0,
    offsets: /* @__PURE__ */ new Map([[root.id, { floats: 0, slash: 0, bite: 0, support: 0, jinni: 0, batch5: 0, approved: 0, sfx: 0 }]])
  });
}
function beginPresentationAction(state, actor, skill2, kind) {
  const b = builders.get(state);
  if (!b) return;
  if (kind === "skill" && b.root.kind === "system" && !b.root.closed) {
    Object.assign(b.root, { kind, casterUid: actor.uid, skillId: skill2.id });
    return;
  }
  const seq = ++b.seq, before = snapshot(state, state.floats.length);
  const a = {
    id: `${b.trace.beat}:${seq}`,
    parent: b.root.id,
    seq,
    kind,
    casterUid: actor.uid,
    skillId: skill2.id,
    before,
    after: before,
    steps: [],
    slash: [],
    bite: [],
    support: [],
    cues: [],
    sfx: [],
    batch5: [],
    approved: [],
    closed: false
  };
  b.trace.actions.push(a);
  b.current = a;
  b.group = 0;
  b.offsets.set(a.id, offset(state));
}
function capturePresentationBefore(state) {
  const b = builders.get(state);
  return b ? snapshot(state, b.offsets.get(b.current.id).floats) : void 0;
}
function recordPresentationImpact(state, before, kind, targetUid, outcome) {
  const b = builders.get(state);
  if (!b || !before) return;
  const after = snapshot(state, b.offsets.get(b.current.id).floats);
  b.current.steps.push({ seq: ++b.seq, group: ++b.group, kind, targetUid, before, after, ...outcome ? { outcome: copy(outcome) } : {} });
}
function recordPresentationCue(state, kind, targetUid, nextImpact = false) {
  var _a5;
  const b = builders.get(state);
  if (!b || b.current.closed) return;
  const cue = { kind, targetUid, group: Math.max(1, b.group + (nextImpact ? 1 : 0)) };
  const list = (_a5 = b.current.cues) != null ? _a5 : b.current.cues = [];
  if (!list.some((c) => c.kind === kind && c.targetUid === targetUid && c.group === cue.group)) list.push(cue);
}
function presentationCheckpoint(state, targetUid = null) {
  const b = builders.get(state);
  if (!b) return;
  const a = b.current, after = snapshot(state, b.offsets.get(a.id).floats);
  a.steps.push({
    seq: ++b.seq,
    group: Math.max(1, b.group),
    kind: "feedback",
    targetUid,
    before: a.steps.length ? a.steps[a.steps.length - 1].after : a.before,
    after
  });
}
function finishPresentationAction(state) {
  const b = builders.get(state);
  if (!b || b.current.closed) return;
  presentationCheckpoint(state);
  const a = b.current, o = b.offsets.get(a.id);
  a.after = snapshot(state, o.floats);
  a.slash = copy(state.basicSlashEvents.slice(o.slash));
  a.bite = copy(state.petBiteEvents.slice(o.bite));
  a.jinni = copy(jinniVisualEventsFor(state).slice(o.jinni));
  a.batch5 = copy(batch5VisualEventsFor(state).slice(o.batch5));
  a.approved = copy(approvedVisualEventsFor(state).slice(o.approved));
  a.support = copy(supportVisualEventsFor(state).slice(o.support));
  a.sfx = copy(state.sfxEvents.slice(o.sfx));
  a.closed = true;
}
function finishPresentationTrace(state) {
  const b = builders.get(state);
  if (!b) return;
  finishPresentationAction(state);
  b.trace.after = snapshot(state);
  traces.set(state, freeze(b.trace));
  builders.delete(state);
}

// src/vendor/logic/bonds.ts
var GENERATES = {
  \u6728: "\u706B",
  \u706B: "\u571F",
  \u571F: "\u91D1",
  \u91D1: "\u6C34",
  \u6C34: "\u6728"
};
var NEIGHBORS = {
  0: [1, 3],
  1: [0, 2, 4],
  2: [1, 5],
  3: [0, 4],
  4: [3, 5, 1],
  5: [4, 2]
};
function applyBattleBonds(units, log) {
  var _a5, _b2, _c, _d;
  for (const side of ["ally", "foe"]) {
    const disciples = units.filter(
      (unit2) => unit2.side === side && unit2.onField && unit2.alive && unit2.kind === "disciple" && unit2.sect
    );
    const groups = /* @__PURE__ */ new Map();
    for (const disciple of disciples) {
      const list = (_b2 = groups.get((_a5 = disciple.sect) != null ? _a5 : "")) != null ? _b2 : [];
      list.push(disciple);
      groups.set((_c = disciple.sect) != null ? _c : "", list);
    }
    for (const [sect, list] of groups) {
      if (list.length < 2) continue;
      const pct = list.length >= 3 ? 15 : 8;
      const mul = 1 + pct / 100;
      for (const unit2 of list) {
        unit2.atk = Math.round(unit2.atk * mul);
        unit2.def = Math.round(unit2.def * mul);
      }
      log(`\u540C\u95E8\u8054\u624B\uFF1A${sect}\u6709 ${list.length} \u4EBA\u5728\u573A\uFF0C\u653B\u51FB\u4E0E\u9632\u5FA1\u63D0\u9AD8 ${pct}%\u3002`);
    }
    const beasts = units.filter(
      (unit2) => unit2.side === side && unit2.onField && unit2.alive && unit2.kind === "beast" && unit2.root
    );
    for (const beast of beasts) {
      const near = ((_d = NEIGHBORS[beast.position]) != null ? _d : []).map((position) => beasts.find((item) => item.position === position)).filter((item) => Boolean(item));
      const sources = near.filter((item) => item.root && GENERATES[item.root] === beast.root);
      if (sources.length === 0 || !beast.root) continue;
      beast.elementAmp = Math.min(0.5, sources.length * 0.25);
      const pct = Math.round(beast.elementAmp * 100);
      log(`\u4E94\u884C\u76F8\u751F\uFF1A${sources.map((item) => item.name).join("\u3001")}\u751F\u52A9${beast.name}\uFF0C${beast.root}\u884C\u6548\u679C\u63D0\u9AD8 ${pct}%\u3002`);
    }
    const zhenRoots = new Set(beasts.filter((item) => item.quality === "\u73CD" && item.root).map((item) => item.root));
    for (const root of zhenRoots) {
      const holders = beasts.filter((item) => item.quality === "\u73CD" && item.root === root);
      const same2 = beasts.filter((item) => item.root === root);
      for (const item of same2) item.elementAmp += 0.15;
      log(`\u7075\u6839\u5750\u9547\uFF1A${holders.map((item) => item.name).join("\u3001")}\u5728\u573A\uFF0C${root}\u884C\u7075\u5BA0\u7684\u4E94\u884C\u6548\u679C\u989D\u5916\u63D0\u9AD8 15%\u3002`);
    }
  }
  const seen = /* @__PURE__ */ new Set();
  for (const unit2 of units) {
    if (!unit2.bondWith || !unit2.onField || !unit2.alive) continue;
    const partner = units.find(
      (item) => item.side === unit2.side && item.templateId === unit2.bondWith && item.bondWith === unit2.templateId && item.onField && item.alive
    );
    if (!partner) continue;
    const key = `${unit2.side}:${[unit2.templateId, partner.templateId].sort().join("|")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const disciple = unit2.kind === "disciple" ? unit2 : partner;
    const beast = unit2.kind === "beast" ? unit2 : partner;
    log(`\u4EBA\u517D\u7075\u5951\uFF1A${disciple.name}\u4E0E${beast.name}\u540C\u5728\u573A\u4E0A\uFF0C\u7075\u5BA0\u4F1A\u62A4\u4E3B\uFF0C\u5E76\u5728\u7EDD\u6280\u540E\u8FFD\u51FB\u3002`);
  }
}
function activeBondLines(units) {
  const clones = deepClone(units);
  const lines2 = [];
  applyBattleBonds(clones, (text) => lines2.push(text));
  return lines2;
}

// src/vendor/logic/combat-sfx.ts
var SWORD_SLASH_SKILL_IDS = [
  "ling-basic",
  "xie-frost-basic",
  "gu-basic"
];
var SABER_HIT_SKILL_IDS = [
  "tie-basic",
  "huo-basic",
  "wei-basic"
];
var SWORD = new Set(SWORD_SLASH_SKILL_IDS);
var SABER = new Set(SABER_HIT_SKILL_IDS);
function weaponSfxForDamagingSkill(skillId, damage) {
  if (!damage) return null;
  if (SWORD.has(skillId)) return "sfx_sword_slash";
  if (SABER.has(skillId)) return "sfx_saber_hit";
  return null;
}
function jinniSfxFor(skillId) {
  if (skillId === "jinni-active") return "sfx_jinni_roar";
  if (skillId === "jinni-ult") return "sfx_jinni_pojun";
  return null;
}
function batch5SfxFor(skillId) {
  if (skillId === "shen-active") return "sfx_pozhan";
  if (skillId === "shen-ult") return "sfx_qianli";
  return null;
}
function approvedSfxFor(skillId) {
  if (skillId === "ling-ult") return "sfx_wenjian";
  if (skillId === "lu-active") return "sfx_fenghai";
  if (skillId === "huo-active") return "sfx_zhendi";
  if (skillId === "huo-ult") return "sfx_lieshan";
  if (skillId === "ye-active") return "sfx_suohou";
  if (skillId === "ye-ult") return "sfx_wuyingsha";
  if (skillId === "liu-active") return "sfx_miyan";
  if (skillId === "liu-ult") return "sfx_anxiang";
  if (skillId === "gu-ult") return "sfx_huifengci";
  if (skillId === "xie-frost-active") return "sfx_shuangcai";
  if (skillId === "xie-frost-ult") return "sfx_qianshuang";
  if (skillId === "qi-active") return "sfx_zhanguan";
  if (skillId === "qi-ult") return "sfx_pozhen";
  if (skillId === "wei-ult") return "sfx_hongzhuangling";
  if (skillId === "wen-active") return "sfx_guben";
  if (skillId === "wen-ult") return "sfx_yaodunzhen";
  if (skillId === "ji-active") return "sfx_dutang";
  if (skillId === "ji-ult") return "sfx_luoyan";
  if (skillId === "lu-ult") return "sfx_juexi";
  if (skillId === "yan-ult") return "sfx_chuanyang";
  if (skillId === "deer-active") return "sfx_chunsheng";
  if (skillId === "deer-ult") return "sfx_wanmu";
  if (skillId === "jiao-active") return "sfx_hanchao";
  if (skillId === "jiao-ult") return "sfx_jiaoyin";
  if (skillId === "luan-active") return "sfx_fentian";
  if (skillId === "luan-ult") return "sfx_luanhuo";
  if (skillId === "gui-active") return "sfx_yandun";
  if (skillId === "gui-ult") return "sfx_zhenyue";
  if (skillId === "diao-active") return "sfx_suoyu";
  if (skillId === "diao-ult") return "sfx_jinyuliekong";
  if (skillId === "xi-active") return "sfx_kaishandi";
  if (skillId === "xi-ult") return "sfx_liezhending";
  if (skillId === "xie-active") return "sfx_jinduci";
  if (skillId === "mang-active") return "sfx_chanzhi";
  if (skillId === "mang-ult") return "sfx_wantengqiu";
  if (skillId === "yuan-active") return "sfx_zongyue";
  if (skillId === "xiong-active") return "sfx_fumu";
  if (skillId === "xiong-ult") return "sfx_gumuchengyuan";
  if (skillId === "li-active") return "sfx_dichen";
  if (skillId === "li-ult") return "sfx_hantanyong";
  if (skillId === "ao-active") return "sfx_fuyuan";
  if (skillId === "ao-ult") return "sfx_chaojia";
  if (skillId === "shuang-active") return "sfx_ningshuang";
  if (skillId === "shuang-ult") return "sfx_bingpo";
  if (skillId === "fen-active") return "sfx_fencheng";
  if (skillId === "fen-ult") return "sfx_lieyansi";
  if (skillId === "niu-active") return "sfx_tuohuochong";
  if (skillId === "niu-ult") return "sfx_rongyanta";
  if (skillId === "ya-active") return "sfx_liaoyu";
  if (skillId === "ya-ult") return "sfx_huoyu";
  if (skillId === "shishi-active") return "sfx_zhenmen";
  if (skillId === "shishi-ult") return "sfx_shiwei";
  if (skillId === "e-active") return "sfx_xianzhen";
  if (skillId === "e-ult") return "sfx_chensha";
  if (skillId === "xiang-active") return "sfx_lieyue";
  if (skillId === "xiang-ult") return "sfx_dilie";
  if (skillId === "quan-active") return "sfx_shoumenfei";
  if (skillId === "quan-ult") return "sfx_kanshan";
  return null;
}
function approvedSfxListFor(skillId) {
  if (skillId === "ling-active") return ["sfx_sword_slash", "sfx_sword_slash"];
  if (skillId === "yan-active") return ["sfx_lianshe_hit1", "sfx_lianshe_hit2"];
  if (skillId === "xie-ult") return ["sfx_xiechao_hit1", "sfx_xiechao_hit2"];
  if (skillId === "yuan-ult") return ["sfx_chuanlin_hit1", "sfx_chuanlin_hit2"];
  const one = approvedSfxFor(skillId);
  return one ? [one] : [];
}
function skipGenericHealOrShieldSfx(skillId) {
  return skillId === "wei-ult" || skillId === "wen-active" || skillId === "wen-ult" || skillId === "deer-active" || skillId === "deer-ult" || skillId === "gui-active" || skillId === "gui-ult" || skillId === "xiong-active" || skillId === "xiong-ult" || skillId === "li-active" || skillId === "li-ult" || skillId === "ao-active" || skillId === "ao-ult" || skillId === "niu-active" || skillId === "niu-ult" || skillId === "shishi-active" || skillId === "shishi-ult" || skillId === "quan-active" || skillId === "quan-ult";
}

// src/vendor/logic/combat.ts
function nextRand(seed) {
  let next = seed + 1831565813 | 0;
  let mixed = Math.imul(next ^ next >>> 15, 1 | next);
  mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed;
  const value = ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  return { value, seed: next >>> 0 };
}
function push(state, text, tone) {
  state.log.push({ id: state.logSeq++, round: Math.max(1, state.round), tone, text });
}
function pushWeaponSfx(state, skill2, source) {
  const sfx = weaponSfxForDamagingSkill(skill2.id, skill2.damage);
  if (!sfx) return;
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill2.id, source });
}
function pushJinniSfx(state, skill2, source) {
  const sfx = jinniSfxFor(skill2.id);
  if (!sfx) return;
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill2.id, source });
}
function pushBatch5Sfx(state, skill2, source) {
  const sfx = batch5SfxFor(skill2.id);
  if (!sfx) return;
  state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill2.id, source });
}
function pushApprovedSfx(state, skill2, source) {
  for (const sfx of approvedSfxListFor(skill2.id)) {
    state.sfxEvents.push({ id: ++state.sfxSeq, sfx, skillId: skill2.id, source });
  }
}
function pushBasicSlash(state, attackerUid, targetUid) {
  state.basicSlashEvents.push({ id: ++state.basicSlashSeq, attackerUid, targetUid });
}
function pushPetBite(state, attackerUid, targetUid) {
  state.petBiteEvents.push({ id: ++state.petBiteSeq, attackerUid, targetUid });
}
function pushBasicAttackVfx(state, actor, targetUid) {
  if (actor.kind === "beast") pushPetBite(state, actor.uid, targetUid);
  else pushBasicSlash(state, actor.uid, targetUid);
}
function living(state, side, field = true) {
  return state.units.filter((unit2) => unit2.alive && (!field || unit2.onField) && (!side || unit2.side === side));
}
function sideAlive(state, side) {
  return state.units.some((unit2) => unit2.side === side && unit2.alive);
}
function sideHasField(state, side) {
  return state.units.some((unit2) => unit2.side === side && unit2.alive && unit2.onField);
}
function createBattle(units, seed) {
  return {
    round: 0,
    phase: "opening",
    order: [],
    cursor: 0,
    units,
    log: [],
    seed: seed || 1,
    floats: [],
    actorUid: null,
    result: null,
    reason: "",
    manualLeft: 2,
    tacticLeft: 1,
    firstDeath: null,
    keySkills: [],
    logSeq: 1,
    beat: 0,
    bannerPending: false,
    destinyUsed: {},
    sfxEvents: [],
    sfxSeq: 0,
    basicSlashEvents: [],
    basicSlashSeq: 0,
    petBiteEvents: [],
    petBiteSeq: 0
  };
}
function applyPassives(unit2) {
  const k = unit2.starMark ? 1.3 : 1;
  for (const skill2 of unit2.skills) {
    switch (skill2.passive) {
      case "crit12":
        unit2.crit += Math.round(12 * k);
        break;
      case "crit15":
        unit2.crit += Math.round(15 * k);
        break;
      case "atk10":
        unit2.atk = Math.round(unit2.atk * (1 + 0.1 * k));
        break;
      case "def18":
        unit2.def = Math.round(unit2.def * (1 + 0.18 * k));
        break;
      case "heal15":
        unit2.healAmp += 0.15 * k;
        break;
      case "regen":
        unit2.regenAura = 0.018 * k;
        break;
      case "regenSmall":
        unit2.regenAura = 0.014 * k;
        break;
      case "highHp":
        unit2.highHpBonus = 0.22 * k;
        break;
      case "shield20":
        unit2.shieldAmp += 0.2 * k;
        break;
      case "burnHit":
        unit2.burnOnHit = Math.max(unit2.burnOnHit, 0.14 * k);
        break;
      case "breakHit":
        unit2.breakOnHit = Math.max(unit2.breakOnHit, Math.round(16 * k));
        break;
      case "spdSlow":
        unit2.spd += Math.round(12 * k);
        unit2.slowDeep = true;
        unit2.slowDeepBonus = Math.round(10 * k);
        break;
      case "lowHpAtk":
        unit2.lowHpAtk = true;
        unit2.lowHpAtkMul = 1.22 * k;
        break;
      case "def10":
        unit2.def = Math.round(unit2.def * (1 + 0.1 * k));
        break;
      case "columnGuard":
        unit2.columnGuard = true;
        break;
      case "columnFort":
        unit2.columnFort = true;
        unit2.columnFortPct = 0.12 * k + (unit2.perfectionId === "shi-zhi" ? 0.06 : 0);
        break;
      case "sectGuard":
        unit2.sectGuard = true;
        break;
      default:
        break;
    }
  }
}
function currentSpd(unit2) {
  const mul = unit2.slow > 0 ? Math.max(0.45, 1 - unit2.slowPct / 100) : 1;
  return unit2.spd * mul;
}
function beginRound(state, round) {
  state.round = round;
  for (const unit2 of state.units) {
    unit2.guardedThisRound = false;
    unit2.controlledMark = false;
  }
  push(state, `\u7B2C ${round} \u56DE\u5408`, "system");
  for (const side of ["ally", "foe"]) {
    const aura = living(state, side).reduce((sum, unit2) => sum + unit2.regenAura, 0);
    let healed = 0;
    if (aura > 0) {
      for (const unit2 of living(state, side)) {
        const before = unit2.hp;
        unit2.hp = Math.min(unit2.maxHp, unit2.hp + Math.round(unit2.maxHp * aura));
        healed += unit2.hp - before;
      }
    }
    let burned = 0;
    const deaths = [];
    for (const unit2 of [...living(state, side)]) {
      if (unit2.burnTurns <= 0 || unit2.burn <= 0) continue;
      const landed = land(state, unit2, unit2.burn);
      unit2.burnTurns -= 1;
      if (unit2.burnTurns <= 0) unit2.burn = 0;
      burned += landed.dealt + landed.absorbed;
      state.floats.push({ uid: unit2.uid, text: `-${landed.dealt}`, tone: "damage" });
      if (landed.killed) deaths.push(unit2.name);
    }
    const bits = [];
    if (healed > 0) bits.push(`\u751F\u606F\u6062\u590D ${healed} \u70B9\u6C14\u8840`);
    if (burned > 0) bits.push(`\u707C\u70E7\u5931\u53BB ${burned} \u70B9\u6C14\u8840`);
    if (bits.length > 0) push(state, `${side === "ally" ? "\u6211\u65B9" : "\u654C\u65B9"}${bits.join("\uFF0C")}\u3002`, healed > 0 && burned === 0 ? "heal" : "damage");
    for (const name of deaths) push(state, `${name}\u6C14\u8840\u8017\u5C3D\uFF0C\u5012\u4E0B\u3002`, "death");
  }
  trySpringReturn(state);
  state.order = living(state).sort((a, b) => currentSpd(b) - currentSpd(a) || b.crit - a.crit || (a.uid < b.uid ? -1 : 1)).map((unit2) => unit2.uid);
  state.cursor = 0;
  if (!sideHasField(state, "ally") || !sideHasField(state, "foe")) state.bannerPending = true;
}
function sameColumn(a, b) {
  return a.onField && b.onField && a.position <= 5 && b.position <= 5 && a.position % 3 === b.position % 3;
}
function columnMates(state, actor) {
  return living(state, actor.side).filter((unit2) => sameColumn(unit2, actor));
}
function destinyKey(side, id) {
  return `${side}:${id}`;
}
function findZhen(state, side, templateId) {
  return living(state, side).find((unit2) => unit2.templateId === templateId && unit2.quality === "\u73CD");
}
function markDestiny(state, side, id) {
  const key = destinyKey(side, id);
  if (state.destinyUsed[key]) return false;
  state.destinyUsed[key] = true;
  return true;
}
function destinyReady(state, side, id) {
  return !state.destinyUsed[destinyKey(side, id)];
}
function applyColumnFort(state) {
  for (const unit2 of state.units) {
    if (!unit2.alive || !unit2.onField || !unit2.columnFort) continue;
    const mates = columnMates(state, unit2);
    const pct = unit2.columnFortPct || 0.12;
    for (const mate of mates) mate.def = Math.round(mate.def * (1 + pct));
    const names = mates.map((item) => item.name).join("\u3001");
    const shown = Number.isInteger(pct * 100) ? `${pct * 100}` : (pct * 100).toFixed(1);
    push(state, `\u9547\u95E8\uFF1A${unit2.name}\u7A33\u4F4F\u540C\u5217\uFF0C${names}\u7684\u9632\u5FA1\u63D0\u9AD8 ${shown}%\u3002`, "bond");
  }
}
function applyOpeningShields(state) {
  for (const unit2 of state.units) {
    if (!unit2.alive || !unit2.onField || unit2.openingShieldRatio <= 0) continue;
    const amount = Math.max(1, Math.round(unit2.def * unit2.openingShieldRatio * (1 + unit2.shieldAmp)));
    unit2.shield += amount;
    state.floats.push({ uid: unit2.uid, text: `\u76FE${amount}`, tone: "shield" });
    push(state, `${unit2.name}\u53E0\u58F3\uFF0C\u5F00\u573A\u4E3A\u81EA\u5DF1\u52A0\u4E0A ${amount} \u70B9\u62A4\u76FE\u3002`, "bond");
  }
}
function applyPojunXiao(state) {
  for (const side of ["ally", "foe"]) {
    const unit2 = findZhen(state, side, "pojun-jinni");
    if (!unit2 || !destinyReady(state, side, "pojun-xiao")) continue;
    markDestiny(state, side, "pojun-xiao");
    const foes = state.units.filter((item) => item.side !== side && item.alive);
    const pct = unit2.perfected ? 28 : 20;
    for (const foe3 of foes) shred(foe3, pct, true);
    push(state, `${unit2.name}\u672C\u547D\u795E\u901A\u300C\u7834\u519B\u5578\u300D\uFF0C\u654C\u5168\u4F53\u7834\u7532 ${pct}%\u3002`, "bond");
    state.floats.push({ uid: unit2.uid, text: "\u7834\u519B\u5578", tone: "text" });
  }
}
function trySpringReturn(state) {
  for (const side of ["ally", "foe"]) {
    const deer2 = findZhen(state, side, "qingwu-linglu");
    if (!deer2 || !destinyReady(state, side, "chun-hui")) continue;
    const trigger = living(state, side).some((unit2) => unit2.hp / unit2.maxHp < 0.5);
    if (!trigger) continue;
    markDestiny(state, side, "chun-hui");
    let healed = 0;
    for (const unit2 of state.units.filter((item) => item.side === side && item.alive)) {
      const amount = Math.round(unit2.maxHp * (deer2.perfected ? 0.16 : 0.12));
      const before = unit2.hp;
      unit2.hp = Math.min(unit2.maxHp, unit2.hp + amount);
      const gained = unit2.hp - before;
      if (gained > 0) {
        healed += gained;
        state.floats.push({ uid: unit2.uid, text: `+${gained}`, tone: "heal" });
      }
    }
    const ratio = deer2.perfected ? 16 : 12;
    push(state, `${deer2.name}\u672C\u547D\u795E\u901A\u300C\u6625\u56DE\u300D\uFF0C\u53CB\u65B9\u5168\u4F53\u6062\u590D\u6700\u5927\u6C14\u8840\u7684 ${ratio}%\uFF0C\u5171 ${healed} \u70B9\u3002`, "heal");
  }
}
function tryMountainGate(state, target) {
  const turtle = findZhen(state, target.side, "zhenyue-xuangui");
  if (!turtle || !destinyReady(state, target.side, "shanmen-buqing")) return false;
  markDestiny(state, target.side, "shanmen-buqing");
  const shield = Math.max(1, Math.round(turtle.def * (turtle.perfected ? 1.6 : 1.2)));
  target.hp = 1;
  target.alive = true;
  target.shield += shield;
  state.floats.push({ uid: target.uid, text: "\u5C71\u95E8\u4E0D\u503E", tone: "text" });
  state.floats.push({ uid: target.uid, text: `\u76FE${shield}`, tone: "shield" });
  push(state, `${turtle.name}\u672C\u547D\u795E\u901A\u300C\u5C71\u95E8\u4E0D\u503E\u300D\uFF0C\u4FDD\u4F4F${target.name}\u4E00\u7F15\u6C14\u8840\uFF0C\u5E76\u52A0\u4E0A ${shield} \u70B9\u62A4\u76FE\u3002`, "heal");
  return true;
}
function tryWildfire(state, target, amount) {
  const side = target.side === "ally" ? "foe" : "ally";
  const luan2 = findZhen(state, side, "chiyan-luan");
  if (!luan2 || !destinyReady(state, side, "liao-yuan")) return;
  markDestiny(state, side, "liao-yuan");
  const seen = /* @__PURE__ */ new Set([target.uid]);
  const first = [];
  const burned = [];
  const light = (unit2) => {
    unit2.burn = amount;
    unit2.burnTurns = 2;
    burned.push(unit2.name);
    seen.add(unit2.uid);
    state.floats.push({ uid: unit2.uid, text: "\u71CE\u539F", tone: "text" });
  };
  for (const position of rowNeighbors(target.position)) {
    const neighbor = living(state, target.side).find((unit2) => unit2.position === position && !seen.has(unit2.uid));
    if (!neighbor) continue;
    light(neighbor);
    first.push(neighbor);
  }
  if (luan2.perfected) {
    for (const mid2 of first) {
      for (const position of rowNeighbors(mid2.position)) {
        const neighbor = living(state, target.side).find((unit2) => unit2.position === position && !seen.has(unit2.uid));
        if (!neighbor) continue;
        light(neighbor);
      }
    }
  }
  const extra = burned.length > 0 ? `\uFF0C\u6269\u6563\u5230${burned.join("\u3001")}` : "";
  push(state, `${luan2.name}\u672C\u547D\u795E\u901A\u300C\u71CE\u539F\u300D\uFF0C\u5C06\u8BE5\u6B21\u707C\u70E7\u6269\u6563\u4E00\u6B21${extra}\u3002`, "damage");
}
function applyChaoMen(state, actor) {
  if (actor.templateId !== "xuan-shui-jiao" || actor.quality !== "\u73CD") return;
  if (!actor.onField || !actor.alive || !destinyReady(state, actor.side, "chao-men")) return;
  markDestiny(state, actor.side, "chao-men");
  const foes = state.units.filter((unit2) => unit2.side !== actor.side && unit2.alive);
  for (const foe3 of foes) {
    foe3.slow = Math.max(foe3.slow, 2);
    foe3.slowPct += actor.perfected ? 22 : 15;
  }
  const pct = actor.perfected ? 22 : 15;
  push(state, `${actor.name}\u672C\u547D\u795E\u901A\u300C\u6F6E\u95E8\u300D\uFF0C\u654C\u5168\u4F53\u989D\u5916\u8FDF\u6EDE ${pct}%\u3002`, "bond");
}
function land(state, target, amount) {
  const visualBefore = capturePresentationBefore(state);
  let left = Math.max(0, amount);
  if (target.shield > 0 && target.shieldDmgReduce > 0) {
    left = Math.max(0, Math.round(left * (1 - target.shieldDmgReduce)));
  }
  const absorbed = Math.min(target.shield, left);
  if (target.shield > 0 && absorbed >= target.shield) recordPresentationCue(state, "shatter", target.uid, true);
  target.shield -= absorbed;
  left -= absorbed;
  const before = target.hp;
  if (target.alive && before - left <= 0 && tryMountainGate(state, target)) {
    const dealt2 = before - target.hp;
    trySpringReturn(state);
    recordPresentationImpact(state, visualBefore, "damage", target.uid, { dealt: dealt2, absorbed, killed: false });
    return { dealt: dealt2, absorbed, killed: false };
  }
  target.hp = Math.max(0, target.hp - left);
  const dealt = before - target.hp;
  let killed = false;
  if (target.hp <= 0 && target.alive) {
    target.alive = false;
    killed = true;
    if (!state.firstDeath) state.firstDeath = target.name;
  }
  if (dealt > 0) trySpringReturn(state);
  recordPresentationImpact(state, visualBefore, "damage", target.uid, { dealt, absorbed, killed });
  return { dealt, absorbed, killed };
}
function declareWipe(state) {
  const ally = sideAlive(state, "ally");
  const foe3 = sideAlive(state, "foe");
  if (ally && foe3) return false;
  state.phase = "ended";
  if (foe3 && !ally) {
    state.result = "lose";
    state.reason = "\u6211\u65B9\u5168\u5458\u5012\u4E0B";
    push(state, "\u6211\u65B9\u5168\u5458\u5012\u4E0B\uFF0C\u6218\u6597\u5931\u8D25\u3002", "system");
  } else if (ally && !foe3) {
    state.result = "win";
    state.reason = "\u654C\u65B9\u5168\u5458\u5012\u4E0B";
    push(state, "\u654C\u65B9\u5168\u5458\u5012\u4E0B\uFF0C\u6218\u6597\u80DC\u5229\u3002", "system");
  } else {
    state.result = "win";
    state.reason = "\u53CC\u65B9\u540C\u5C3D";
    push(state, "\u53CC\u65B9\u540C\u5C3D\uFF0C\u5224\u4E3A\u6211\u65B9\u9669\u80DC\u3002", "system");
  }
  return true;
}
function firstBench(state, side) {
  return state.units.filter((unit2) => unit2.side === side && unit2.alive && !unit2.onField).sort((a, b) => a.position - b.position)[0];
}
function swapIn(state, outgoing, reason) {
  const visualBefore = capturePresentationBefore(state);
  const incoming = firstBench(state, outgoing.side);
  if (!incoming) return false;
  const fieldPos = outgoing.position;
  const benchPos = incoming.position;
  outgoing.onField = false;
  outgoing.position = benchPos;
  incoming.onField = true;
  incoming.position = fieldPos;
  incoming.ccAccum = 0;
  incoming.controlledMark = false;
  const who = outgoing.side === "ally" ? "\u6211\u65B9" : "\u654C\u65B9";
  push(state, `${who}${outgoing.name}\u56E0${reason}\u79BB\u573A\uFF0C${incoming.name}\u66FF\u8865\u4E0A\u573A\u3002`, "sub");
  state.floats.push({ uid: incoming.uid, text: "\u4E0A\u573A", tone: "text" });
  recordPresentationImpact(state, visualBefore, "swap", incoming.uid);
  return true;
}
function finishRound(state) {
  for (const unit2 of state.units) {
    if (!unit2.onField) continue;
    if (unit2.armorBreakTurns > 0) {
      unit2.armorBreakTurns -= 1;
      if (unit2.armorBreakTurns <= 0) unit2.armorBreak = 0;
    }
    if (unit2.taunt > 0) unit2.taunt -= 1;
    if (unit2.atkBuffTurns > 0) {
      unit2.atkBuffTurns -= 1;
      if (unit2.atkBuffTurns <= 0) unit2.atkBuff = 0;
    }
    if (unit2.slow > 0) unit2.controlledMark = true;
    if (unit2.alive && unit2.controlledMark) unit2.ccAccum += 1;
    else if (unit2.alive) unit2.ccAccum = 0;
    if (unit2.slow > 0) {
      unit2.slow -= 1;
      if (unit2.slow <= 0) unit2.slowPct = 0;
    }
  }
  for (const side of ["ally", "foe"]) {
    const field = state.units.filter((unit2) => unit2.side === side && unit2.onField);
    for (const unit2 of field) {
      if (!unit2.alive) swapIn(state, unit2, "\u5012\u4E0B");
    }
    const still = state.units.filter((unit2) => unit2.side === side && unit2.onField && unit2.alive);
    for (const unit2 of still) {
      if (unit2.sub === "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210" && unit2.hp / unit2.maxHp < 0.3) swapIn(state, unit2, "\u6C14\u8840\u4F4E\u4E8E\u4E09\u6210");
      else if (unit2.sub === "\u53D7\u63A7\u6EE1\u4E24\u56DE\u5408" && unit2.ccAccum >= 2) swapIn(state, unit2, "\u8FDE\u7EED\u53D7\u63A7");
    }
  }
  return declareWipe(state);
}
function resolveByHp(state) {
  const sum = (side) => state.units.filter((unit2) => unit2.side === side && unit2.alive).reduce((total, unit2) => total + unit2.hp, 0);
  const ally = sum("ally");
  const foe3 = sum("foe");
  push(state, `\u4E8C\u5341\u56DE\u5408\u5DF2\u5C3D\u3002\u6211\u65B9\u5269\u4F59\u6C14\u8840 ${ally}\uFF0C\u654C\u65B9\u5269\u4F59\u6C14\u8840 ${foe3}\u3002`, "system");
  if (ally === foe3) {
    state.result = "win";
    state.reason = "\u56DE\u5408\u8017\u5C3D\uFF0C\u6C14\u8840\u6301\u5E73";
    push(state, "\u53CC\u65B9\u6C14\u8840\u6301\u5E73\uFF0C\u5224\u4E3A\u6211\u65B9\u9669\u80DC\u3002", "system");
  } else if (ally > foe3) {
    state.result = "win";
    state.reason = "\u56DE\u5408\u8017\u5C3D\uFF0C\u5269\u4F59\u6C14\u8840\u5360\u4F18";
    push(state, "\u4EE5\u5269\u4F59\u6C14\u8840\u53D6\u80DC\u3002", "system");
  } else {
    state.result = "lose";
    state.reason = "\u56DE\u5408\u8017\u5C3D\uFF0C\u5269\u4F59\u6C14\u8840\u843D\u540E";
    push(state, "\u5269\u4F59\u6C14\u8840\u843D\u540E\uFF0C\u60DC\u8D25\u3002", "system");
  }
  state.phase = "ended";
}
function closeIfFieldEmpty(state) {
  if (sideHasField(state, "ally") && sideHasField(state, "foe")) return false;
  if (finishRound(state)) return true;
  if (state.round >= 20) {
    resolveByHp(state);
    return true;
  }
  beginRound(state, state.round + 1);
  return true;
}
function gateOk(state, actor, skill2) {
  if (skill2.gate === "always") return true;
  const allies = living(state, actor.side);
  if (skill2.gate === "injured") return allies.some((unit2) => unit2.hp / unit2.maxHp < 0.92);
  return allies.some((unit2) => unit2.stun > 0 || unit2.slow > 0 || unit2.silence > 0 || unit2.hp / unit2.maxHp < 0.8);
}
function resolveCounters(state, attacker) {
  const guardians = state.units.filter((unit2) => unit2.alive && unit2.onField && unit2.counterTargetUid === attacker.uid);
  for (const guardian of guardians) {
    guardian.counterTargetUid = void 0;
    if (!attacker.alive || !guardian.alive) continue;
    const basic = guardian.skills.find((skill2) => skill2.slot === "basic");
    if (!basic) continue;
    beginPresentationAction(state, guardian, basic, "counter");
    pushWeaponSfx(state, basic, "counter");
    pushBasicAttackVfx(state, guardian, attacker.uid);
    const rolled = rollHit(state, guardian, attacker, basic.ratio, basic.critAdd);
    const landed = land(state, attacker, rolled.damage);
    if (rolled.crit) recordPresentationCue(state, "critical", attacker.uid);
    const shown = landed.dealt + landed.absorbed;
    state.floats.push({ uid: attacker.uid, text: `-${shown}`, tone: "damage" });
    if (rolled.crit) state.floats.push({ uid: attacker.uid, text: "\u4F1A\u5FC3", tone: "text" });
    push(state, `${guardian.name}\u53CD\u523A${attacker.name}\uFF0C\u9020\u6210 ${shown} \u70B9\u4F24\u5BB3\u3002`, "damage");
    if (landed.killed) push(state, `${attacker.name}\u6C14\u8840\u8017\u5C3D\uFF0C\u5012\u4E0B\u3002`, "death");
    finishPresentationAction(state);
  }
}
function chooseSkill(state, actor) {
  const basic = actor.skills.find((skill2) => skill2.slot === "basic");
  if (actor.silence > 0) {
    if (!basic) throw new Error(`\u7F3A\u5C11\u666E\u653B\uFF1A${actor.name}`);
    return basic;
  }
  for (const id of actor.priority) {
    const skill2 = actor.skills.find((item) => item.id === id);
    if (!skill2 || skill2.slot === "passive") continue;
    if (skill2.cd > 0 || actor.energy < skill2.cost) continue;
    if (!gateOk(state, actor, skill2)) continue;
    return skill2;
  }
  if (!basic) throw new Error(`\u7F3A\u5C11\u666E\u653B\uFF1A${actor.name}`);
  return basic;
}
function scoreOf(actor, unit2) {
  if (actor.strategy === "\u6B8B\u8840\u4F18\u5148") return unit2.hp / unit2.maxHp;
  if (actor.strategy === "\u9AD8\u4F24\u4F18\u5148") return -actorAtk(unit2);
  if (actor.strategy === "\u540E\u6392\u4F18\u5148") return unit2.position >= 3 ? unit2.hp / unit2.maxHp - 2 : unit2.hp / unit2.maxHp;
  return -actorAtk(unit2);
}
function actorAtk(unit2) {
  return unit2.atk * (1 + unit2.atkBuff);
}
function pickOne(actor, pool) {
  return [...pool].sort((a, b) => scoreOf(actor, a) - scoreOf(actor, b) || (a.uid < b.uid ? -1 : 1))[0];
}
function redirectGuard(state, target, actor) {
  const beast = state.units.find(
    (unit2) => unit2.alive && unit2.onField && unit2.side === target.side && unit2.kind === "beast" && target.kind === "disciple" && unit2.bondWith === target.templateId && target.bondWith === unit2.templateId && !unit2.guardedThisRound
  );
  if (beast) {
    beast.guardedThisRound = true;
    push(state, `${beast.name}\u62A4\u4F4F${target.name}\u3002`, "bond");
    state.floats.push({ uid: beast.uid, text: "\u62A4\u4E3B", tone: "text" });
    return beast;
  }
  let guardian = state.units.find(
    (unit2) => unit2.alive && unit2.onField && unit2.side === target.side && unit2.columnGuard && unit2.uid !== target.uid && sameColumn(unit2, target) && !unit2.guardedThisRound
  );
  if (!guardian) {
    guardian = state.units.find(
      (unit2) => unit2.alive && unit2.onField && unit2.side === target.side && unit2.sectGuard && unit2.kind === "disciple" && target.kind === "disciple" && unit2.sect && unit2.sect === target.sect && unit2.uid !== target.uid && !unit2.guardedThisRound
    );
    if (!guardian) return target;
    guardian.guardedThisRound = true;
    if (actor) guardian.counterTargetUid = actor.uid;
    push(state, `${guardian.name}\u6321\u4F4F\u4E86\u88AD\u5411${target.name}\u7684\u4E00\u51FB\u3002`, "bond");
    state.floats.push({ uid: guardian.uid, text: "\u5B88\u950B", tone: "text" });
    return guardian;
  }
  guardian.guardedThisRound = true;
  if (guardian.starMark) {
    const selfShield = Math.max(1, Math.round(guardian.def * 0.3));
    guardian.shield += selfShield;
    state.floats.push({ uid: guardian.uid, text: `\u76FE${selfShield}`, tone: "shield" });
  }
  if (guardian.guardShieldRatio > 0) {
    const allyShield = Math.max(1, Math.round(guardian.def * guardian.guardShieldRatio));
    target.shield += allyShield;
    state.floats.push({ uid: target.uid, text: `\u76FE${allyShield}`, tone: "shield" });
  }
  push(state, `${guardian.name}\u66FF\u540C\u5217\u6297\u4E0B\u4E86\u88AD\u5411${target.name}\u7684\u4E00\u51FB\u3002`, "bond");
  state.floats.push({ uid: guardian.uid, text: "\u8D1F\u6728", tone: "text" });
  return guardian;
}
function foesOf(state, actor) {
  return living(state, actor.side === "ally" ? "foe" : "ally");
}
function pickFoes(state, actor, skill2) {
  const all = foesOf(state, actor);
  if (all.length === 0) return [];
  if (skill2.target === "enemies") return all;
  if (skill2.target === "backs") {
    const back = all.filter((unit2) => unit2.position >= 3);
    return back.length > 0 ? back : all;
  }
  if (skill2.target === "fronts") {
    const front = all.filter((unit2) => unit2.position < 3);
    return front.length > 0 ? front : all;
  }
  let pool = all;
  const taunts = all.filter((unit2) => unit2.taunt > 0);
  if (taunts.length > 0) pool = taunts;
  else if (skill2.target === "back") {
    const back = all.filter((unit2) => unit2.position >= 3);
    if (back.length > 0) pool = back;
  } else if (skill2.target === "front") {
    const front = all.filter((unit2) => unit2.position < 3);
    if (front.length > 0) pool = front;
  }
  const chosen = pickOne(actor, pool);
  if (!chosen) return [];
  return [skill2.damage ? redirectGuard(state, chosen, actor) : chosen];
}
function lowestAlly(allies) {
  return [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || (a.uid < b.uid ? -1 : 1))[0];
}
function rollHit(state, actor, target, ratio, critAdd) {
  let attack = actorAtk(actor);
  if (actor.lowHpAtk && actor.hp / actor.maxHp <= 0.5) attack *= actor.lowHpAtkMul || 1.22;
  let raw = attack * ratio;
  if (actor.kind === "beast" && actor.elementAmp) raw *= 1 + actor.elementAmp;
  if (actor.highHpBonus && target.hp / target.maxHp >= 0.7) raw *= 1 + actor.highHpBonus;
  if (actor.backBonus && target.position >= 3) raw *= 1 + actor.backBonus;
  const defense = Math.max(0, target.def * (1 - target.armorBreak / 100));
  let damage = raw * 82 / (82 + defense);
  const roll = nextRand(state.seed);
  state.seed = roll.seed;
  let crit = false;
  if (roll.value * 100 < Math.min(72, actor.crit + critAdd)) {
    crit = true;
    damage *= 1.5;
  }
  return { damage: Math.max(1, Math.round(damage)), crit };
}
function healAmount(actor, ratio) {
  let value = actor.atk * ratio * (1 + actor.healAmp);
  if (actor.kind === "beast" && actor.elementAmp) value *= 1 + actor.elementAmp;
  return Math.max(1, Math.round(value));
}
function shieldAmount(actor, skill2) {
  const base = skill2.scale === "def" ? actor.def : actor.atk;
  let value = base * skill2.shieldRatio * (1 + actor.shieldAmp);
  if (actor.kind === "beast" && actor.elementAmp) value *= 1 + actor.elementAmp;
  return Math.max(1, Math.round(value));
}
function rowNeighbors(position) {
  if (position < 0 || position > 5) return [];
  const start = position < 3 ? 0 : 3;
  const column = position - start;
  const spots = [];
  if (column > 0) spots.push(start + column - 1);
  if (column < 2) spots.push(start + column + 1);
  return spots;
}
function ignite(state, target, amount, turns = 2) {
  const next = Math.round(amount);
  if (next <= 0 || !target.alive) return false;
  if (target.burnTurns > 0 && target.burn >= next) {
    target.burnTurns = Math.max(target.burnTurns, turns);
    return false;
  }
  target.burn = next;
  target.burnTurns = turns;
  tryWildfire(state, target, next);
  return true;
}
function shred(target, amount, stack = false) {
  if (amount <= 0 || !target.alive) return false;
  const next = stack ? target.armorBreak + amount : Math.max(target.armorBreak, amount);
  target.armorBreak = Math.min(55, next);
  target.armorBreakTurns = Math.max(target.armorBreakTurns, 2);
  return true;
}
function resolveSkill(state, actor, skill2, fromBond) {
  if (!actor.alive || !actor.onField) return;
  beginPresentationAction(state, actor, skill2, fromBond ? "followup" : "skill");
  if (!fromBond) {
    actor.energy = Math.max(0, actor.energy - skill2.cost);
    skill2.cd = skill2.cooldown;
    if (skill2.slot === "ultimate") {
      const mark = `${actor.name}\xB7${skill2.name}`;
      if (!state.keySkills.includes(mark)) state.keySkills.push(mark);
    }
  }
  const killed = [];
  let shown = 0;
  let absorbed = 0;
  let crit = false;
  const hitNames = [];
  let shredded = false;
  const stunned = [];
  const silenced = [];
  const slowed = [];
  let burned = false;
  if (skill2.damage) {
    pushWeaponSfx(state, skill2, "skill");
    pushJinniSfx(state, skill2, "skill");
    pushBatch5Sfx(state, skill2, "skill");
    pushApprovedSfx(state, skill2, "skill");
    const targets = pickFoes(state, actor, skill2);
    if (skill2.slot === "basic") {
      for (const target of targets) {
        if (target.alive) pushBasicAttackVfx(state, actor, target.uid);
      }
    }
    for (const target of targets) {
      if (!target.alive) continue;
      observeJinniTarget(state, actor, skill2, target);
      observeBatch5Target(state, actor, skill2, target);
      observeApprovedTarget(state, actor, skill2, target);
      if (skill2.shatterShield && target.shield > 0) {
        recordPresentationCue(state, "shatter", target.uid, true);
        target.shield = 0;
        state.floats.push({ uid: target.uid, text: "\u7834\u76FE", tone: "text" });
        presentationCheckpoint(state, target.uid);
        if (actor.shatterBreakAdd) shred(target, actor.shatterBreakAdd, true);
      }
      let localShown = 0;
      let localCrit = false;
      for (let hit = 0; hit < skill2.hits && target.alive; hit += 1) {
        const rolled = rollHit(state, actor, target, skill2.ratio, skill2.critAdd);
        const landed = land(state, target, rolled.damage);
        if (rolled.crit) recordPresentationCue(state, "critical", target.uid);
        if (hit > 0) recordPresentationCue(state, "combo", target.uid);
        localShown += landed.dealt + landed.absorbed;
        absorbed += landed.absorbed;
        if (rolled.crit) {
          crit = true;
          localCrit = true;
        }
        if (landed.killed) killed.push(target.name);
      }
      shown += localShown;
      if (localShown > 0) hitNames.push(target.name);
      state.floats.push({ uid: target.uid, text: `-${localShown}`, tone: "damage" });
      if (localCrit) state.floats.push({ uid: target.uid, text: "\u4F1A\u5FC3", tone: "text" });
      presentationCheckpoint(state, target.uid);
      const shredAmount = skill2.armorBreak + actor.breakOnHit;
      if (shred(target, shredAmount, true)) {
        shredded = true;
        recordPresentationCue(state, "armorBreak", target.uid);
      }
      const burnRatio = Math.max(skill2.burnRatio, actor.burnOnHit) * (actor.burnAmp || 1);
      if (burnRatio > 0 && ignite(state, target, actor.atk * burnRatio * (actor.kind === "beast" ? 1 + actor.elementAmp : 1), 2 + (actor.burnTurnAdd || 0))) {
        burned = true;
        recordPresentationCue(state, "burn", target.uid);
      }
      let chance = skill2.stunChance + (actor.stunChanceAdd || 0);
      if (chance > 0 && actor.kind === "beast" && actor.elementAmp) chance = Math.min(0.9, chance + actor.elementAmp * 0.25);
      if (chance > 0 && target.alive) {
        const roll = nextRand(state.seed);
        state.seed = roll.seed;
        if (roll.value < chance) {
          target.stun = Math.max(target.stun, skill2.stunTurns || 1);
          stunned.push(target.name);
          recordPresentationCue(state, "stun", target.uid);
          if (actor.freezeBreak) shred(target, actor.freezeBreak, true);
        }
      }
      if (skill2.silenceTurns > 0 && target.alive) {
        target.silence = Math.max(target.silence, skill2.silenceTurns);
        silenced.push(target.name);
        recordPresentationCue(state, "silence", target.uid);
      }
      let slowPct = skill2.slowPct;
      if (slowPct > 0 && actor.slowDeep) slowPct += actor.slowDeepBonus || 10;
      if (slowPct > 0) slowPct += actor.slowAdd || 0;
      if (slowPct > 0 && actor.kind === "beast" && actor.elementAmp) slowPct += Math.round(actor.elementAmp * 12);
      if (slowPct > 0 && target.alive) {
        target.slow = Math.max(target.slow, skill2.slowTurns || 1);
        target.slowPct = Math.max(target.slowPct, slowPct);
        slowed.push(target.name);
        recordPresentationCue(state, "slow", target.uid);
      }
      const splashRatio = skill2.splash + (actor.splashAdd || 0);
      if (splashRatio > 0 && localShown > 0) {
        for (const position of rowNeighbors(target.position)) {
          const neighbor = foesOf(state, actor).find((unit2) => unit2.position === position && unit2.uid !== target.uid);
          if (!neighbor) continue;
          const splash = Math.max(1, Math.round(localShown * splashRatio));
          const landed = land(state, neighbor, splash);
          shown += landed.dealt + landed.absorbed;
          state.floats.push({ uid: neighbor.uid, text: `-${landed.dealt + landed.absorbed}`, tone: "damage" });
          if (landed.killed) killed.push(neighbor.name);
        }
      }
    }
  }
  let healTotal = 0;
  const healed = [];
  let cleansed = false;
  let healedTargets = [];
  if (skill2.heal) {
    if (skipGenericHealOrShieldSfx(skill2.id)) pushApprovedSfx(state, skill2, "skill");
    else state.sfxEvents.push({ id: ++state.sfxSeq, sfx: "sfx_heal", skillId: skill2.id, source: "skill" });
    const allies = living(state, actor.side);
    const controlled = allies.filter((unit2) => unit2.stun > 0 || unit2.slow > 0 || unit2.silence > 0);
    const single = lowestAlly(skill2.cleanse && controlled.length ? controlled : allies);
    const targets = skill2.target === "allies" ? allies : skill2.target === "self" ? [actor] : [single].filter(Boolean);
    healedTargets = targets;
    publishSupportVisual(state, skill2.id, actor.uid, targets.filter(Boolean).map((target) => target.uid));
    publishBatch5Support(state, actor, skill2, targets.filter((item) => Boolean(item)));
    publishApprovedSupport(state, actor, skill2, targets.filter((item) => Boolean(item)));
    for (const target of targets) {
      if (!target) continue;
      const visualBefore = capturePresentationBefore(state);
      if (skill2.cleanse && (target.stun > 0 || target.slow > 0 || target.silence > 0)) {
        target.stun = 0;
        target.silence = 0;
        target.slow = 0;
        target.slowPct = 0;
        cleansed = true;
        recordPresentationCue(state, "cleanse", target.uid, true);
      }
      const amount = healAmount(actor, skill2.ratio) + Math.round(target.maxHp * (actor.healMaxPct || 0));
      const before = target.hp;
      target.hp = Math.min(target.maxHp, target.hp + amount);
      const gained = target.hp - before;
      if (gained > 0) {
        healTotal += gained;
        healed.push(target.name);
        recordPresentationCue(state, "heal", target.uid, true);
        state.floats.push({ uid: target.uid, text: `+${gained}`, tone: "heal" });
      }
      if (skill2.atkBuff > 0) {
        target.atkBuff = Math.max(target.atkBuff, skill2.atkBuff);
        target.atkBuffTurns = Math.max(target.atkBuffTurns, skill2.buffTurns);
        recordPresentationCue(state, "attackUp", target.uid, true);
      }
      recordPresentationImpact(state, visualBefore, "heal", target.uid);
    }
  }
  let shieldTotal = 0;
  if (skill2.shield) {
    if (skipGenericHealOrShieldSfx(skill2.id)) {
      if (!skill2.heal && !skill2.damage) pushApprovedSfx(state, skill2, "skill");
    } else state.sfxEvents.push({ id: ++state.sfxSeq, sfx: "sfx_shield", skillId: skill2.id, source: "skill" });
    const allies = living(state, actor.side);
    let targets = [actor];
    if (!skill2.shieldSelf && skill2.target === "allies") targets = allies;
    else if (!skill2.shieldSelf && skill2.target === "column") targets = columnMates(state, actor);
    else if (!skill2.shieldSelf && skill2.target === "ally") targets = skill2.heal ? healedTargets : [lowestAlly(allies)].filter((item) => Boolean(item));
    publishSupportVisual(state, skill2.id, actor.uid, targets.map((target) => target.uid));
    publishBatch5Support(state, actor, skill2, targets);
    publishApprovedSupport(state, actor, skill2, targets);
    const amount = shieldAmount(actor, skill2);
    for (const target of targets) {
      const visualBefore = capturePresentationBefore(state);
      target.shield += amount;
      shieldTotal += amount;
      state.floats.push({ uid: target.uid, text: `\u76FE${amount}`, tone: "shield" });
      recordPresentationImpact(state, visualBefore, "shield", target.uid);
      if (amount > 0) recordPresentationCue(state, "shield", target.uid);
    }
  }
  if (skill2.taunt > 0) actor.taunt = Math.max(actor.taunt, skill2.taunt);
  if (skill2.taunt > 0) recordPresentationCue(state, "taunt", actor.uid);
  const parts = [];
  if (skill2.damage) {
    if (hitNames.length === 0 && skill2.splash <= 0) parts.push("\u4F46\u6CA1\u6709\u6253\u4E2D\u4EFB\u4F55\u4EBA");
    else {
      const who = hitNames.length >= 3 ? "\u654C\u65B9\u4F17\u4EBA" : hitNames.join("\u3001");
      let piece = `\u5BF9${who}\u9020\u6210 ${shown} \u70B9\u4F24\u5BB3`;
      if (crit) piece += "\uFF08\u4F1A\u5FC3\uFF09";
      if (absorbed > 0) piece += `\uFF0C\u62A4\u76FE\u62B5\u6D88 ${absorbed} \u70B9`;
      if (skill2.splash > 0) piece += "\uFF0C\u5E76\u6CE2\u53CA\u8EAB\u65C1";
      parts.push(piece);
    }
  }
  if (healed.length > 0) {
    const who = healed.length >= 3 ? "\u53CB\u65B9" : healed.join("\u3001");
    parts.push(`\u4E3A${who}\u6062\u590D ${healTotal} \u70B9\u6C14\u8840`);
  }
  if (shieldTotal > 0) parts.push(`\u52A0\u4E0A ${shieldTotal} \u70B9\u62A4\u76FE`);
  if (shredded) parts.push("\u5E76\u524A\u5F31\u9632\u5FA1");
  if (stunned.length > 0) parts.push(`\u5B9A\u4F4F\u4E86${stunned.join("\u3001")}`);
  if (silenced.length > 0) parts.push(`\u5C01\u4F4F\u4E86${silenced.join("\u3001")}\u7684\u7075\u529B`);
  if (slowed.length > 0) parts.push(`\u8FDF\u6EDE\u4E86${slowed.join("\u3001")}`);
  if (burned) parts.push("\u9644\u4E0A\u707C\u70E7");
  if (cleansed) parts.push("\u5316\u89E3\u4E86\u63A7\u5236");
  if (skill2.taunt > 0) parts.push("\u62C9\u4F4F\u4E86\u4EC7\u6068");
  if (skill2.atkBuff > 0) parts.push("\u9F13\u821E\u4E86\u653B\u51FB");
  const title = fromBond ? `\u7075\u5951\u8FFD\u51FB\uFF1A${actor.name}\u65BD\u5C55\u300C${skill2.name}\u300D` : `${actor.name}\u65BD\u5C55\u300C${skill2.name}\u300D`;
  const tone = skill2.damage ? "damage" : "heal";
  push(state, parts.length > 0 ? `${title}\uFF0C${parts.join("\uFF0C")}\u3002` : `${title}\u3002`, tone);
  for (const name of killed) push(state, `${name}\u6C14\u8840\u8017\u5C3D\uFF0C\u5012\u4E0B\u3002`, "death");
  if (!fromBond && skill2.slot === "ultimate") applyChaoMen(state, actor);
  finishPresentationAction(state);
  if (!fromBond && skill2.damage) resolveCounters(state, actor);
  const foesRemain = state.units.some((unit2) => unit2.alive && unit2.onField && unit2.side !== actor.side);
  if (!fromBond && skill2.slot === "ultimate" && actor.kind === "disciple" && foesRemain) {
    const beast = state.units.find(
      (unit2) => unit2.alive && unit2.onField && unit2.side === actor.side && unit2.kind === "beast" && unit2.templateId === actor.bondWith && unit2.bondWith === actor.templateId
    );
    const basic = beast == null ? void 0 : beast.skills.find((item) => item.slot === "basic");
    if (beast && basic) resolveSkill(state, beast, basic, true);
  }
}
function act(state, actor) {
  state.actorUid = actor.uid;
  for (const skill3 of actor.skills) {
    if (skill3.cd > 0) skill3.cd -= 1;
  }
  if (actor.stun > 0) {
    actor.stun -= 1;
    actor.controlledMark = true;
    actor.energy = Math.min(100, actor.energy + 20);
    push(state, `${actor.name}\u88AB\u5B9A\u8EAB\uFF0C\u65E0\u6CD5\u51FA\u624B\u3002`, "system");
    state.floats.push({ uid: actor.uid, text: "\u5B9A\u8EAB", tone: "text" });
    return;
  }
  const silenced = actor.silence > 0;
  actor.energy = Math.min(100, actor.energy + 40);
  const skill2 = chooseSkill(state, actor);
  if (silenced) {
    actor.silence -= 1;
    state.floats.push({ uid: actor.uid, text: "\u5C01\u606F", tone: "text" });
    push(state, `${actor.name}\u6C14\u6D77\u88AB\u5C01\uFF0C\u53EA\u80FD\u4F7F\u51FA\u666E\u653B\u3002`, "system");
  }
  resolveSkill(state, actor, skill2, false);
}
function pullActor(state) {
  while (state.cursor < state.order.length) {
    const uid = state.order[state.cursor];
    state.cursor += 1;
    const unit2 = state.units.find((item) => item.uid === uid);
    if (unit2 && unit2.alive && unit2.onField) return unit2;
  }
  return void 0;
}
function hasActorLeft(state) {
  return state.order.slice(state.cursor).some((uid) => state.units.some((unit2) => unit2.uid === uid && unit2.alive && unit2.onField));
}
function advance(state) {
  if (state.phase === "ended") return state;
  const next = deepClone(state);
  beginPresentationTrace(next, state);
  try {
    next.beat += 1;
    next.floats = [];
    next.sfxEvents = [];
    next.basicSlashEvents = [];
    next.petBiteEvents = [];
    if (next.phase === "opening") {
      for (const unit2 of next.units) applyPassives(unit2);
      applyBattleBonds(next.units, (text) => push(next, text, "bond"));
      applyColumnFort(next);
      applyOpeningShields(next);
      applyPojunXiao(next);
      beginRound(next, 1);
      next.phase = "action";
      return next;
    }
    if (next.bannerPending) {
      next.bannerPending = false;
      if (finishRound(next)) return next;
      if (next.round >= 20) {
        resolveByHp(next);
        return next;
      }
      beginRound(next, next.round + 1);
      return next;
    }
    if (closeIfFieldEmpty(next)) return next;
    const actor = pullActor(next);
    if (!actor) {
      next.bannerPending = true;
      return next;
    }
    act(next, actor);
    if (declareWipe(next)) return next;
    if (!sideHasField(next, "ally") || !sideHasField(next, "foe") || !hasActorLeft(next)) next.bannerPending = true;
    return next;
  } finally {
    finishPresentationTrace(next);
  }
}
function runToEnd(state, limit = 900) {
  let current = state;
  let guard = 0;
  while (current.phase !== "ended" && guard < limit) {
    current = advance(current);
    guard += 1;
  }
  if (!current.result) resolveByHp(current);
  return current;
}
function manualSwap(state, outUid, inUid) {
  if (state.phase === "ended" || state.manualLeft <= 0) return state;
  const next = deepClone(state);
  const outgoing = next.units.find((unit2) => unit2.uid === outUid);
  const incoming = next.units.find((unit2) => unit2.uid === inUid);
  if (!outgoing || !incoming) return state;
  if (outgoing.side !== "ally" || incoming.side !== "ally") return state;
  if (!outgoing.onField || incoming.onField || !incoming.alive) return state;
  const fieldPos = outgoing.position;
  const benchPos = incoming.position;
  outgoing.onField = false;
  outgoing.position = benchPos;
  incoming.onField = true;
  incoming.position = fieldPos;
  incoming.ccAccum = 0;
  next.manualLeft -= 1;
  next.beat += 1;
  next.floats = [{ uid: incoming.uid, text: "\u4E0A\u573A", tone: "text" }];
  push(next, `\u638C\u95E8\u6362\u4EBA\uFF1A${outgoing.name}\u9000\u4E0B\uFF0C${incoming.name}\u4E0A\u573A\u3002`, "sub");
  return next;
}
function changeTactics(state, updates) {
  if (state.phase === "ended" || state.tacticLeft <= 0) return state;
  const next = deepClone(state);
  let changed = false;
  for (const update of updates) {
    const unit2 = next.units.find((item) => item.uid === update.uid && item.side === "ally");
    if (!unit2) continue;
    const ids = unit2.skills.filter((skill2) => skill2.slot !== "passive").map((skill2) => skill2.id);
    const sameSize = update.priority.length === ids.length && update.priority.every((id) => ids.includes(id));
    if (!sameSize) continue;
    unit2.priority = [...update.priority];
    unit2.strategy = update.strategy;
    unit2.sub = update.sub;
    changed = true;
  }
  if (!changed) return state;
  next.tacticLeft -= 1;
  next.beat += 1;
  push(next, "\u638C\u95E8\u8C03\u6574\u4E86\u4E00\u6B21\u6218\u672F\u3002", "system");
  return next;
}

// src/vendor/logic/setup.ts
function spawnUnit(opts) {
  var _a5, _b2, _c, _d;
  const template = templateOf(opts.templateId);
  const tactic = (_a5 = opts.tactic) != null ? _a5 : {
    priority: [...template.priority],
    strategy: template.strategy,
    sub: template.sub
  };
  const star = (_b2 = opts.star) != null ? _b2 : 1;
  const unit2 = {
    uid: opts.uid,
    templateId: template.id,
    name: (_c = opts.name) != null ? _c : template.name,
    side: opts.side,
    kind: template.kind,
    sect: template.sect,
    root: template.root,
    position: opts.position,
    onField: opts.onField,
    maxHp: opts.stats.hp,
    hp: opts.stats.hp,
    atk: opts.stats.atk,
    def: opts.stats.def,
    spd: opts.stats.spd,
    crit: opts.stats.crit,
    energy: 60,
    shield: 0,
    skills: template.skills.map((skill2) => {
      var _a6;
      const mul = artMultiplier((_a6 = opts.artLevel) != null ? _a6 : 1);
      const boosted = skill2.slot !== "passive" && (skill2.damage || skill2.heal);
      return { ...skill2, ratio: boosted ? skill2.ratio * mul : skill2.ratio, cd: 0 };
    }),
    priority: [...tactic.priority],
    strategy: tactic.strategy,
    sub: tactic.sub,
    bondWith: opts.bondWith,
    quality: template.quality,
    destiny: template.destiny,
    alive: true,
    stun: 0,
    slow: 0,
    slowPct: 0,
    armorBreak: 0,
    armorBreakTurns: 0,
    taunt: 0,
    atkBuff: 0,
    atkBuffTurns: 0,
    burn: 0,
    burnTurns: 0,
    ccAccum: 0,
    controlledMark: false,
    elementAmp: 0,
    healAmp: 0,
    shieldAmp: 0,
    regenAura: 0,
    highHpBonus: 0,
    burnOnHit: 0,
    breakOnHit: 0,
    lowHpAtk: false,
    slowDeep: false,
    guardedThisRound: false,
    columnGuard: false,
    columnFort: false,
    star,
    starMark: star >= 3,
    perfected: star >= 5,
    perfectionId: star >= 5 ? (_d = template.perfection) == null ? void 0 : _d.id : void 0,
    lowHpAtkMul: 1.22,
    slowDeepBonus: 10,
    columnFortPct: 0.12,
    backBonus: 0,
    burnTurnAdd: 0,
    stunChanceAdd: 0,
    healMaxPct: 0,
    shieldDmgReduce: 0,
    splashAdd: 0,
    shatterBreakAdd: 0,
    slowAdd: 0,
    freezeBreak: 0,
    burnAmp: 1,
    guardShieldRatio: 0,
    openingShieldRatio: 0,
    silence: 0,
    sectGuard: false
  };
  applyPerfection(unit2);
  return unit2;
}
function applyPerfection(unit2) {
  if (!unit2.perfected || !unit2.perfectionId) return;
  switch (unit2.perfectionId) {
    case "sui-jia":
      unit2.shatterBreakAdd = 10;
      break;
    case "yu-du":
      unit2.burnTurnAdd = 1;
      break;
    case "si-chan":
      unit2.stunChanceAdd = 0.1;
      break;
    case "zhui-xing":
      unit2.backBonus = 0.12;
      break;
    case "shuang-lian":
      unit2.healMaxPct = 0.03;
      break;
    case "dong-gu":
      unit2.freezeBreak = 8;
      break;
    case "rong-jia":
      unit2.shieldDmgReduce = 0.08;
      break;
    case "yu-jin":
    case "yu-zhen":
      unit2.splashAdd = 0.15;
      break;
    case "shi-zhi":
      unit2.columnFortPct += 0.06;
      break;
    case "mei-ding":
      unit2.slowAdd = 8;
      break;
    case "guan-yun":
      unit2.backBonus = 0.15;
      break;
    case "gu-mai":
      unit2.guardShieldRatio = 0.4;
      break;
    case "die-ke":
      unit2.openingShieldRatio = 0.8;
      break;
    case "shen-fen":
      unit2.burnAmp = 1.3;
      break;
    default:
      break;
  }
}
function enemiesOf(mode, id) {
  return mode === "stage" ? stageOf(id).enemies : arenaOf(id).enemies;
}
function setupBattle(save2, mode, id, seed) {
  const allies = [];
  save2.field.forEach((unitId, index) => {
    var _a5, _b2, _c, _d;
    if (!unitId) return;
    allies.push(
      spawnUnit({
        uid: `ally:${unitId}`,
        templateId: unitId,
        side: "ally",
        position: index,
        onField: true,
        stats: statsOf(save2, unitId),
        tactic: save2.tactics[unitId],
        bondWith: (_a5 = partnerOf(save2, unitId)) != null ? _a5 : void 0,
        artLevel: (_b2 = save2.arts[unitId]) != null ? _b2 : 1,
        star: (_d = (_c = save2.beasts[unitId]) == null ? void 0 : _c.star) != null ? _d : 1
      })
    );
  });
  save2.bench.forEach((unitId, index) => {
    var _a5, _b2, _c, _d;
    if (!unitId) return;
    allies.push(
      spawnUnit({
        uid: `ally:${unitId}`,
        templateId: unitId,
        side: "ally",
        position: 6 + index,
        onField: false,
        stats: statsOf(save2, unitId),
        tactic: save2.tactics[unitId],
        bondWith: (_a5 = partnerOf(save2, unitId)) != null ? _a5 : void 0,
        artLevel: (_b2 = save2.arts[unitId]) != null ? _b2 : 1,
        star: (_d = (_c = save2.beasts[unitId]) == null ? void 0 : _c.star) != null ? _d : 1
      })
    );
  });
  allies.forEach((unit2) => applyFabao(unit2, save2));
  const defs = enemiesOf(mode, id);
  const foes = defs.map((def2, index) => spawnEnemy(def2, index));
  defs.forEach((def2, index) => {
    if (def2.bond == null) return;
    const other = foes[def2.bond];
    const self = foes[index];
    if (!other || !self) return;
    self.bondWith = other.templateId;
  });
  return createBattle([...allies, ...foes], seed);
}
function spawnEnemy(def2, index) {
  var _a5, _b2;
  const template = templateOf(def2.templateId);
  return spawnUnit({
    uid: `foe:${index}:${def2.name}`,
    templateId: def2.templateId,
    name: def2.name,
    side: "foe",
    position: def2.position,
    onField: def2.onField,
    stats: scaledStats(template, def2.rank, def2.layer, def2.scale),
    tactic: {
      priority: [...template.priority],
      strategy: (_a5 = def2.strategy) != null ? _a5 : template.strategy,
      sub: (_b2 = def2.sub) != null ? _b2 : template.sub
    }
  });
}
function applyFabao(unit2, save2) {
  var _a5;
  if (unit2.kind !== "disciple") return;
  const progress = save2.disciples[unit2.templateId];
  const fabao = itemOf(save2.inventory, progress == null ? void 0 : progress.fabaoId);
  if (!(fabao == null ? void 0 : fabao.effect)) return;
  const value = (_a5 = fabao.effectValue) != null ? _a5 : 0;
  if (fabao.effect === "shield") unit2.shield = Math.round(unit2.maxHp * (value / 100));
  if (fabao.effect === "break") unit2.breakOnHit += value;
  if (fabao.effect === "heal") unit2.healAmp += value / 100;
}
function formationBodies(save2) {
  const bodies2 = [];
  const push2 = (id, position, onField) => {
    var _a5;
    if (!id) return;
    const template = templateOf(id);
    const stats = statsOf(save2, id);
    bodies2.push({
      name: template.name,
      side: "ally",
      kind: template.kind,
      sect: template.sect,
      root: template.root,
      position,
      onField,
      alive: true,
      atk: stats.atk,
      def: stats.def,
      elementAmp: 0,
      templateId: id,
      bondWith: (_a5 = partnerOf(save2, id)) != null ? _a5 : void 0,
      quality: template.quality,
      destiny: template.destiny
    });
  };
  save2.field.forEach((id, index) => push2(id, index, true));
  save2.bench.forEach((id, index) => push2(id, 6 + index, false));
  return bodies2;
}
function formationBondLines(save2) {
  return activeBondLines(formationBodies(save2));
}

// extra-ui/manifest.json
var manifest_default = {
  "beast-list-bg": {
    src: "extra-ui/img/beasts/list-bg.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 540,
    nativeH: 960,
    kind: "jpeg",
    bytes: 59542,
    pack: "extra-ui"
  },
  "beast-row-empty": {
    src: "extra-ui/img/beasts/row-empty.png",
    x: 0,
    y: 0,
    w: 536,
    h: 147,
    nativeW: 536,
    nativeH: 147,
    kind: "png",
    bytes: 16807,
    pack: "extra-ui"
  },
  "beast-rank-\u51E1": {
    src: "extra-ui/img/beasts/rank-\u51E1.png",
    x: 2,
    y: 2,
    w: 416,
    h: 176,
    nativeW: 80,
    nativeH: 34,
    kind: "png",
    bytes: 556,
    pack: "extra-ui"
  },
  "beast-rank-\u7075": {
    src: "extra-ui/img/beasts/rank-\u7075.png",
    x: 2,
    y: 2,
    w: 416,
    h: 176,
    nativeW: 80,
    nativeH: 34,
    kind: "png",
    bytes: 781,
    pack: "extra-ui"
  },
  "beast-rank-\u5B9D": {
    src: "extra-ui/img/beasts/rank-\u5B9D.png",
    x: 2,
    y: 2,
    w: 416,
    h: 176,
    nativeW: 80,
    nativeH: 34,
    kind: "png",
    bytes: 592,
    pack: "extra-ui"
  },
  "beast-rank-\u73CD": {
    src: "extra-ui/img/beasts/rank-\u73CD.png",
    x: 2,
    y: 2,
    w: 416,
    h: 176,
    nativeW: 80,
    nativeH: 34,
    kind: "png",
    bytes: 702,
    pack: "extra-ui"
  },
  "beast-stars-1": {
    src: "extra-ui/img/beasts/stars-1.png",
    x: 215,
    y: 23,
    w: 82,
    h: 82,
    nativeW: 82,
    nativeH: 82,
    kind: "png",
    bytes: 1284,
    pack: "extra-ui"
  },
  "beast-stars-2": {
    src: "extra-ui/img/beasts/stars-2.png",
    x: 169,
    y: 23,
    w: 174,
    h: 82,
    nativeW: 174,
    nativeH: 82,
    kind: "png",
    bytes: 1529,
    pack: "extra-ui"
  },
  "beast-stars-3": {
    src: "extra-ui/img/beasts/stars-3.png",
    x: 123,
    y: 23,
    w: 266,
    h: 82,
    nativeW: 200,
    nativeH: 62,
    kind: "png",
    bytes: 2256,
    pack: "extra-ui"
  },
  "beast-stars-4": {
    src: "extra-ui/img/beasts/stars-4.png",
    x: 77,
    y: 23,
    w: 358,
    h: 82,
    nativeW: 200,
    nativeH: 46,
    kind: "png",
    bytes: 2004,
    pack: "extra-ui"
  },
  "beast-stars-5": {
    src: "extra-ui/img/beasts/stars-5.png",
    x: 31,
    y: 23,
    w: 450,
    h: 82,
    nativeW: 200,
    nativeH: 36,
    kind: "png",
    bytes: 1688,
    pack: "extra-ui"
  },
  "beast-title": {
    src: "extra-ui/img/beasts/beast-title.png",
    x: 16,
    y: 11,
    w: 109,
    h: 52,
    nativeW: 109,
    nativeH: 52,
    kind: "png",
    bytes: 1677,
    pack: "extra-ui"
  },
  "beast-sub-1": {
    src: "extra-ui/img/beasts/beast-sub-1.png",
    x: 7,
    y: 7,
    w: 518,
    h: 28,
    nativeW: 518,
    nativeH: 28,
    kind: "png",
    bytes: 3523,
    pack: "extra-ui"
  },
  "beast-sub-2": {
    src: "extra-ui/img/beasts/beast-sub-2.png",
    x: 9,
    y: 7,
    w: 225,
    h: 28,
    nativeW: 225,
    nativeH: 28,
    kind: "png",
    bytes: 1602,
    pack: "extra-ui"
  },
  "beast-well-1": {
    src: "extra-ui/img/beasts/beast-well-1.png",
    x: 10,
    y: 7,
    w: 382,
    h: 27,
    nativeW: 382,
    nativeH: 27,
    kind: "png",
    bytes: 1897,
    pack: "extra-ui"
  },
  "beast-well-2": {
    src: "extra-ui/img/beasts/beast-well-2.png",
    x: 8,
    y: 8,
    w: 410,
    h: 26,
    nativeW: 410,
    nativeH: 26,
    kind: "png",
    bytes: 2108,
    pack: "extra-ui"
  },
  "beast-empty-1": {
    src: "extra-ui/img/beasts/beast-empty-1.png",
    x: 11,
    y: 8,
    w: 244,
    h: 28,
    nativeW: 244,
    nativeH: 28,
    kind: "png",
    bytes: 1388,
    pack: "extra-ui"
  },
  "beast-empty-2": {
    src: "extra-ui/img/beasts/beast-empty-2.png",
    x: 9,
    y: 8,
    w: 304,
    h: 28,
    nativeW: 304,
    nativeH: 28,
    kind: "png",
    bytes: 1767,
    pack: "extra-ui"
  },
  "beast-ask-btn": {
    src: "extra-ui/img/beasts/beast-ask-btn.png",
    x: 0,
    y: 0,
    w: 280,
    h: 80,
    nativeW: 280,
    nativeH: 80,
    kind: "png",
    bytes: 1927,
    pack: "extra-ui"
  },
  "beast-ask-veil": {
    src: "extra-ui/img/beasts/ask-veil.png",
    x: 0,
    y: 0,
    w: 280,
    h: 80,
    nativeW: 280,
    nativeH: 80,
    kind: "png",
    bytes: 621,
    pack: "extra-ui"
  },
  "beast-ask-locked-text": {
    src: "extra-ui/img/beasts/ask-locked-text.png",
    x: 12,
    y: 9,
    w: 196,
    h: 31,
    nativeW: 196,
    nativeH: 31,
    kind: "png",
    bytes: 1806,
    pack: "extra-ui"
  },
  "beast-detail-chrome": {
    src: "extra-ui/img/beasts/detail-chrome.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 540,
    nativeH: 960,
    kind: "jpeg",
    bytes: 57527,
    pack: "extra-ui"
  },
  "beast-detail-header": {
    src: "extra-ui/img/beasts/detail-header.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 672,
    nativeW: 540,
    nativeH: 504,
    kind: "jpeg",
    bytes: 31551,
    pack: "extra-ui"
  },
  "beast-paper-top": {
    src: "extra-ui/img/beasts/beast-paper-top.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 92,
    nativeW: 540,
    nativeH: 69,
    kind: "jpeg",
    bytes: 5146,
    pack: "extra-ui"
  },
  "beast-paper-bottom": {
    src: "extra-ui/img/beasts/beast-paper-bottom.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 116,
    nativeW: 540,
    nativeH: 87,
    kind: "jpeg",
    bytes: 6394,
    pack: "extra-ui"
  },
  "beast-paper-mid": {
    src: "extra-ui/img/beasts/beast-paper-mid.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 72,
    nativeW: 540,
    nativeH: 54,
    kind: "jpeg",
    bytes: 3594,
    pack: "extra-ui"
  },
  "beast-paper-repeat": {
    src: "extra-ui/img/beasts/beast-paper-repeat.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 72,
    nativeW: 540,
    nativeH: 54,
    kind: "jpeg",
    bytes: 3451,
    pack: "extra-ui"
  },
  "beast-btn-primary": {
    src: "extra-ui/img/beasts/btn-primary.png",
    x: 0,
    y: 0,
    w: 280,
    h: 80,
    nativeW: 280,
    nativeH: 80,
    kind: "png",
    bytes: 4231,
    pack: "extra-ui"
  },
  "beast-btn-small": {
    src: "extra-ui/img/beasts/btn-small.png",
    x: 0,
    y: 0,
    w: 200,
    h: 60,
    nativeW: 200,
    nativeH: 59,
    kind: "png",
    bytes: 2464,
    pack: "extra-ui"
  },
  "beast-detail-back": {
    src: "extra-ui/img/beasts/detail-back.png",
    x: 16,
    y: 8,
    w: 164,
    h: 48,
    nativeW: 164,
    nativeH: 48,
    kind: "png",
    bytes: 2616,
    pack: "extra-ui"
  },
  "master-shell": {
    src: "extra-ui/img/master/shell.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 540,
    nativeH: 960,
    kind: "jpeg",
    bytes: 74184,
    pack: "extra-ui"
  },
  "master-title-plaque": {
    src: "extra-ui/img/master/title-plaque.png",
    x: 159,
    y: 117,
    w: 402,
    h: 102,
    nativeW: 402,
    nativeH: 102,
    kind: "png",
    bytes: 2842,
    pack: "extra-ui"
  },
  "master-title-text": {
    src: "extra-ui/img/master/title-text.png",
    x: 306,
    y: 140,
    w: 106,
    h: 56,
    nativeW: 106,
    nativeH: 56,
    kind: "png",
    bytes: 914,
    pack: "extra-ui"
  },
  "master-back": {
    src: "extra-ui/img/master/back.png",
    x: 11,
    y: 13,
    w: 121,
    h: 61,
    nativeW: 121,
    nativeH: 61,
    kind: "png",
    bytes: 2081,
    pack: "extra-ui"
  },
  "master-paper": {
    src: "extra-ui/img/master/master-paper.png",
    x: 0,
    y: 0,
    w: 444,
    h: 242,
    nativeW: 444,
    nativeH: 242,
    kind: "png",
    bytes: 20873,
    pack: "extra-ui"
  },
  "master-heading": {
    src: "extra-ui/img/master/master-heading.png",
    x: 0,
    y: 0,
    w: 280,
    h: 97,
    nativeW: 280,
    nativeH: 97,
    kind: "png",
    bytes: 3354,
    pack: "extra-ui"
  },
  "master-btn-gold": {
    src: "extra-ui/img/master/master-btn-gold.png",
    x: 0,
    y: 0,
    w: 420,
    h: 165,
    nativeW: 420,
    nativeH: 165,
    kind: "png",
    bytes: 18696,
    pack: "extra-ui"
  },
  "master-btn-dark": {
    src: "extra-ui/img/master/master-btn-dark.png",
    x: 0,
    y: 0,
    w: 420,
    h: 172,
    nativeW: 420,
    nativeH: 172,
    kind: "png",
    bytes: 15039,
    pack: "extra-ui"
  },
  "master-chip-idle": {
    src: "extra-ui/img/master/master-chip-idle.png",
    x: 0,
    y: 0,
    w: 400,
    h: 164,
    nativeW: 400,
    nativeH: 164,
    kind: "png",
    bytes: 20913,
    pack: "extra-ui"
  },
  "master-chip-selected": {
    src: "extra-ui/img/master/master-chip-selected.png",
    x: 0,
    y: 0,
    w: 400,
    h: 164,
    nativeW: 400,
    nativeH: 164,
    kind: "png",
    bytes: 17325,
    pack: "extra-ui"
  },
  "dispatch-header": {
    src: "extra-ui/img/dispatch/header.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 488,
    nativeW: 540,
    nativeH: 366,
    kind: "jpeg",
    bytes: 37666,
    pack: "extra-ui"
  },
  "dispatch-rail-left": {
    src: "extra-ui/img/dispatch/dispatch-rail-left.png",
    x: 0,
    y: 0,
    w: 48,
    h: 340,
    nativeW: 48,
    nativeH: 340,
    kind: "png",
    bytes: 4280,
    pack: "extra-ui"
  },
  "dispatch-rail-right": {
    src: "extra-ui/img/dispatch/dispatch-rail-right.png",
    x: 0,
    y: 0,
    w: 48,
    h: 340,
    nativeW: 48,
    nativeH: 340,
    kind: "png",
    bytes: 3705,
    pack: "extra-ui"
  },
  "dispatch-gap": {
    src: "extra-ui/img/dispatch/dispatch-gap.png",
    x: 0,
    y: 0,
    w: 720,
    h: 24,
    nativeW: 720,
    nativeH: 24,
    kind: "png",
    bytes: 2929,
    pack: "extra-ui"
  },
  "dispatch-btn-shell": {
    src: "extra-ui/img/dispatch/dispatch-btn-shell.png",
    x: 0,
    y: 0,
    w: 144,
    h: 93,
    nativeW: 144,
    nativeH: 77,
    kind: "png",
    bytes: 1345,
    pack: "extra-ui"
  },
  "dispatch-board": {
    src: "extra-ui/img/dispatch/board.png",
    x: 0,
    y: 0,
    w: 624,
    h: 456,
    nativeW: 624,
    nativeH: 456,
    kind: "png",
    bytes: 65886,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-description-1": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-description-1.png",
    x: 71,
    y: 93,
    w: 294,
    h: 33,
    nativeW: 294,
    nativeH: 33,
    kind: "png",
    bytes: 1971,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-description-2": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-description-2.png",
    x: 72,
    y: 135,
    w: 241,
    h: 32,
    nativeW: 241,
    nativeH: 32,
    kind: "png",
    bytes: 1810,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-idle-helper": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-idle-helper.png",
    x: 75,
    y: 367,
    w: 239,
    h: 27,
    nativeW: 239,
    nativeH: 27,
    kind: "png",
    bytes: 1946,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-need-label": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-need-label.png",
    x: 72,
    y: 194,
    w: 48,
    h: 27,
    nativeW: 48,
    nativeH: 27,
    kind: "png",
    bytes: 589,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-need": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-need.png",
    x: 135,
    y: 192,
    w: 195,
    h: 29,
    nativeW: 195,
    nativeH: 29,
    kind: "png",
    bytes: 1259,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-reward-1": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-reward-1.png",
    x: 136,
    y: 242,
    w: 218,
    h: 29,
    nativeW: 218,
    nativeH: 29,
    kind: "png",
    bytes: 1150,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-reward-2": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-reward-2.png",
    x: 136,
    y: 282,
    w: 97,
    h: 29,
    nativeW: 97,
    nativeH: 29,
    kind: "png",
    bytes: 752,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-reward-label": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-reward-label.png",
    x: 72,
    y: 244,
    w: 48,
    h: 26,
    nativeW: 48,
    nativeH: 26,
    kind: "png",
    bytes: 729,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-status": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-status.png",
    x: 478,
    y: 50,
    w: 85,
    h: 24,
    nativeW: 85,
    nativeH: 24,
    kind: "png",
    bytes: 751,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-time-label": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-time-label.png",
    x: 412,
    y: 194,
    w: 49,
    h: 26,
    nativeW: 49,
    nativeH: 26,
    kind: "png",
    bytes: 611,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-time": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-time.png",
    x: 475,
    y: 193,
    w: 75,
    h: 27,
    nativeW: 75,
    nativeH: 27,
    kind: "png",
    bytes: 578,
    pack: "extra-ui"
  },
  "dispatch-type-baicao-caiyao-title": {
    src: "extra-ui/img/dispatch/type/baicao-caiyao-title.png",
    x: 72,
    y: 40,
    w: 127,
    h: 36,
    nativeW: 127,
    nativeH: 36,
    kind: "png",
    bytes: 1563,
    pack: "extra-ui"
  },
  "dispatch-type-button-claim": {
    src: "extra-ui/img/dispatch/type/button-claim.png",
    x: 30,
    y: 27,
    w: 83,
    h: 38,
    nativeW: 83,
    nativeH: 38,
    kind: "png",
    bytes: 1152,
    pack: "extra-ui"
  },
  "dispatch-type-button-one-click": {
    src: "extra-ui/img/dispatch/type/button-one-click.png",
    x: 12,
    y: 26,
    w: 120,
    h: 39,
    nativeW: 120,
    nativeH: 39,
    kind: "png",
    bytes: 1496,
    pack: "extra-ui"
  },
  "dispatch-type-button-recall": {
    src: "extra-ui/img/dispatch/type/button-recall.png",
    x: 35,
    y: 29,
    w: 76,
    h: 35,
    nativeW: 76,
    nativeH: 35,
    kind: "png",
    bytes: 965,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-description-1": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-description-1.png",
    x: 72,
    y: 93,
    w: 237,
    h: 33,
    nativeW: 237,
    nativeH: 33,
    kind: "png",
    bytes: 1642,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-description-2": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-description-2.png",
    x: 70,
    y: 135,
    w: 243,
    h: 32,
    nativeW: 243,
    nativeH: 32,
    kind: "png",
    bytes: 1762,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-idle-helper": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-idle-helper.png",
    x: 75,
    y: 367,
    w: 239,
    h: 27,
    nativeW: 239,
    nativeH: 27,
    kind: "png",
    bytes: 1946,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-need-label": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-need-label.png",
    x: 72,
    y: 194,
    w: 48,
    h: 27,
    nativeW: 48,
    nativeH: 27,
    kind: "png",
    bytes: 589,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-need": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-need.png",
    x: 136,
    y: 192,
    w: 169,
    h: 29,
    nativeW: 169,
    nativeH: 29,
    kind: "png",
    bytes: 1263,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-reward-1": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-reward-1.png",
    x: 136,
    y: 243,
    w: 265,
    h: 28,
    nativeW: 265,
    nativeH: 28,
    kind: "png",
    bytes: 1464,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-reward-2": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-reward-2.png",
    x: 136,
    y: 283,
    w: 133,
    h: 28,
    nativeW: 133,
    nativeH: 28,
    kind: "png",
    bytes: 927,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-reward-label": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-reward-label.png",
    x: 72,
    y: 244,
    w: 48,
    h: 26,
    nativeW: 48,
    nativeH: 26,
    kind: "png",
    bytes: 729,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-status": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-status.png",
    x: 478,
    y: 50,
    w: 85,
    h: 24,
    nativeW: 85,
    nativeH: 24,
    kind: "png",
    bytes: 751,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-time-label": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-time-label.png",
    x: 412,
    y: 194,
    w: 49,
    h: 26,
    nativeW: 49,
    nativeH: 26,
    kind: "png",
    bytes: 611,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-time": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-time.png",
    x: 474,
    y: 193,
    w: 76,
    h: 27,
    nativeW: 76,
    nativeH: 27,
    kind: "png",
    bytes: 558,
    pack: "extra-ui"
  },
  "dispatch-type-guanmo-lunjian-title": {
    src: "extra-ui/img/dispatch/type/guanmo-lunjian-title.png",
    x: 71,
    y: 39,
    w: 127,
    h: 37,
    nativeW: 127,
    nativeH: 37,
    kind: "png",
    bytes: 1763,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-description-1": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-description-1.png",
    x: 71,
    y: 93,
    w: 322,
    h: 32,
    nativeW: 322,
    nativeH: 32,
    kind: "png",
    bytes: 2042,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-description-2": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-description-2.png",
    x: 72,
    y: 135,
    w: 213,
    h: 33,
    nativeW: 213,
    nativeH: 33,
    kind: "png",
    bytes: 1588,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-idle-helper": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-idle-helper.png",
    x: 75,
    y: 367,
    w: 239,
    h: 27,
    nativeW: 239,
    nativeH: 27,
    kind: "png",
    bytes: 1946,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-need-label": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-need-label.png",
    x: 72,
    y: 194,
    w: 48,
    h: 27,
    nativeW: 48,
    nativeH: 27,
    kind: "png",
    bytes: 589,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-need": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-need.png",
    x: 134,
    y: 192,
    w: 148,
    h: 29,
    nativeW: 148,
    nativeH: 29,
    kind: "png",
    bytes: 1011,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-reward-1": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-reward-1.png",
    x: 136,
    y: 242,
    w: 219,
    h: 29,
    nativeW: 219,
    nativeH: 29,
    kind: "png",
    bytes: 1166,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-reward-label": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-reward-label.png",
    x: 72,
    y: 244,
    w: 48,
    h: 26,
    nativeW: 48,
    nativeH: 26,
    kind: "png",
    bytes: 729,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-status": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-status.png",
    x: 478,
    y: 50,
    w: 85,
    h: 24,
    nativeW: 85,
    nativeH: 24,
    kind: "png",
    bytes: 751,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-time-label": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-time-label.png",
    x: 412,
    y: 194,
    w: 49,
    h: 26,
    nativeW: 49,
    nativeH: 26,
    kind: "png",
    bytes: 611,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-time": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-time.png",
    x: 475,
    y: 193,
    w: 87,
    h: 27,
    nativeW: 87,
    nativeH: 27,
    kind: "png",
    bytes: 713,
    pack: "extra-ui"
  },
  "dispatch-type-shanmen-xunye-title": {
    src: "extra-ui/img/dispatch/type/shanmen-xunye-title.png",
    x: 73,
    y: 39,
    w: 129,
    h: 36,
    nativeW: 129,
    nativeH: 36,
    kind: "png",
    bytes: 1546,
    pack: "extra-ui"
  },
  "dispatch-footer": {
    src: "extra-ui/img/dispatch/footer.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 30,
    nativeW: 540,
    nativeH: 22,
    kind: "jpeg",
    bytes: 2460,
    pack: "extra-ui"
  },
  "askling-altar": {
    src: "extra-ui/img/askling/altar.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 540,
    nativeH: 960,
    kind: "jpeg",
    bytes: 72215,
    pack: "extra-ui"
  },
  "trial05-bg": {
    src: "extra-ui/img/trial05/bg.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 195461,
    pack: "extra-ui"
  },
  "trial05-footer-wood": {
    src: "extra-ui/img/trial05/footer-wood.jpg",
    x: 0,
    y: 800,
    w: 720,
    h: 310,
    nativeW: 720,
    nativeH: 310,
    kind: "jpeg",
    bytes: 43799,
    pack: "extra-ui"
  },
  "trial05-banner": {
    src: "extra-ui/img/trial05/banner.png",
    x: 88,
    y: 252,
    w: 544,
    h: 216,
    nativeW: 560,
    nativeH: 240,
    kind: "png",
    bytes: 47823,
    pack: "extra-ui"
  },
  "trial05-back": {
    src: "extra-ui/img/trial05/back.png",
    x: 16,
    y: 28,
    w: 114,
    h: 72,
    nativeW: 114,
    nativeH: 72,
    kind: "png",
    bytes: 2510,
    pack: "extra-ui"
  },
  "trial05-row-idle": {
    src: "extra-ui/img/trial05/idle.jpg",
    x: 0,
    y: 0,
    w: 672,
    h: 112,
    nativeW: 672,
    nativeH: 112,
    kind: "jpeg",
    bytes: 10499,
    pack: "extra-ui"
  },
  "trial05-row-selected": {
    src: "extra-ui/img/trial05/selected.jpg",
    x: 0,
    y: 0,
    w: 672,
    h: 132,
    nativeW: 672,
    nativeH: 132,
    kind: "jpeg",
    bytes: 17576,
    pack: "extra-ui"
  },
  "trial05-chip": {
    src: "extra-ui/img/trial05/chip.png",
    x: 0,
    y: 0,
    w: 196,
    h: 43,
    nativeW: 196,
    nativeH: 43,
    kind: "png",
    bytes: 1564,
    pack: "extra-ui"
  },
  "trial05-battle": {
    src: "extra-ui/img/trial05/battle.png",
    x: 150,
    y: 1016,
    w: 420,
    h: 132,
    nativeW: 420,
    nativeH: 132,
    kind: "png",
    bytes: 16213,
    pack: "extra-ui"
  },
  "trial05-title": {
    src: "extra-ui/img/trial05/title.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 6783,
    pack: "extra-ui"
  },
  "enhance-bg-default-all-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-all-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 131170,
    pack: "extra-ui"
  },
  "enhance-bg-default-all-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-all-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 130019,
    pack: "extra-ui"
  },
  "enhance-bg-default-weapons-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-weapons-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 131006,
    pack: "extra-ui"
  },
  "enhance-bg-default-weapons-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-weapons-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 129877,
    pack: "extra-ui"
  },
  "enhance-bg-default-armor-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-armor-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 130904,
    pack: "extra-ui"
  },
  "enhance-bg-default-armor-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-armor-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 129793,
    pack: "extra-ui"
  },
  "enhance-bg-default-charms-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-charms-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 130976,
    pack: "extra-ui"
  },
  "enhance-bg-default-charms-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-charms-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 129834,
    pack: "extra-ui"
  },
  "enhance-bg-default-fabao-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-fabao-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 131030,
    pack: "extra-ui"
  },
  "enhance-bg-default-fabao-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-fabao-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 129886,
    pack: "extra-ui"
  },
  "enhance-bg-default-materials-on": {
    src: "extra-ui/img/enhance/enhance-bg-default-materials-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 131043,
    pack: "extra-ui"
  },
  "enhance-bg-default-materials-off": {
    src: "extra-ui/img/enhance/enhance-bg-default-materials-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 129892,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-all-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-all-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122763,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-all-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-all-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121655,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-weapons-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-weapons-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122624,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-weapons-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-weapons-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121515,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-armor-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-armor-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122568,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-armor-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-armor-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121414,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-charms-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-charms-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122625,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-charms-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-charms-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121493,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-fabao-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-fabao-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122641,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-fabao-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-fabao-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121512,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-materials-on": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-materials-on.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 122691,
    pack: "extra-ui"
  },
  "enhance-bg-overflow-materials-off": {
    src: "extra-ui/img/enhance/enhance-bg-overflow-materials-off.jpg",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "jpeg",
    bytes: 121523,
    pack: "extra-ui"
  },
  "enhance-jade": {
    src: "extra-ui/img/enhance/enhance-jade.png",
    x: 76,
    y: -6,
    w: 356,
    h: 356,
    nativeW: 356,
    nativeH: 356,
    kind: "png",
    bytes: 23842,
    pack: "extra-ui"
  },
  "enhance-nameplate": {
    src: "extra-ui/img/enhance/enhance-nameplate.png",
    x: 131,
    y: 306,
    w: 247,
    h: 86,
    nativeW: 247,
    nativeH: 86,
    kind: "png",
    bytes: 2930,
    pack: "extra-ui"
  },
  "enhance-quality": {
    src: "extra-ui/img/enhance/enhance-quality.png",
    x: 173,
    y: 378,
    w: 163,
    h: 70,
    nativeW: 163,
    nativeH: 70,
    kind: "png",
    bytes: 1888,
    pack: "extra-ui"
  },
  "enhance-paper": {
    src: "extra-ui/img/enhance/enhance-paper.png",
    x: 0,
    y: 393,
    w: 506,
    h: 112,
    nativeW: 506,
    nativeH: 112,
    kind: "png",
    bytes: 12512,
    pack: "extra-ui"
  },
  "enhance-cost-frame1": {
    src: "extra-ui/img/enhance/enhance-cost-frame1.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 3966,
    pack: "extra-ui"
  },
  "enhance-cost-frame2": {
    src: "extra-ui/img/enhance/enhance-cost-frame2.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 3926,
    pack: "extra-ui"
  },
  "enhance-lingshi": {
    src: "extra-ui/img/enhance/enhance-lingshi.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 2092,
    pack: "extra-ui"
  },
  "enhance-feedback-shell": {
    src: "extra-ui/img/enhance/enhance-feedback-shell.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 3127,
    pack: "extra-ui"
  },
  "enhance-feedback-gold": {
    src: "extra-ui/img/enhance/enhance-feedback-gold.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 19145,
    pack: "extra-ui"
  },
  "enhance-feedback-highlight": {
    src: "extra-ui/img/enhance/enhance-feedback-highlight.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 2789,
    pack: "extra-ui"
  },
  "settings-shell": {
    src: "extra-ui/img/settings/shell.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 191367
  },
  "settings-components": {
    src: "extra-ui/img/settings/components.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 67990
  },
  "settings-type-fixed": {
    src: "extra-ui/img/settings/type-fixed.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 41989
  },
  "settings-reset-shell": {
    src: "extra-ui/img/settings/reset-shell.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 154321
  },
  "settings-reset-buttons": {
    src: "extra-ui/img/settings/reset-buttons.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 29841
  },
  "settings-reset-type": {
    src: "extra-ui/img/settings/reset-type.png",
    x: 0,
    y: 0,
    w: 720,
    h: 1280,
    nativeW: 720,
    nativeH: 1280,
    kind: "png",
    bytes: 40965
  },
  "settings-slider-fill": {
    src: "extra-ui/img/settings/slider-fill.png",
    x: 0,
    y: 0,
    w: 270,
    h: 35,
    nativeW: 270,
    nativeH: 35,
    kind: "png",
    bytes: 4988
  },
  "settings-slider-knob": {
    src: "extra-ui/img/settings/slider-knob.png",
    x: 0,
    y: 0,
    w: 40,
    h: 39,
    nativeW: 40,
    nativeH: 39,
    kind: "png",
    bytes: 2233
  },
  "settings-input-slot": {
    src: "extra-ui/img/settings/input-slot.png",
    x: 210,
    y: 302,
    w: 220,
    h: 51,
    nativeW: 220,
    nativeH: 51,
    kind: "png",
    bytes: 7904
  },
  "detail-popup-bio": {
    src: "extra-ui/img/settings/popup-bio.png",
    x: 50,
    y: 409,
    w: 620,
    h: 462,
    nativeW: 620,
    nativeH: 462,
    kind: "png",
    bytes: 84488
  },
  "detail-btn-cancel": {
    src: "extra-ui/img/settings/btn-cancel.png",
    x: 0,
    y: 0,
    w: 216,
    h: 80,
    nativeW: 216,
    nativeH: 80,
    kind: "png",
    bytes: 12236
  },
  "detail-btn-confirm": {
    src: "extra-ui/img/settings/btn-confirm.png",
    x: 0,
    y: 0,
    w: 216,
    h: 80,
    nativeW: 216,
    nativeH: 80,
    kind: "png",
    bytes: 7700
  },
  "chapter-title-plaque-empty": {
    src: "extra-ui/img/trial-chapters/chapter-title-plaque-empty.png",
    x: 354,
    y: 0,
    w: 305,
    h: 51,
    nativeW: 305,
    nativeH: 51,
    kind: "png",
    bytes: 25576,
    pack: "extra-ui"
  },
  "icon-lock-gold": {
    src: "extra-ui/img/trial-chapters/icon-lock-gold.png",
    x: 328,
    y: 0,
    w: 58,
    h: 86,
    nativeW: 58,
    nativeH: 86,
    kind: "png",
    bytes: 8280,
    pack: "extra-ui"
  }
};

// src/assets.ts
var extraManifest = manifest_default;
var images = /* @__PURE__ */ new Map();
var vfxManifest = null;
function setVfxManifest(next) {
  vfxManifest = next;
}
function createImage() {
  if (typeof wx !== "undefined" && typeof wx.createImage === "function") return wx.createImage();
  throw new Error("\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u521B\u5EFA\u56FE\u7247");
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = createImage();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("\u56FE\u7247\u52A0\u8F7D\u5931\u8D25"));
    img.src = src;
  });
}
async function loadExtraImages() {
  const keys = Object.keys(extraManifest).filter((key) => key !== "__audio");
  await Promise.all(keys.map((key) => loadOne(key, extraManifest)));
}
async function loadOne(key, source) {
  const item = source[key];
  if (!item || typeof item !== "object" || !("src" in item) || !item.src) return;
  try {
    images.set(key, await loadImage(item.src));
  } catch (e2) {
  }
}
var extraAudio = /* @__PURE__ */ new Map();
var extraAudioHook = null;
function registerExtraAudio(entries) {
  for (const [key, src] of Object.entries(entries)) extraAudio.set(key, src);
  extraAudioHook == null ? void 0 : extraAudioHook();
}

// src/engine.ts
var DESIGN_W = 720;
var DESIGN_H = 1280;
var KAITI_FAMILY = "Qingxiao Kaiti";
function box(x, y, w, h) {
  return { x, y, w, h };
}
function contains(r, x, y) {
  return x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h;
}

// src/coach.ts
var TAB_TOP = 1165;
var GIFT_MASK = box(0, 0, 720, 1165);
var GIFT_PANEL = box(37, 446, 646, 218);
var GIFT_BUTTON = box(221, 575, 276, 79);
var IDLE_CLAIM = box(211, 868, 298, 71);
var BATTLE_BTN = box(90 * (720 / 430), 607 * (720 / 430), (341 - 90) * (720 / 430), (686 - 607) * (720 / 430));
var CONFIRM_FORMATION = box(220, 1971, 280, 80);
var PREVIEW = 430;
var S = DESIGN_W / PREVIEW;
var HOLE_PAD = 6 * S;
var COACH_GAP = 8 * S;
var CLEARANCE = 6 * S;
var SIDE_SAFETY = 12 * S;
var POINTER_W = 22 * S;
var POINTER_ASPECT = 417 / 294;
var POINTER_H = POINTER_W * POINTER_ASPECT;
var PLAQUE_ASPECT = 127 / 640;
var HIGHLIGHT = {
  outer: "#ad8b4c",
  inner: "#745629",
  outerStroke: 2 * S,
  innerStroke: 1 * S,
  radius: 4 * S
};
var WIDE = {
  "idle-claim": { x: 22, w: 386, gap: 28, prefer: "below" },
  "disciple-ling-qingqiu": { x: 29, w: 372, gap: 0, prefer: "above" },
  "confirm-formation": { x: 18, w: 394, gap: 32, prefer: "above" },
  "stage-shanmen": { x: 16, w: 398, gap: 39, prefer: "above" }
};
var GUIDE_ALIASES = {
  "home-disciples": ["home-disciples", "tab-disciples"],
  "home-formation": ["home-formation", "tab-formation"],
  "home-arena": ["home-arena", "tab-arena"],
  "home-beasts": ["home-beasts", "tab-beasts"]
};
function padHole(targetBox) {
  return box(targetBox.x - HOLE_PAD, targetBox.y - HOLE_PAD, targetBox.w + HOLE_PAD * 2, targetBox.h + HOLE_PAD * 2);
}
function safeArea(hasTabBar) {
  return {
    top: CLEARANCE,
    bottom: (hasTabBar ? TAB_TOP : DESIGN_H) - CLEARANCE
  };
}
function scrollDeltaToReveal(targetBox, hasTabBar) {
  if (targetBox.y >= TAB_TOP && targetBox.y + targetBox.h <= DESIGN_H + 8) return 0;
  const safe = safeArea(hasTabBar);
  const holeTop = targetBox.y - HOLE_PAD;
  const holeBottom = targetBox.y + targetBox.h + HOLE_PAD;
  let delta = 0;
  if (holeBottom > safe.bottom) delta += holeBottom - safe.bottom;
  if (holeTop - delta < safe.top) delta -= safe.top - (holeTop - delta);
  return Math.abs(delta) < 0.5 ? 0 : delta;
}
function layoutPlaque(key, targetBox, hasTabBar) {
  const safe = safeArea(hasTabBar);
  const spec = WIDE[key];
  let tipW;
  let tipLeft;
  let gap;
  let prefer;
  if (spec) {
    tipW = DESIGN_W * spec.w / PREVIEW;
    tipLeft = DESIGN_W * spec.x / PREVIEW;
    gap = spec.gap * S;
    prefer = spec.prefer;
  } else {
    const maxWidth = Math.max(0, DESIGN_W - SIDE_SAFETY * 2);
    tipW = Math.min(maxWidth, Math.max(200 * S, targetBox.w + 48 * S));
    const center = targetBox.x + targetBox.w / 2;
    tipLeft = Math.min(Math.max(center - tipW / 2, SIDE_SAFETY), DESIGN_W - SIDE_SAFETY - tipW);
    gap = COACH_GAP + POINTER_H;
    prefer = null;
  }
  const tipH = tipW * PLAQUE_ASPECT;
  const below = targetBox.y + targetBox.h + gap;
  const above = targetBox.y - gap - tipH;
  const fitsBelow = below + tipH <= safe.bottom;
  const fitsAbove = above >= safe.top;
  let tipAbove = prefer === "above" ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;
  if (prefer === "below" && fitsBelow) tipAbove = false;
  if (prefer === "above" && fitsAbove) tipAbove = true;
  let tipTop = tipAbove ? Math.max(safe.top, above) : below;
  if (tipTop + tipH > safe.bottom) tipTop = Math.max(safe.top, safe.bottom - tipH);
  if (tipTop < safe.top) tipTop = safe.top;
  let plaque = box(tipLeft, tipTop, tipW, tipH);
  const overlaps = plaque.y < targetBox.y + targetBox.h && plaque.y + plaque.h > targetBox.y && plaque.x < targetBox.x + targetBox.w && plaque.x + plaque.w > targetBox.x;
  if (overlaps) {
    tipAbove = !tipAbove;
    tipTop = tipAbove ? Math.max(safe.top, targetBox.y - gap - tipH) : targetBox.y + targetBox.h + gap;
    if (tipTop + tipH > safe.bottom) tipTop = Math.max(safe.top, safe.bottom - tipH);
    if (tipTop < safe.top) tipTop = safe.top;
    plaque = box(tipLeft, tipTop, tipW, tipH);
  }
  const px = plaque.x + plaque.w / 2 - POINTER_W / 2;
  const pointer = tipAbove ? box(px, plaque.y + plaque.h, POINTER_W, POINTER_H) : box(px, plaque.y - POINTER_H, POINTER_W, POINTER_H);
  return { plaque, pointer, tipAbove };
}
function planCoach(targetBox, target, hasTabBar) {
  const delta = scrollDeltaToReveal(targetBox, hasTabBar);
  const shifted = delta ? box(targetBox.x, targetBox.y - delta, targetBox.w, targetBox.h) : targetBox;
  const laid = layoutPlaque(target.key, shifted, hasTabBar);
  return {
    target,
    targetBox: shifted,
    hole: padHole(shifted),
    allowTabs: !target.tab,
    tabTop: hasTabBar ? TAB_TOP : DESIGN_H,
    plaque: laid.plaque,
    pointer: laid.pointer,
    tipAbove: laid.tipAbove,
    scrollDelta: delta
  };
}
function aliasKeys(key) {
  var _a5;
  return (_a5 = GUIDE_ALIASES[key]) != null ? _a5 : [key];
}
function coachAllowsClick(plan, x, y) {
  if (contains(plan.hole, x, y)) return true;
  if (plan.allowTabs && y >= plan.tabTop) return true;
  return false;
}

// src/warehouse-layout.ts
var WAREHOUSE_TABS = ["\u5168\u90E8", "\u5175\u5668", "\u7532\u80C4", "\u7075\u4F69", "\u6CD5\u5B9D", "\u6750\u6599"];
var WAREHOUSE_TAB_BOX = {
  \u5168\u90E8: box(48, 179, 96, 52),
  \u5175\u5668: box(154, 179, 96, 52),
  \u7532\u80C4: box(259, 179, 96, 52),
  \u7075\u4F69: box(364, 179, 96, 52),
  \u6CD5\u5B9D: box(469, 179, 96, 52),
  \u6750\u6599: box(575, 179, 96, 52)
};
var WAREHOUSE_INSPECT = box(16, 1004, 688, 276);
var WAREHOUSE_EQUIP_BTN = box(131, 1160, 194, 70);
var WAREHOUSE_DETAIL_BTN = box(392, 1160, 194, 70);
var WAREHOUSE_BACK = box(16, 16, 124, 80);
var WAREHOUSE_TITLE = box(180, 24, 360, 116);
function filterWarehouse(items, tab) {
  if (tab === "\u5168\u90E8") return items;
  return items.filter((item) => item.kind === tab);
}

// src/detail-layout.ts
var rect = ([x0, y0, x1, y1]) => box(x0, y0, x1 - x0, y1 - y0);
var DETAIL_ART = rect([104, 104, 424, 458]);
var DETAIL_NAME = rect([128, 476, 404, 536]);
var DETAIL_RIGHT = [
  rect([504, 152, 676, 214]),
  rect([504, 262, 676, 324]),
  rect([504, 372, 676, 434])
];
var DETAIL_STATS = rect([126, 632, 596, 680]);
var DETAIL_SKILLS = [
  rect([126, 732, 248, 764]),
  rect([292, 732, 416, 764]),
  rect([458, 732, 580, 764])
];
var DETAIL_REALM_TEXT = rect([250, 796, 454, 826]);
var DETAIL_BREAK = rect([228, 844, 472, 906]);
var DETAIL_BACK = rect([526, 40, 684, 120]);
var DETAIL_BOND = rect([296, 1172, 604, 1212]);
var DETAIL_REALM_SEAL = rect([377, 122, 416, 192]);
var DETAIL_WELLS_OUTER = {
  weapon: rect([138, 934, 331, 1025]),
  armor: rect([380, 936, 583, 1025]),
  charm: rect([138, 1060, 331, 1143]),
  fabao: rect([381, 1061, 584, 1143])
};
var DETAIL_WELLS_INNER = {
  weapon: rect([146, 942, 323, 1017]),
  armor: rect([389, 945, 575, 1017]),
  charm: rect([146, 1068, 323, 1135]),
  fabao: rect([390, 1069, 576, 1135])
};
var DETAIL_SLOTS = ["weapon", "armor", "charm", "fabao"];

// src/vendor/ui/battle-slot-rectangles.json
var battle_slot_rectangles_default = [
  {
    id: "E1",
    name: "\u970D\u70C8\u5C71",
    frame: [
      111,
      247,
      150,
      182
    ],
    well: [
      116,
      253,
      256,
      389
    ],
    hp: [
      120,
      391,
      253,
      405
    ],
    shield: [
      120,
      410,
      253,
      425
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        142
      ],
      hp: [
        9,
        144,
        142,
        158
      ],
      shield: [
        9,
        163,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      186,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      143,
      158,
      162,
      178,
      179,
      181
    ],
    master: "e",
    mirror: false
  },
  {
    id: "E2",
    name: "\u53F6\u65E0\u75D5",
    frame: [
      282,
      247,
      150,
      182
    ],
    well: [
      287,
      253,
      427,
      389
    ],
    hp: [
      291,
      391,
      424,
      405
    ],
    shield: [
      291,
      411,
      424,
      425
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        142
      ],
      hp: [
        9,
        144,
        142,
        158
      ],
      shield: [
        9,
        164,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      146,
      161,
      165,
      179,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      143,
      158,
      163,
      178,
      179,
      181
    ],
    master: "f",
    mirror: false
  },
  {
    id: "E3",
    name: "\u67F3\u6697\u9999",
    frame: [
      453,
      247,
      150,
      182
    ],
    well: [
      458,
      253,
      598,
      389
    ],
    hp: [
      462,
      391,
      595,
      405
    ],
    shield: [
      462,
      411,
      595,
      425
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        142
      ],
      hp: [
        9,
        144,
        142,
        158
      ],
      shield: [
        9,
        164,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      184,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      143,
      158,
      163,
      178,
      179,
      181
    ],
    master: "g",
    mirror: false
  },
  {
    id: "E4",
    name: "\u8D64\u7130\u9E3E",
    frame: [
      111,
      440,
      150,
      183
    ],
    well: [
      116,
      446,
      256,
      582
    ],
    hp: [
      120,
      584,
      253,
      598
    ],
    shield: [
      120,
      604,
      253,
      618
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        142
      ],
      hp: [
        9,
        144,
        142,
        158
      ],
      shield: [
        9,
        164,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      146,
      161,
      165,
      179,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      143,
      158,
      163,
      178,
      180,
      182
    ],
    master: "f",
    mirror: true
  },
  {
    id: "E5",
    name: "\u9547\u5CB3\u7384\u9F9F",
    frame: [
      282,
      440,
      150,
      183
    ],
    well: [
      287,
      446,
      427,
      583
    ],
    hp: [
      291,
      585,
      424,
      598
    ],
    shield: [
      291,
      604,
      424,
      618
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        143
      ],
      hp: [
        9,
        145,
        142,
        158
      ],
      shield: [
        9,
        164,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      184,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      144,
      158,
      163,
      178,
      180,
      182
    ],
    master: "g",
    mirror: true
  },
  {
    id: "E6",
    name: "\u566C\u91D1\u96D5",
    frame: [
      453,
      440,
      150,
      183
    ],
    well: [
      458,
      446,
      598,
      583
    ],
    hp: [
      462,
      585,
      595,
      598
    ],
    shield: [
      462,
      604,
      595,
      618
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        143
      ],
      hp: [
        9,
        145,
        142,
        158
      ],
      shield: [
        9,
        164,
        142,
        178
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      186,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      144,
      158,
      163,
      178,
      180,
      182
    ],
    master: "e",
    mirror: true
  },
  {
    id: "A1",
    name: "\u82CF\u665A\u9752",
    frame: [
      111,
      735,
      150,
      177
    ],
    well: [
      116,
      741,
      256,
      872
    ],
    hp: [
      120,
      874,
      253,
      887
    ],
    shield: [
      120,
      893,
      253,
      907
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        137
      ],
      hp: [
        9,
        139,
        142,
        152
      ],
      shield: [
        9,
        158,
        142,
        172
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      184,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      138,
      152,
      157,
      172,
      174,
      176
    ],
    master: "g",
    mirror: true
  },
  {
    id: "A2",
    name: "\u51CC\u6E05\u79CB",
    frame: [
      282,
      735,
      150,
      177
    ],
    well: [
      287,
      741,
      427,
      872
    ],
    hp: [
      291,
      874,
      424,
      887
    ],
    shield: [
      291,
      893,
      424,
      907
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        137
      ],
      hp: [
        9,
        139,
        142,
        152
      ],
      shield: [
        9,
        158,
        142,
        172
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      186,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      138,
      152,
      157,
      172,
      174,
      176
    ],
    master: "e",
    mirror: false
  },
  {
    id: "A3",
    name: "\u94C1\u65E0\u53CC",
    frame: [
      453,
      735,
      150,
      177
    ],
    well: [
      458,
      741,
      598,
      872
    ],
    hp: [
      462,
      874,
      595,
      887
    ],
    shield: [
      462,
      893,
      595,
      907
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        137
      ],
      hp: [
        9,
        139,
        142,
        152
      ],
      shield: [
        9,
        158,
        142,
        172
      ]
    },
    y_mesh_source: [
      0,
      4,
      146,
      161,
      165,
      179,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      138,
      152,
      157,
      172,
      174,
      176
    ],
    master: "f",
    mirror: false
  },
  {
    id: "A4",
    name: "\u9752\u68A7\u7075\u9E7F",
    frame: [
      111,
      921,
      150,
      179
    ],
    well: [
      116,
      927,
      256,
      1059
    ],
    hp: [
      120,
      1061,
      253,
      1075
    ],
    shield: [
      120,
      1080,
      253,
      1095
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        138
      ],
      hp: [
        9,
        140,
        142,
        154
      ],
      shield: [
        9,
        159,
        142,
        174
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      186,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      139,
      154,
      158,
      174,
      176,
      178
    ],
    master: "e",
    mirror: true
  },
  {
    id: "A5",
    name: "\u7384\u6C34\u86DF",
    frame: [
      282,
      921,
      150,
      179
    ],
    well: [
      287,
      927,
      427,
      1060
    ],
    hp: [
      291,
      1062,
      424,
      1075
    ],
    shield: [
      291,
      1081,
      424,
      1095
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        139
      ],
      hp: [
        9,
        141,
        142,
        154
      ],
      shield: [
        9,
        160,
        142,
        174
      ]
    },
    y_mesh_source: [
      0,
      4,
      146,
      161,
      165,
      179,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      140,
      154,
      159,
      174,
      176,
      178
    ],
    master: "f",
    mirror: true
  },
  {
    id: "A6",
    name: "\u7834\u519B\u91D1\u730A",
    frame: [
      453,
      922,
      150,
      178
    ],
    well: [
      458,
      928,
      598,
      1060
    ],
    hp: [
      462,
      1062,
      595,
      1075
    ],
    shield: [
      462,
      1081,
      595,
      1095
    ],
    local_rectangles: {
      well: [
        5,
        6,
        145,
        138
      ],
      hp: [
        9,
        140,
        142,
        153
      ],
      shield: [
        9,
        159,
        142,
        173
      ]
    },
    y_mesh_source: [
      0,
      4,
      150,
      165,
      170,
      184,
      190,
      192
    ],
    y_mesh_target: [
      0,
      4,
      139,
      153,
      158,
      173,
      175,
      177
    ],
    master: "g",
    mirror: false
  }
];

// src/vendor/ui/battle-page-layout.ts
var GOLD = "rgb(240, 212, 162)";
var GOLD_STROKE = "rgb(186, 148, 88)";
var TIP_INK = "rgb(224, 190, 118)";
var TIP_STROKE = "rgb(170, 130, 55)";
function xyxy(x0, y0, x1, y1) {
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
function padBox(x0, y0, x1, y1, pad = 8) {
  return xyxy(x0 - pad, y0 - pad, x1 + pad, y1 + pad);
}
function battleTitleText(mode) {
  return mode === "arena" ? "\u8BBA\u5251\u53F0" : "\u8BD5\u5251";
}
var TITLE_TYPE = { size: 64, tracking: -2, baseline: 83, startX: 70, stroke: 1.6, color: GOLD, strokeFill: GOLD_STROKE, cover: padBox(72, 29, 249, 88) };
var ROUND_TYPE = { size: 30, tracking: 0, baseline: 75.5, startX: 539.5, stroke: 1.4, color: GOLD, strokeFill: GOLD_STROKE, cover: padBox(543, 49, 676, 80) };
var TIP_TYPE = { size: 34, tracking: 10, baseline: 1244.5, startX: 190, stroke: 1.6, color: TIP_INK, strokeFill: TIP_STROKE, cover: padBox(191, 1213, 531, 1249, 6) };
var RECORD_TYPE = { size: 22, tracking: 2, baseline: 1239.5, startX: 629, stroke: 1.2, color: TIP_INK, strokeFill: TIP_STROKE, cover: padBox(620, 1214, 686, 1248, 8) };
var SPEED_SLOTS = [
  { id: "1x", box: xyxy(50, 114, 187, 176), center: [118.5, 145], value: 1 },
  { id: "2x", box: xyxy(211, 114, 352, 176), center: [281.5, 145], value: 2 },
  { id: "4x", box: xyxy(372, 114, 511, 176), center: [441.5, 145], value: 4 },
  { id: "skip", box: xyxy(531, 114, 668, 176), center: [599.5, 145], value: "skip" }
];
var FOOTER_SLOTS = [
  { id: "pause", box: xyxy(46, 1124, 186, 1178), center: [116, 1151] },
  { id: "swap", box: xyxy(208, 1124, 349, 1178), center: [278.5, 1151] },
  { id: "tactics", box: xyxy(370, 1124, 509, 1178), center: [439.5, 1151] },
  { id: "leave", box: xyxy(531, 1124, 673, 1178), center: [602, 1151] }
];
var LOG_EXPANDED = {
  dest: { x: 40, y: 754, w: 640, h: 360 },
  titleCenter: [360, 790],
  scrollPaper: xyxy(120, 846, 644, 1098)
};
var RECORD_HIT = padBox(620, 1205, 710, 1260, 0);
var BEAM_HIT = xyxy(0, 1178, 720, 1280);
var CARD_SLOTS = battle_slot_rectangles_default.map((row) => {
  const [x, y, w, h] = row.frame;
  const index = Number(row.id.slice(1)) - 1;
  const side = row.id.startsWith("E") ? "foe" : "ally";
  const toBox = (rect2) => xyxy(rect2[0], rect2[1], rect2[2], rect2[3]);
  return {
    id: row.id,
    side,
    position: side === "foe" ? (index + 3) % 6 : index,
    x,
    y,
    w,
    h,
    center: [x + w / 2, y + h / 2],
    portrait: toBox(row.well),
    hp: toBox(row.hp),
    shield: toBox(row.shield),
    frameSrc: "/art/approved/battle-page-original-r1/slot-alignment-r1/components/" + row.id + "-frame.png",
    interiorsSrc: "/art/approved/battle-page-original-r1/slot-alignment-r1/components/" + row.id + "-empty-interiors.png"
  };
});
var BATTLE_BAR_BODY = {
  hp: { x: 6, y: 1, w: 1113, h: 127, sourceW: 1126, sourceH: 129 },
  shield: { x: 9, y: 0, w: 1144, h: 164, sourceW: 1162, sourceH: 164 }
};

// src/settle-layout.ts
var SETTLE_SLOTS = {
  subtitle: { x: 160, y: 382, w: 400, h: 52 },
  xiweiLabel: { x: 274, y: 540, w: 70, h: 48 },
  xiweiValue: { x: 354, y: 541, w: 180, h: 48 },
  lingshiLabel: { x: 274, y: 643, w: 70, h: 48 },
  lingshiValue: { x: 354, y: 644, w: 180, h: 48 },
  drops: [
    { icon: { x: 136, y: 758, w: 202, h: 148 }, name: { x: 130, y: 918, w: 210, h: 34 }, quality: { x: 146, y: 956, w: 70, h: 28 }, quantity: { x: 224, y: 953, w: 110, h: 34 } },
    { icon: { x: 386, y: 758, w: 202, h: 148 }, name: { x: 380, y: 918, w: 210, h: 34 }, quality: { x: 398, y: 956, w: 70, h: 28 }, quantity: { x: 476, y: 953, w: 110, h: 34 } }
  ],
  confirm: { x: 216, y: 1044, w: 292, h: 90 }
};
function settleCardCopy(reward, drops) {
  var _a5, _b2;
  return {
    xiweiLabel: "\u4FEE\u4E3A",
    xiweiValue: reward ? `+${(_a5 = reward.cultivation) != null ? _a5 : 0}` : "+0",
    lingshiLabel: "\u7075\u77F3",
    lingshiValue: reward ? `+${(_b2 = reward.stones) != null ? _b2 : 0}` : "+0",
    drops: drops.slice(0, 2).map((item) => {
      var _a6, _b3;
      return {
        name: item.name,
        quantity: `\xD7${item.qty}`,
        quality: (_a6 = item.quality) != null ? _a6 : "",
        defId: (_b3 = item.defId) != null ? _b3 : ""
      };
    })
  };
}
function settleCardHasMidExtra(reward, drops) {
  const copy2 = settleCardCopy(reward, drops);
  const texts = [copy2.xiweiLabel, copy2.xiweiValue, copy2.lingshiLabel, copy2.lingshiValue, ...copy2.drops.flatMap((d) => [d.name, d.quantity, d.quality])];
  return texts.some((t) => t.includes("\u7075\u517D\u4E39") || t.includes("\u529F\u6CD5\u6B8B\u5377") || t.includes("\u95EE\u7075\u9999"));
}

// src/audio-credits.ts
var cached = "";
function setAudioCredits(text) {
  cached = text;
}

// src/vfx/vfx-specs.ts
var pack = null;
function setVfxSpecPack(next) {
  pack = next;
  setVfxManifest(next.manifest);
}
function vfxTables() {
  return pack == null ? void 0 : pack.tables;
}

// src/subpack.ts
var EXTRA_PACK = "extra-ui";
var ready = false;
var failed = false;
var message = "";
var pending = null;
var dirty = null;
function isExtraReady() {
  return ready;
}
function needsExtraPack(pageName) {
  return pageName === "beasts" || pageName === "beast" || pageName === "dispatch" || pageName === "master" || pageName === "askling";
}
function ensureExtraPack() {
  if (ready) return Promise.resolve(true);
  if (pending) return pending;
  pending = new Promise((resolve) => {
    const finish = (ok, err) => {
      if (!ok) {
        failed = true;
        message = err || "\u8D44\u6E90\u672A\u80FD\u8F7D\u5165\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002";
        pending = null;
        dirty == null ? void 0 : dirty();
        resolve(false);
        return;
      }
      void loadExtraImages().then(() => {
        registerExtraAudio({
          sfx_askling_incense: "extra-ui/audio/sfx_askling_incense.mp3",
          sfx_reveal_bao: "extra-ui/audio/sfx_reveal_bao.mp3",
          sfx_reveal_ling: "extra-ui/audio/sfx_reveal_ling.mp3",
          sfx_reveal_zhen: "extra-ui/audio/sfx_reveal_zhen.mp3"
        });
        try {
          const hook = globalThis.__qingxiaoReadText;
          if (typeof hook === "function") setAudioCredits(hook("extra-ui/audio-credits.txt"));
        } catch (e2) {
        }
        ready = true;
        failed = false;
        message = "";
        pending = null;
        dirty == null ? void 0 : dirty();
        resolve(true);
      }).catch(() => finish(false, "\u8D44\u6E90\u672A\u80FD\u8F7D\u5165\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002"));
    };
    if (typeof wx === "undefined" || typeof wx.loadSubpackage !== "function") {
      finish(true);
      return;
    }
    wx.loadSubpackage({
      name: EXTRA_PACK,
      success: () => finish(true),
      fail: () => finish(false, "\u8D44\u6E90\u672A\u80FD\u8F7D\u5165\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002")
    });
  });
  return pending;
}

// src/screens/settings.ts
var SHELL = box(50, 72, 620, 1136);
var INPUT = box(210, 302, 220, 51);
var BTN_RENAME = box(452, 302, 140, 52);
var BTN_RESET = box(247, 474, 216, 80);
var MUSIC_ON = box(400, 759, 100, 37);
var MUSIC_OFF = box(506, 759, 100, 37);
var MUSIC_TRACK = box(262, 826, 270, 33);
var SFX_ON = box(400, 891, 100, 37);
var SFX_OFF = box(506, 891, 100, 37);
var SFX_TRACK = box(262, 958, 270, 33);
var BTN_CREDITS = box(148, 1038, 160, 59);
var BTN_CLOSE = box(402, 1038, 160, 59);
var RESET_SHELL = box(50, 331, 620, 618);
var RESET_CANCEL = box(128, 829, 216, 80);
var RESET_OK = box(376, 829, 216, 80);

// src/vendor/logic/text.ts
function rewardText(reward) {
  const parts = [];
  if (reward.stones) parts.push(`\u7075\u77F3 ${reward.stones}`);
  if (reward.cultivation) parts.push(`\u4FEE\u4E3A ${reward.cultivation}`);
  if (reward.scrolls) parts.push(`\u529F\u6CD5\u6B8B\u5377 ${reward.scrolls}`);
  if (reward.pills) parts.push(`\u7075\u517D\u4E39 ${reward.pills}`);
  if (reward.points) parts.push(`\u8BBA\u5251\u79EF\u5206 ${reward.points}`);
  if (reward.incense) parts.push(`\u95EE\u7075\u9999 ${reward.incense} \u70B7`);
  return parts.join(" \xB7 ") || "\u6CA1\u6709\u989D\u5916\u6536\u83B7";
}

// src/screens/duel.ts
function dailyTokenCap() {
  return 10;
}
function duelChallengeError(save2, id, now = Date.now()) {
  if (save2.guideStep !== "done") return "\u8BF7\u5148\u5B8C\u6210\u5F00\u5C40\u5F15\u5BFC";
  const current = refreshDaily(save2, now);
  if (current.tokens <= 0) return "\u4ECA\u65E5\u8BBA\u5251\u4EE4\u5DF2\u7528\u5C3D\uFF0C\u660E\u65E5\u518D\u6765\u3002";
  const problem2 = formationProblem(current, "arena", id);
  if (problem2) return problem2;
  return null;
}
function arenaSettleCopy(win, school, master, reward) {
  return {
    title: win ? "\u8BBA\u5251\u80DC\u5229" : "\u8BBA\u5251\u8D25\u5317",
    subtitle: `${school} \xB7 ${master}`,
    rewardLine: win && reward ? rewardText(reward) : "\u6B64\u6218\u6CA1\u6709\u5956\u8D4F\u3002",
    tokenLine: "\u5DF2\u7528\u53BB\u4E00\u679A\u8BBA\u5251\u4EE4\u3002"
  };
}

// src/screens/battle-panels.ts
function emptyPanelState() {
  return { panel: "none", outId: null, inId: null, draft: {}, draftUid: null };
}
function openSwapPanel(state) {
  state.panel = "sub";
  state.outId = null;
  state.inId = null;
}
function openTacticPanel(state, battle2) {
  var _a5, _b2;
  const ally = battle2.units.filter((unit2) => unit2.side === "ally");
  const draft = {};
  for (const unit2 of ally) {
    draft[unit2.uid] = { priority: [...unit2.priority], strategy: unit2.strategy, sub: unit2.sub };
  }
  state.panel = "tactic";
  state.draft = draft;
  state.draftUid = (_b2 = (_a5 = ally[0]) == null ? void 0 : _a5.uid) != null ? _b2 : null;
}
function tryManualSwap(battle2, outId, inId) {
  if (!outId || !inId) return { next: battle2, ok: false, error: "\u8BF7\u5148\u9009\u62E9\u4E0B\u573A\u4E0E\u4E0A\u573A\u7684\u4EBA" };
  const next = manualSwap(battle2, outId, inId);
  if (next === battle2) return { next: battle2, ok: false, error: "\u8FD9\u6B21\u6362\u4EBA\u6CA1\u6709\u751F\u6548" };
  return { next, ok: true };
}
function tryChangeTactics(battle2, draft) {
  const updates = Object.entries(draft).map(([uid, tactic]) => ({
    uid,
    priority: tactic.priority,
    strategy: tactic.strategy,
    sub: tactic.sub
  }));
  const next = changeTactics(battle2, updates);
  if (next === battle2) return { next: battle2, ok: false, error: "\u6218\u672F\u6CA1\u6709\u53D8\u5316" };
  return { next, ok: true };
}

// src/gear-compare.ts
var COMPARE_SLOTS = {
  headerLeft: { x: 100, y: 327, w: 232, h: 47 },
  headerRight: { x: 386, y: 327, w: 236, h: 47 },
  iconLeft: { x: 132, y: 446, w: 171, h: 228 },
  iconRight: { x: 419, y: 446, w: 170, h: 228 },
  nameLeft: { x: 125, y: 729, w: 182, h: 47 },
  nameRight: { x: 411, y: 729, w: 183, h: 47 },
  statsLeft: { x: 90, y: 800, w: 250, h: 130 },
  statsRight: { x: 380, y: 800, w: 250, h: 130 },
  cancel: { x: 115, y: 996, w: 215, h: 85 },
  replace: { x: 377, y: 996, w: 226, h: 85 }
};
function compareStatLines(item) {
  const lines2 = [];
  if (item.kind === "\u6750\u6599") return [`\u6301\u6709 ${item.qty}`];
  if (item.atk) lines2.push(`\u653B\u51FB+${item.atk}`);
  if (item.hp) lines2.push(`\u6C14\u8840+${item.hp}`);
  if (item.def) lines2.push(`\u9632\u5FA1+${item.def}`);
  if (item.spd) lines2.push(`\u901F\u5EA6+${item.spd}`);
  if (item.crit) lines2.push(`\u4F1A\u5FC3+${item.crit}`);
  if (item.effect) {
    const extra = item.effectValue ? `\uFF08${item.effectValue}${item.effect === "shield" || item.effect === "heal" ? "%" : ""}\uFF09` : "";
    lines2.push(`${FABAO_EFFECT_TEXT[item.effect]}${extra}`);
  }
  lines2.push(`\u5F3A\u5316 ${item.level}/${ENHANCE_MAX}`);
  return lines2;
}

// src/battle-bars.ts
function barFillSource(kind, nativeW, nativeH, ratio) {
  const frac = Math.max(0, Math.min(1, ratio));
  if (frac <= 0 || nativeW <= 0 || nativeH <= 0) return null;
  const body = BATTLE_BAR_BODY[kind];
  const rx = nativeW / body.sourceW;
  const ry = nativeH / body.sourceH;
  const sx = body.x * rx;
  const sy = body.y * ry;
  const fullW = body.w * rx;
  const sh = body.h * ry;
  if (sx >= nativeW || sy >= nativeH || fullW <= 0 || sh <= 0) return null;
  const sw = Math.min(fullW * frac, Math.max(0, nativeW - sx));
  const clippedH = Math.min(sh, Math.max(0, nativeH - sy));
  if (sw <= 0 || clippedH <= 0) return null;
  return { sx, sy, sw, sh: clippedH };
}

// src/vfx/presentation-timing.ts
var ACTION_WINDOW_MS = 2e3;
var ACTION_GAP_MS = 1e3;
var LIANFENG_HIT_MS = [166, 415];
var SWORD_SLASH_FILE_EVENT_OFFSET_MS = 0;
function lianfengSwordStartMs(hitIndex, speed) {
  const anchor = LIANFENG_HIT_MS[hitIndex <= 0 ? 0 : 1];
  return Math.max(0, anchor / speed - SWORD_SLASH_FILE_EVENT_OFFSET_MS);
}
function reachedAt(progress, at) {
  return progress + 1e-12 >= at;
}
function releaseAt(a) {
  var _a5, _b2, _c;
  const batch5 = (_a5 = a.batch5) == null ? void 0 : _a5[0];
  if (batch5) return BATCH5_HIT_TICK[batch5.skillId] / 12;
  const approved = (_b2 = a.approved) == null ? void 0 : _b2[0];
  if (approved) return APPROVED_HIT_MS[approved.skillId] / ACTION_WINDOW_MS;
  if ((_c = a.jinni) == null ? void 0 : _c.length) return 3 / 12;
  if (a.slash.length || a.bite.length || a.support.length) return 2 / 12;
  return 0.35;
}
function stepAt(a, s) {
  var _a5, _b2, _c, _d, _e;
  if ((_a5 = a.approved) == null ? void 0 : _a5.some((e2) => e2.skillId === "ling-active")) {
    const first2 = LIANFENG_HIT_MS[0] / ACTION_WINDOW_MS;
    const second = LIANFENG_HIT_MS[1] / ACTION_WINDOW_MS;
    const groups2 = Math.max(1, ...a.steps.map((x) => x.group));
    return groups2 <= 1 ? first2 : first2 + (second - first2) * (s.group - 1) / (groups2 - 1);
  }
  const dual = (_b2 = a.approved) == null ? void 0 : _b2.find((e2) => e2.skillId === "yan-active" || e2.skillId === "xie-ult" || e2.skillId === "yuan-ult");
  if (dual) {
    const first2 = dual.skillId === "xie-ult" ? 667 / ACTION_WINDOW_MS : 500 / ACTION_WINDOW_MS;
    const second = dual.skillId === "yan-active" ? 1167 / ACTION_WINDOW_MS : 1333 / ACTION_WINDOW_MS;
    const groups2 = Math.max(1, ...a.steps.map((x) => x.group));
    return groups2 <= 1 ? first2 : first2 + (second - first2) * (s.group - 1) / (groups2 - 1);
  }
  if (((_c = a.approved) == null ? void 0 : _c.length) || ((_d = a.batch5) == null ? void 0 : _d.length) || ((_e = a.jinni) == null ? void 0 : _e.length)) return releaseAt(a);
  const groups = Math.max(1, ...a.steps.map((x) => x.group)), first = releaseAt(a);
  return groups <= 1 ? first : first + (0.72 - first) * (s.group - 1) / (groups - 1);
}
var JINNI_ROAR_START_MS = { 1: 182, 2: 15, 4: 0 };
var JINNI_POJUN_START_MS = { 1: 0, 2: 0, 4: 0 };
var POZHAN_START_MS = { 1: 333, 2: 83, 4: 0 };
var QIANLI_START_MS = { 1: 246, 2: 0, 4: 0 };
var SHIELD_HEAL_REUSE_START_MS = { 1: 333, 2: 167, 4: 83 };
var WENJIAN_START_MS = { 1: 0, 2: 0, 4: 0 };
var SHORT_APPLY_START_MS = { 1: 166, 2: 83, 4: 42 };
var ZHENDI_START_MS = { 1: 333, 2: 83, 4: 0 };
var LIESHAN_START_MS = { 1: 356, 2: 22, 4: 0 };
var SUOHOU_START_MS = { 1: 331, 2: 81, 4: 0 };
var WUYINGSHA_START_MS = { 1: 445, 2: 112, 4: 0 };
var MIYAN_START_MS = { 1: 327, 2: 77, 4: 0 };
var ANXIANG_START_MS = { 1: 221, 2: 0, 4: 0 };
var HUIFENGCI_START_MS = { 1: 291, 2: 0, 4: 0 };
var SHUANGCAI_START_MS = { 1: 333, 2: 83, 4: 0 };
var QIANSHUANG_START_MS = { 1: 221, 2: 0, 4: 0 };
var ZHANGUAN_START_MS = { 1: 333, 2: 83, 4: 0 };
var POZHEN_START_MS = { 1: 205, 2: 0, 4: 0 };
var HONGZHUANGLING_START_MS = { 1: 28, 2: 0, 4: 0 };
var GUBEN_START_MS = { 1: 167, 2: 0, 4: 0 };
var YAODUNZHEN_START_MS = { 1: 167, 2: 0, 4: 0 };
var DUTANG_START_MS = { 1: 167, 2: 0, 4: 0 };
var LUOYAN_START_MS = { 1: 167, 2: 0, 4: 0 };
var JUEXI_START_MS = { 1: 0, 2: 0, 4: 0 };
var LIANSHE_HIT1_START_MS = { 1: 300, 2: 50, 4: 0 };
var LIANSHE_HIT2_START_MS = { 1: 967, 2: 383, 4: 92 };
var CHUANYANG_START_MS = { 1: 300, 2: 50, 4: 0 };
var CHUNSHENG_START_MS = { 1: 167, 2: 0, 4: 0 };
var WANMU_START_MS = { 1: 167, 2: 0, 4: 0 };
var HANCHAO_START_MS = { 1: 167, 2: 0, 4: 0 };
var JIAOYIN_START_MS = { 1: 167, 2: 0, 4: 0 };
var FENTIAN_START_MS = { 1: 167, 2: 0, 4: 0 };
var LUANHUO_START_MS = { 1: 167, 2: 0, 4: 0 };
var YANDUN_START_MS = { 1: 167, 2: 0, 4: 0 };
var ZHENYUE_START_MS = { 1: 167, 2: 0, 4: 0 };
var SUOYU_START_MS = { 1: 167, 2: 0, 4: 0 };
var JINYULIEKONG_START_MS = { 1: 163, 2: 0, 4: 0 };
var KAISHANDI_START_MS = { 1: 167, 2: 0, 4: 0 };
var LIEZHENDING_START_MS = { 1: 167, 2: 0, 4: 0 };
var JINDUCI_START_MS = { 1: 167, 2: 0, 4: 0 };
var XIECHAO_HIT1_START_MS = { 1: 467, 2: 133, 4: 0 };
var XIECHAO_HIT2_START_MS = { 1: 1133, 2: 467, 4: 133 };
var CHANZHI_START_MS = { 1: 167, 2: 0, 4: 0 };
var WANTENGQIU_START_MS = { 1: 167, 2: 0, 4: 0 };
var ZONGYUE_START_MS = { 1: 167, 2: 0, 4: 0 };
var CHUANLIN_HIT1_START_MS = { 1: 298, 2: 48, 4: 0 };
var CHUANLIN_HIT2_START_MS = { 1: 1e3, 2: 334, 4: 0 };
var FUMU_START_MS = { 1: 167, 2: 0, 4: 0 };
var GUMUCHENGYUAN_START_MS = { 1: 167, 2: 0, 4: 0 };
var DICHEN_START_MS = { 1: 167, 2: 0, 4: 0 };
var HANTANYONG_START_MS = { 1: 167, 2: 0, 4: 0 };
var FUYUAN_START_MS = { 1: 167, 2: 0, 4: 0 };
var CHAOJIA_START_MS = { 1: 167, 2: 0, 4: 0 };
var NINGSHUANG_START_MS = { 1: 167, 2: 0, 4: 0 };
var BINGPO_START_MS = { 1: 167, 2: 0, 4: 0 };
var FENCHENG_START_MS = { 1: 167, 2: 0, 4: 0 };
var LIEYANSI_START_MS = { 1: 164, 2: 0, 4: 0 };
var TUOHUOCHONG_START_MS = { 1: 167, 2: 0, 4: 0 };
var RONGYANTA_START_MS = { 1: 167, 2: 0, 4: 0 };
var LIAOYU_START_MS = { 1: 167, 2: 0, 4: 0 };
var HUOYU_START_MS = { 1: 167, 2: 0, 4: 0 };
var ZHENMEN_START_MS = { 1: 167, 2: 0, 4: 0 };
var SHIWEI_START_MS = { 1: 167, 2: 0, 4: 0 };
var XIANZHEN_START_MS = { 1: 167, 2: 0, 4: 0 };
var CHENSHA_START_MS = { 1: 167, 2: 0, 4: 0 };
var LIEYUE_START_MS = { 1: 167, 2: 0, 4: 0 };
var DILIE_START_MS = { 1: 167, 2: 0, 4: 0 };
var SHOUMENFEI_START_MS = { 1: 167, 2: 0, 4: 0 };
var KANSHAN_START_MS = { 1: 167, 2: 0, 4: 0 };
function skillSfxStartMs(sfx, speed, skillId) {
  if (sfx === "sfx_jinni_roar") return JINNI_ROAR_START_MS[speed];
  if (sfx === "sfx_jinni_pojun") return JINNI_POJUN_START_MS[speed];
  if (sfx === "sfx_pozhan") return POZHAN_START_MS[speed];
  if (sfx === "sfx_qianli") return QIANLI_START_MS[speed];
  if (sfx === "sfx_wenjian") return WENJIAN_START_MS[speed];
  if (sfx === "sfx_fenghai") return SHORT_APPLY_START_MS[speed];
  if (sfx === "sfx_zhendi") return ZHENDI_START_MS[speed];
  if (sfx === "sfx_lieshan") return LIESHAN_START_MS[speed];
  if (sfx === "sfx_suohou") return SUOHOU_START_MS[speed];
  if (sfx === "sfx_wuyingsha") return WUYINGSHA_START_MS[speed];
  if (sfx === "sfx_miyan") return MIYAN_START_MS[speed];
  if (sfx === "sfx_anxiang") return ANXIANG_START_MS[speed];
  if (sfx === "sfx_huifengci") return HUIFENGCI_START_MS[speed];
  if (sfx === "sfx_shuangcai") return SHUANGCAI_START_MS[speed];
  if (sfx === "sfx_qianshuang") return QIANSHUANG_START_MS[speed];
  if (sfx === "sfx_zhanguan") return ZHANGUAN_START_MS[speed];
  if (sfx === "sfx_pozhen") return POZHEN_START_MS[speed];
  if (sfx === "sfx_hongzhuangling") return HONGZHUANGLING_START_MS[speed];
  if (sfx === "sfx_guben") return GUBEN_START_MS[speed];
  if (sfx === "sfx_yaodunzhen") return YAODUNZHEN_START_MS[speed];
  if (sfx === "sfx_dutang") return DUTANG_START_MS[speed];
  if (sfx === "sfx_luoyan") return LUOYAN_START_MS[speed];
  if (sfx === "sfx_juexi") return JUEXI_START_MS[speed];
  if (sfx === "sfx_lianshe_hit1") return LIANSHE_HIT1_START_MS[speed];
  if (sfx === "sfx_lianshe_hit2") return LIANSHE_HIT2_START_MS[speed];
  if (sfx === "sfx_chuanyang") return CHUANYANG_START_MS[speed];
  if (sfx === "sfx_chunsheng") return CHUNSHENG_START_MS[speed];
  if (sfx === "sfx_wanmu") return WANMU_START_MS[speed];
  if (sfx === "sfx_hanchao") return HANCHAO_START_MS[speed];
  if (sfx === "sfx_jiaoyin") return JIAOYIN_START_MS[speed];
  if (sfx === "sfx_fentian") return FENTIAN_START_MS[speed];
  if (sfx === "sfx_luanhuo") return LUANHUO_START_MS[speed];
  if (sfx === "sfx_yandun") return YANDUN_START_MS[speed];
  if (sfx === "sfx_zhenyue") return ZHENYUE_START_MS[speed];
  if (sfx === "sfx_suoyu") return SUOYU_START_MS[speed];
  if (sfx === "sfx_jinyuliekong") return JINYULIEKONG_START_MS[speed];
  if (sfx === "sfx_kaishandi") return KAISHANDI_START_MS[speed];
  if (sfx === "sfx_liezhending") return LIEZHENDING_START_MS[speed];
  if (sfx === "sfx_jinduci") return JINDUCI_START_MS[speed];
  if (sfx === "sfx_xiechao_hit1") return XIECHAO_HIT1_START_MS[speed];
  if (sfx === "sfx_xiechao_hit2") return XIECHAO_HIT2_START_MS[speed];
  if (sfx === "sfx_chanzhi") return CHANZHI_START_MS[speed];
  if (sfx === "sfx_wantengqiu") return WANTENGQIU_START_MS[speed];
  if (sfx === "sfx_zongyue") return ZONGYUE_START_MS[speed];
  if (sfx === "sfx_chuanlin_hit1") return CHUANLIN_HIT1_START_MS[speed];
  if (sfx === "sfx_chuanlin_hit2") return CHUANLIN_HIT2_START_MS[speed];
  if (sfx === "sfx_fumu") return FUMU_START_MS[speed];
  if (sfx === "sfx_gumuchengyuan") return GUMUCHENGYUAN_START_MS[speed];
  if (sfx === "sfx_dichen") return DICHEN_START_MS[speed];
  if (sfx === "sfx_hantanyong") return HANTANYONG_START_MS[speed];
  if (sfx === "sfx_fuyuan") return FUYUAN_START_MS[speed];
  if (sfx === "sfx_chaojia") return CHAOJIA_START_MS[speed];
  if (sfx === "sfx_ningshuang") return NINGSHUANG_START_MS[speed];
  if (sfx === "sfx_bingpo") return BINGPO_START_MS[speed];
  if (sfx === "sfx_fencheng") return FENCHENG_START_MS[speed];
  if (sfx === "sfx_lieyansi") return LIEYANSI_START_MS[speed];
  if (sfx === "sfx_tuohuochong") return TUOHUOCHONG_START_MS[speed];
  if (sfx === "sfx_rongyanta") return RONGYANTA_START_MS[speed];
  if (sfx === "sfx_liaoyu") return LIAOYU_START_MS[speed];
  if (sfx === "sfx_huoyu") return HUOYU_START_MS[speed];
  if (sfx === "sfx_zhenmen") return ZHENMEN_START_MS[speed];
  if (sfx === "sfx_shiwei") return SHIWEI_START_MS[speed];
  if (sfx === "sfx_xianzhen") return XIANZHEN_START_MS[speed];
  if (sfx === "sfx_chensha") return CHENSHA_START_MS[speed];
  if (sfx === "sfx_lieyue") return LIEYUE_START_MS[speed];
  if (sfx === "sfx_dilie") return DILIE_START_MS[speed];
  if (sfx === "sfx_shoumenfei") return SHOUMENFEI_START_MS[speed];
  if (sfx === "sfx_kanshan") return KANSHAN_START_MS[speed];
  if (skillId === "tie-ult" && sfx === "sfx_shield" || skillId === "su-ult" && sfx === "sfx_heal") return SHIELD_HEAL_REUSE_START_MS[speed];
  if ((skillId === "bai-active" || skillId === "bai-ult" || skillId === "wei-active") && sfx === "sfx_heal") {
    return skillId === "wei-active" ? SHORT_APPLY_START_MS[speed] : SHIELD_HEAL_REUSE_START_MS[speed];
  }
  if (skillId === "gu-active" && sfx === "sfx_shield") return SHIELD_HEAL_REUSE_START_MS[speed];
  return null;
}
function cueAt(a, cue, speed = 1) {
  if (cue.skillId === "ling-active" && cue.sfx === "sfx_sword_slash") {
    const hits = a.sfx.filter((c) => c.skillId === "ling-active" && c.sfx === "sfx_sword_slash");
    const index = Math.max(0, hits.findIndex((c) => c.id === cue.id));
    const startMs2 = lianfengSwordStartMs(index, speed);
    return startMs2 * speed / ACTION_WINDOW_MS;
  }
  const startMs = skillSfxStartMs(cue.sfx, speed, cue.skillId);
  if (startMs != null) return startMs * speed / ACTION_WINDOW_MS;
  const kind = cue.sfx === "sfx_heal" ? "heal" : cue.sfx === "sfx_shield" ? "shield" : "damage";
  const s = a.steps.find((x) => x.kind === kind);
  return s ? stepAt(a, s) : releaseAt(a);
}

// src/vfx/vfx-four-2s.ts
var VFX_FOUR_BASE = "/art/approved/battle-vfx/four-normalized-2s-r1/";
var VFX_FOUR_TICKS = 12;
var VFX_FOUR_HIT = 2 / VFX_FOUR_TICKS;
var VFX_FOUR_CLEAR = 11 / VFX_FOUR_TICKS;
function swordQiParts(tick) {
  const tables = vfxTables();
  if (!tables) return [];
  const t = tables.sword_qi_r1c[tick];
  if (!t) return [];
  const parts = [];
  if (t.sw_d && t.sw_a) parts.push({ role: "swing", asset: "qi-body-512.png", size: t.sw_d, opacity: t.sw_a / 255 });
  if (t.ht_d && t.ht_a) parts.push({ role: "hit", asset: "qi-body-512.png", size: t.ht_d, opacity: t.ht_a / 255 });
  if (t.cin && t.cin_d && t.cin_a) parts.push({ role: "cinnabar", asset: `cinnabar-${t.cin}-512.png`, size: t.cin_d, opacity: t.cin_a / 255 });
  return parts;
}
var SWORD_QI_FRAME_URLS = ["qi-body", "cinnabar-contact", "cinnabar-peak", "cinnabar-scatter"].map((n) => VFX_FOUR_BASE + "sword-qi/" + n + "-512.png");
function petBiteTimeline() {
  const tables = vfxTables();
  if (!tables) return [];
  return tables.pet_bite.map((t, tick) => ({
    tick,
    swing: t.swing ? `${VFX_FOUR_BASE}pet-bite/swing/frames/${t.swing}.png` : null,
    hit: t.hit ? `${VFX_FOUR_BASE}pet-bite/hit/frames/${t.hit}.png` : null
  }));
}

// src/vfx/vfx-href.ts
var PREFIX = "/art/approved/battle-vfx/";
function vfxKey(href) {
  if (!href) return null;
  const path = href.startsWith(PREFIX) ? href.slice(PREFIX.length) : href.replace(/^\//, "");
  if (!path) return null;
  return `vfx:${path}`;
}

// src/vfx/presentation-player.ts
function cuePayloadKey(state) {
  const events = state.sfxEvents.map((cue) => `${cue.id}:${cue.sfx}:${cue.skillId}:${cue.source}`).join(",");
  return `${state.seed}|${state.beat}|${state.sfxSeq}|${events}`;
}
var PresentationPlayer = class {
  constructor(state) {
    __publicField(this, "epoch", 0);
    __publicField(this, "phase", "idle");
    __publicField(this, "authority");
    __publicField(this, "trace");
    __publicField(this, "index", 0);
    __publicField(this, "gapElapsed", 0);
    __publicField(this, "elapsed", 0);
    __publicField(this, "lastTime", 0);
    __publicField(this, "speed", 1);
    __publicField(this, "seenCues", /* @__PURE__ */ new Set());
    // Cue ids are allocated from BattleState.sfxSeq, which restarts on a new battle.
    // Dedup is namespaced: monotonic continuation and same-payload reloads keep seen ids;
    // a restarted sequence (new battle / reset-to-before) opens a new namespace.
    // Never clear on every load — that would replay the same fight's cues.
    __publicField(this, "allocatedSeq", 0);
    __publicField(this, "boundPayload", null);
    __publicField(this, "pendingCues", []);
    __publicField(this, "unitOverrides", /* @__PURE__ */ new Map());
    __publicField(this, "externalLogs", []);
    __publicField(this, "externalFloats", null);
    this.authority = state;
  }
  get busy() {
    return this.phase !== "idle";
  }
  get currentAction() {
    var _a5;
    return (_a5 = this.trace) == null ? void 0 : _a5.actions[this.index];
  }
  load(state, now, speed) {
    const trace = presentationTraceFor(state);
    if (!trace) {
      this.observeExternal(state);
      return;
    }
    this.bindCueNamespace(state, false);
    this.epoch++;
    this.authority = state;
    this.trace = trace;
    this.index = 0;
    this.gapElapsed = 0;
    this.elapsed = 0;
    this.lastTime = now;
    this.speed = speed;
    this.phase = trace.actions.length ? "playing" : "idle";
    this.unitOverrides.clear();
    this.externalLogs = [];
    this.externalFloats = null;
    this.pendingCues = [];
    this.collectDueCues();
  }
  // Mid-action control commands still commit immediately to original authority. Only the
  // fields actually changed by that command override queued snapshots (never final HP wholesale).
  observeExternal(state) {
    var _a5;
    const old = this.authority;
    for (const unit2 of state.units) {
      const prev = old.units.find((u) => u.uid === unit2.uid);
      if (!prev) continue;
      const patch = (_a5 = this.unitOverrides.get(unit2.uid)) != null ? _a5 : {};
      for (const key of Object.keys(unit2)) {
        if (JSON.stringify(prev[key]) !== JSON.stringify(unit2[key])) Object.assign(patch, { [key]: unit2[key] });
      }
      this.unitOverrides.set(unit2.uid, patch);
    }
    this.externalLogs.push(...state.log.filter((l) => !old.log.some((x) => x.id === l.id)));
    if (JSON.stringify(state.floats) !== JSON.stringify(old.floats)) this.externalFloats = state.floats;
    this.authority = state;
  }
  tick(now, epoch = this.epoch) {
    if (epoch !== this.epoch) return;
    if (this.phase === "gap") {
      this.gapElapsed = Math.min(ACTION_GAP_MS, this.gapElapsed + Math.max(0, now - this.lastTime) * this.speed);
      this.lastTime = now;
      if (reachedAt(this.gapElapsed / ACTION_GAP_MS, 1)) this.nextAction(now);
      return;
    }
    if (this.phase !== "playing") return;
    this.elapsed = Math.min(ACTION_WINDOW_MS, this.elapsed + Math.max(0, now - this.lastTime) * this.speed);
    this.lastTime = now;
    if (reachedAt(this.elapsed / ACTION_WINDOW_MS, 1)) this.elapsed = ACTION_WINDOW_MS;
    this.collectDueCues();
    if (this.elapsed >= ACTION_WINDOW_MS) this.phase = "clearing";
  }
  collectDueCues() {
    const a = this.currentAction;
    if (!a) return;
    for (const cue of a.sfx) {
      if (reachedAt(this.elapsed / ACTION_WINDOW_MS, cueAt(a, cue, this.speed)) && !this.seenCues.has(cue.id)) {
        this.seenCues.add(cue.id);
        this.pendingCues.push(cue);
      }
    }
  }
  setSpeed(speed, now) {
    this.tick(now);
    this.speed = speed;
    this.lastTime = now;
  }
  // Keep elapsed frozen across a pause; do not count paused time as playback.
  hold(now) {
    this.lastTime = now;
  }
  // Begin the empty interval ONLY after the host's committed-clear paint barrier.
  // Keep the previous snapshot/index throughout the gap; never pre-light the next caster.
  acknowledgeClear(now, epoch = this.epoch) {
    var _a5;
    if (epoch !== this.epoch || this.phase !== "clearing") return;
    this.externalFloats = null;
    if (((_a5 = this.trace) == null ? void 0 : _a5.actions[this.index + 1]) || this.authority.phase !== "ended") {
      this.phase = "gap";
      this.gapElapsed = 0;
      this.lastTime = now;
    } else this.nextAction(now);
  }
  nextAction(now) {
    this.index++;
    this.elapsed = 0;
    this.lastTime = now;
    if (this.currentAction) {
      this.phase = "playing";
      this.collectDueCues();
    } else {
      this.phase = "idle";
      this.trace = void 0;
      this.epoch++;
    }
  }
  cancelTo(state) {
    this.bindCueNamespace(state, true);
    this.epoch++;
    this.authority = state;
    this.trace = void 0;
    this.phase = "idle";
    this.pendingCues = [];
    this.unitOverrides.clear();
    this.externalLogs = [];
    this.externalFloats = null;
  }
  bindCueNamespace(state, markAllSeen) {
    const payload = cuePayloadKey(state);
    const ids = state.sfxEvents.map((cue) => cue.id);
    const isRepeat = this.boundPayload !== null && payload === this.boundPayload;
    const isContinuation = ids.every((id) => id > this.allocatedSeq) && state.sfxSeq >= this.allocatedSeq;
    if (!isRepeat && !isContinuation) {
      this.seenCues.clear();
      this.allocatedSeq = 0;
    }
    if (markAllSeen) {
      for (const cue of state.sfxEvents) this.seenCues.add(cue.id);
    }
    this.allocatedSeq = Math.max(this.allocatedSeq, state.sfxSeq);
    this.boundPayload = payload;
  }
  takeCues() {
    const cues = this.pendingCues;
    this.pendingCues = [];
    return cues;
  }
  frame() {
    var _a5, _b2, _c, _d, _e, _f, _g, _h, _i, _j;
    const a = this.currentAction, progress = this.elapsed / ACTION_WINDOW_MS;
    let snap = this.authority;
    if (a) {
      snap = a.before;
      for (const step of a.steps) if (reachedAt(progress, stepAt(a, step))) snap = step.after;
      if (!a.steps.length || reachedAt(progress, Math.max(...a.steps.map((s) => stepAt(a, s))))) {
        if (reachedAt(progress, a.steps.length ? Math.max(...a.steps.map((s) => stepAt(a, s))) : 0.35)) snap = a.after;
      }
    }
    const active2 = this.phase === "playing" && progress < 1;
    const clearAt = a && (a.slash.length || a.bite.length || a.support.length || ((_a5 = a.jinni) == null ? void 0 : _a5.length) || ((_b2 = a.batch5) == null ? void 0 : _b2.length) || ((_c = a.approved) == null ? void 0 : _c.length)) ? 11 / 12 : 0.94;
    const floats = active2 && !reachedAt(progress, clearAt) ? (_d = this.externalFloats) != null ? _d : snap.floats : [];
    const log = [...new Map([...snap.log, ...this.externalLogs].map((l) => [l.id, l])).values()].sort((x, y) => x.id - y.id);
    const battle2 = {
      ...this.authority,
      ...snap,
      log,
      floats,
      actorUid: active2 ? (_e = a == null ? void 0 : a.casterUid) != null ? _e : snap.actorUid : null,
      units: snap.units.map((u) => ({ ...u, ...this.unitOverrides.get(u.uid) })),
      basicSlashEvents: active2 ? (_f = a == null ? void 0 : a.slash) != null ? _f : [] : [],
      petBiteEvents: active2 ? (_g = a == null ? void 0 : a.bite) != null ? _g : [] : [],
      sfxEvents: []
    };
    return {
      battle: battle2,
      clock: { key: `${this.epoch}:${(_h = a == null ? void 0 : a.id) != null ? _h : "idle"}`, progress: active2 ? progress : 1, support: active2 ? (_i = a == null ? void 0 : a.support) != null ? _i : [] : [], action: active2 ? a : void 0 },
      epoch: this.epoch,
      phase: this.phase,
      busy: this.busy,
      actionId: (_j = a == null ? void 0 : a.id) != null ? _j : null
    };
  }
};

// src/vfx/battle-action-cue.ts
var CUE_STYLE = { start: 190, right: 620, baseline: 1244.5, fill: "#e0be76", strokeFill: "#aa8237", activeSize: 34, activeTracking: 10, ultimateSize: 42, ultimateTracking: 6, stroke: 1.6, ultimateStroke: 1.8 };
var WORDS = { critical: "\u4F1A\u5FC3", combo: "\u8FDE\u51FB", shatter: "\u7834\u76FE", armorBreak: "\u7834\u7532", burn: "\u707C\u70E7", stun: "\u5B9A\u8EAB", silence: "\u5C01\u7EDD", slow: "\u8FDF\u6EDE", cleanse: "\u51C0\u5316", taunt: "\u5632\u8BBD", attackUp: "\u9F13\u821E", heal: "\u6CBB\u7597", shield: "\u62A4\u76FE" };
var PRIORITY = ["silence", "cleanse", "stun", "heal", "shield", "shatter", "critical", "combo", "armorBreak", "burn", "slow", "taunt", "attackUp"];
function traceCueAt(action, group) {
  var _a5;
  const step = (_a5 = action.steps.find((s) => s.group === group && s.kind !== "feedback")) != null ? _a5 : action.steps.find((s) => s.group === group);
  return step ? stepAt(action, step) : releaseAt(action);
}
function actionCue(clock) {
  var _a5, _b2, _c, _d, _e;
  const a = clock == null ? void 0 : clock.action;
  if (!clock || !a || reachedAt(clock.progress, VFX_FOUR_CLEAR) || !a.casterUid) return null;
  const actor = (_a5 = a.before.units.find((u) => u.uid === a.casterUid)) != null ? _a5 : a.after.units.find((u) => u.uid === a.casterUid);
  const skill2 = actor == null ? void 0 : actor.skills.find((s) => s.id === a.skillId);
  if (a.kind === "counter" || a.kind === "followup") return { text: a.kind === "counter" ? "\u53CD\u51FB" : "\u8FFD\u51FB", ultimate: false, source: a.kind, simultaneous: [] };
  const hitAt = ((_b2 = a.approved) == null ? void 0 : _b2.length) || ((_c = a.batch5) == null ? void 0 : _c.length) || ((_d = a.jinni) == null ? void 0 : _d.length) ? releaseAt(a) : VFX_FOUR_HIT;
  if (!reachedAt(clock.progress, hitAt)) {
    return actor && skill2 && (skill2.slot === "active" || skill2.slot === "ultimate") ? { text: `${actor.name}\xB7${skill2.name}`, ultimate: skill2.slot === "ultimate", source: "cast", simultaneous: [] } : null;
  }
  const eligible = ((_e = a.cues) != null ? _e : []).filter((c) => reachedAt(clock.progress, traceCueAt(a, c.group)));
  if (!eligible.length) {
    return actor && skill2 && skill2.id === "shen-ult" ? { text: `${actor.name}\xB7${skill2.name}`, ultimate: true, source: "cast", simultaneous: [] } : null;
  }
  const latest = Math.max(...eligible.map((c) => traceCueAt(a, c.group)));
  const current = eligible.filter((c) => Math.abs(traceCueAt(a, c.group) - latest) < 1e-10);
  const kind = PRIORITY.find((k) => current.some((c) => c.kind === k));
  return { text: WORDS[kind], ultimate: false, source: kind, simultaneous: [...new Set(current.map((c) => c.kind))] };
}
var metrics = null;
function setCueMetrics(next) {
  metrics = next;
}
function cueBounds(text, size, tracking, stroke) {
  const table = metrics;
  if (!table) return { left: 0, right: 0, top: 0, bottom: 0, glyphs: [], missing: Array.from(text) };
  let x = 0, left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  const glyphs = [], missing = [];
  for (const ch of text) {
    const found = table.glyphs[String(ch.codePointAt(0))], m = found != null ? found : table.missing, s = size / table.unitsPerEm;
    if (!found) missing.push(ch);
    glyphs.push({ ch, x });
    left = Math.min(left, x + m[1] * s);
    right = Math.max(right, x + m[3] * s);
    top = Math.min(top, -m[4] * s);
    bottom = Math.max(bottom, -m[2] * s);
    x += m[0] * s + tracking;
  }
  return { left: (Number.isFinite(left) ? left : 0) - stroke / 2, right: (Number.isFinite(right) ? right : 0) + stroke / 2, top: (Number.isFinite(top) ? top : 0) - stroke / 2, bottom: (Number.isFinite(bottom) ? bottom : 0) + stroke / 2, glyphs, missing };
}
function layoutActionCue(text, ultimate = false) {
  if (!metrics) return null;
  let size = ultimate ? CUE_STYLE.ultimateSize : CUE_STYLE.activeSize;
  let tracking = ultimate ? CUE_STYLE.ultimateTracking : CUE_STYLE.activeTracking;
  const stroke = ultimate ? CUE_STYLE.ultimateStroke : CUE_STYLE.stroke;
  const limit = CUE_STYLE.right - CUE_STYLE.start;
  const fits = (t) => cueBounds(t, size, tracking, stroke).right <= limit;
  while (tracking > 0 && !fits(text)) tracking--;
  while (size > 28 && !fits(text)) size--;
  let shown = text;
  if (!fits(shown)) {
    const chars = Array.from(text);
    while (chars.length && !fits(chars.join("") + "\u2026")) chars.pop();
    shown = chars.length ? chars.join("") + "\u2026" : "";
  }
  const bounds = cueBounds(shown, size, tracking, stroke);
  return { requested: text, shown, size, tracking, stroke, ...bounds, truncated: shown !== text };
}

// scripts/smoke.ts
var fs = __toESM(require("fs"));

// src/tagged-floats.ts
var TAGGED_FLOAT = {
  fontSize: 22,
  inkGapPx: 10,
  lineStepPx: 32,
  kinds: {
    damage: { label: "\u4F24\u5BB3", sign: "-", color: "rgb(255, 176, 164)" },
    heal: { label: "\u6CBB\u7597", sign: "+", color: "rgb(183, 240, 200)" },
    shield_gain: { label: "\u62A4\u76FE", sign: "+", color: "rgb(232, 200, 118)" },
    shield_loss: { label: "\u62A4\u76FE", sign: "-", color: "rgb(158, 196, 230)" },
    hp_loss: { label: "\u6C14\u8840", sign: "-", color: "rgb(255, 176, 164)" }
  }
};
function taggedFloat(item) {
  if (item.tone === "damage") {
    const n = /^-(\d+)$/.exec(item.text);
    if (n) return { text: `\u4F24\u5BB3 -${n[1]}`, kind: "damage", color: TAGGED_FLOAT.kinds.damage.color };
  }
  if (item.tone === "heal") {
    const n = /^\+(\d+)$/.exec(item.text);
    if (n) return { text: `\u6CBB\u7597 +${n[1]}`, kind: "heal", color: TAGGED_FLOAT.kinds.heal.color };
  }
  if (item.tone === "shield") {
    const n = /^盾(\d+)$/.exec(item.text);
    if (n) return { text: `\u62A4\u76FE +${n[1]}`, kind: "shield_gain", color: TAGGED_FLOAT.kinds.shield_gain.color };
    const lost = /^-(\d+)$/.exec(item.text);
    if (lost) return { text: `\u62A4\u76FE -${lost[1]}`, kind: "shield_loss", color: TAGGED_FLOAT.kinds.shield_loss.color };
  }
  return { text: item.text, kind: "text" };
}

// src/trial05-r2.ts
var SCALE = 720 / 430;
function from430(x0, y0, x1, y1) {
  return { x: x0 * SCALE, y: y0 * SCALE, w: (x1 - x0) * SCALE, h: (y1 - y0) * SCALE };
}
var TRIAL05_R2_TOP = { x: 0, y: 0, w: 720, h: 303 * SCALE };
var TRIAL05_R2_SCROLL = from430(0, 303, 430, 607);
var TRIAL05_R2_BATTLE = from430(90, 607, 341, 686);
var TRIAL05_R2_FOOTER_WOOD = { x: 0, y: 1016, w: 720, h: 1165 - 1016 };
var TRIAL05_R2_WINDOW = { x: 88, y: 252, w: 544, h: 216 };
var TRIAL05_R2_TAB_TOP = 1165;
var TRIAL05_R2_ROW = {
  x: 24,
  w: 672,
  selectedH: 132,
  idleH: 112,
  gap: 8
};
function trial05RowHeight(selected) {
  return selected ? TRIAL05_R2_ROW.selectedH : TRIAL05_R2_ROW.idleH;
}
function trial05RowPack(count, selectedIndex) {
  const rows = [];
  let y = 0;
  for (let i = 0; i < count; i++) {
    const h = trial05RowHeight(i === selectedIndex);
    rows.push({ y, h });
    y += h + (i === count - 1 ? 0 : TRIAL05_R2_ROW.gap);
  }
  return { rows, contentH: Math.max(y + 24, TRIAL05_R2_SCROLL.h) };
}

// scripts/smoke.ts
globalThis.__qingxiaoReadText = (rel) => fs.readFileSync(rel, "utf8");
assert(needsExtraPack("beasts") && needsExtraPack("dispatch") && needsExtraPack("master") && needsExtraPack("askling"), "\u65B0\u8FC1\u9875\u9762\u5E94\u8D70\u5206\u5305");
assert(!needsExtraPack("home") && !needsExtraPack("formation") && !needsExtraPack("arena") && !needsExtraPack("warehouse") && !needsExtraPack("disciple"), "\u5F00\u573A\u4E0E\u4ED3\u5E93\u4E0D\u4F9D\u8D56\u5206\u5305");
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
var ling2 = templateOf("ling-qingqiu");
assert(ling2.name === "\u51CC\u6E05\u79CB", "\u51CC\u6E05\u79CB\u540D");
var skillNames = ling2.skills.map((s) => s.name);
assert(skillNames.includes("\u9752\u950B\u65A9") && skillNames.includes("\u8FDE\u950B") && skillNames.includes("\u95EE\u5251\u5F0F"), "\u51CC\u6E05\u79CB\u6280\u80FD " + skillNames.join(","));
var activeSkills = ling2.skills.filter((s) => s.slot !== "passive").slice(0, 3).map((s) => s.name);
assert(activeSkills[0] === "\u9752\u950B\u65A9" && activeSkills[1] === "\u8FDE\u950B" && activeSkills[2] === "\u95EE\u5251\u5F0F", "\u8BE6\u60C5\u4E09\u6280\u80FD\u987A\u5E8F " + activeSkills.join(","));
assert(SLOT_KIND.weapon === "\u5175\u5668" && SLOT_KIND.armor === "\u7532\u80C4" && SLOT_KIND.charm === "\u7075\u4F69" && SLOT_KIND.fabao === "\u6CD5\u5B9D", "\u88C5\u5907\u680F\u7528\u8BCD");
assert(SLOT_KIND.armor.includes("\u80C4"), "\u80C4\u5B57");
assert(WAREHOUSE_TABS.includes("\u7532\u80C4") && WAREHOUSE_TABS.includes("\u5175\u5668") && WAREHOUSE_TABS.includes("\u7075\u4F69"), "\u4ED3\u5E93\u5206\u7C7B");
assert(DETAIL_SLOTS.join(",") === "weapon,armor,charm,fabao", "\u8BE6\u60C5\u56DB\u69FD");
var sampleItem = {
  ...itemDefOf("sword-fan"),
  id: "it-1",
  defId: "sword-fan",
  qty: 1,
  level: 0
};
var sampleMat = {
  ...itemDefOf("mat-fan"),
  id: "it-2",
  defId: "mat-fan",
  qty: 3,
  level: 0
};
assert(filterWarehouse([sampleItem, sampleMat], "\u5168\u90E8").length === 2, "\u4ED3\u5E93\u5168\u90E8");
assert(filterWarehouse([sampleItem, sampleMat], "\u5175\u5668").every((i) => i.kind === "\u5175\u5668"), "\u4ED3\u5E93\u5175\u5668\u7B5B\u9009");
assert(filterWarehouse([sampleItem, sampleMat], "\u6750\u6599").every((i) => i.kind === "\u6750\u6599"), "\u4ED3\u5E93\u6750\u6599\u7B5B\u9009");
assert(itemStatLines(sampleItem).some((line) => line.includes("\u653B\u51FB") || line.includes("\u6C14\u8840") || line.includes("\u5F3A\u5316")), "\u88C5\u5907\u5C5E\u6027\u884C");
assert(enhanceCost(sampleItem) && enhanceCost(sampleItem).stones > 0, "\u5F3A\u5316\u6D88\u8017");
assert(templateOf("pojun-jinni").name === "\u7834\u519B\u91D1\u730A", "\u7834\u519B\u91D1\u730A");
assert(templateOf("chiyan-luan").name === "\u8D64\u7130\u9E3E", "\u8D64\u7130\u9E3E");
assert(templateOf("qingwu-linglu").name === "\u9752\u68A7\u7075\u9E7F", "\u9752\u68A7\u7075\u9E7F");
assert(templateOf("xuan-shui-jiao").name === "\u7384\u6C34\u86DF", "\u7384\u6C34\u86DF");
assert(templateOf("zhenyue-xuangui").name === "\u9547\u5CB3\u7384\u9F9F", "\u9547\u5CB3\u7384\u9F9F");
assert(templateOf("pojun-jinni").name.includes("\u730A"), "\u730A\u5B57");
assert(templateOf("chiyan-luan").name.includes("\u9E3E"), "\u9E3E\u5B57");
var save = freshSave(17e11);
assert(save.guideStep === "welcome", "\u521D\u59CB\u5F15\u5BFC");
save = beginGuide(save);
save = claimGift(save);
save = collectIdle(save, 17e11).save;
save = syncGuide(save, 17e11);
assert(save.guideStep === "disciple", "\u9886\u53D6\u540E\u5E94\u53BB\u770B\u5F1F\u5B50 " + save.guideStep);
save = noteDiscipleOpened(save, "ling-qingqiu");
assert(save.guideStep === "formation", "\u5E94\u8FDB\u5165\u5E03\u9635\u5F15\u5BFC " + save.guideStep);
save = confirmFormation(save);
assert(save.guideStep === "trial", "\u5E94\u8FDB\u5165\u8BD5\u5251\u5F15\u5BFC");
assert(typeof globalThis.structuredClone !== "function", "\u672C\u6D4B\u5E94\u5728\u6CA1\u6709 structuredClone \u7684\u73AF\u5883\u4E0B\u8DD1");
var sample = { a: 1, b: [2, { c: "\u9752\u9704" }] };
var cloned = deepClone(sample);
assert(cloned.a === 1 && cloned.b[1].c === "\u9752\u9704", "deepClone \u5E94\u590D\u5236\u666E\u901A\u5BF9\u8C61");
assert(cloned !== sample && cloned.b !== sample.b && cloned.b[1] !== sample.b[1], "deepClone \u5E94\u662F\u6DF1\u62F7\u8D1D");
var bodies = formationBodies(save);
var lines = formationBondLines(save);
var active = activeBondLines(bodies);
assert(Array.isArray(lines), "formationBondLines \u5E94\u8FD4\u56DE\u6570\u7EC4");
assert(JSON.stringify(lines) === JSON.stringify(active), "formationBondLines \u4E0E activeBondLines \u5E94\u4E00\u81F4");
assert(Array.isArray(bodies) && bodies.length > 0, "\u5F00\u573A\u9635\u5BB9\u5E94\u6709\u4EBA\u5728\u573A");
function mid(r) {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
function assertClick(plan, x, y, allowed, msg) {
  const got = coachAllowsClick(plan, x, y);
  assert(got === allowed, `${msg}\uFF1A\u671F\u671B${allowed ? "\u53EF\u70B9" : "\u62E6\u4F4F"}\uFF0C\u5B9E\u9645${got ? "\u53EF\u70B9" : "\u62E6\u4F4F"} (${x.toFixed(1)},${y.toFixed(1)})`);
}
var claimSave = freshSave(17e11);
claimSave = beginGuide(claimSave);
assert(claimSave.guideStep === "claim", "\u5F00\u59CB\u540E\u8FDB\u5165\u9886\u53D6");
assert(formationLock(claimSave) === "\u8BF7\u5148\u770B\u8FC7\u5F1F\u5B50", "\u9886\u53D6\u9636\u6BB5\u5E03\u9635\u5E94\u4E0A\u9501");
assert(arenaLock(claimSave) === "\u8BF7\u5148\u786E\u8BA4\u5E03\u9635", "\u9886\u53D6\u9636\u6BB5\u8BD5\u5251\u5E94\u4E0A\u9501");
assert(lateLock(claimSave) === "\u901A\u8FC7\u7B2C\u4E00\u573A\u8BD5\u5251\u540E\u5F00\u653E", "\u9886\u53D6\u9636\u6BB5\u4ED3\u5E93\u6D3E\u9063\u638C\u95E8\u6BBF\u5E94\u4E0A\u9501");
var giftTarget = coachTarget(claimSave, { name: "home" }, false);
assert((giftTarget == null ? void 0 : giftTarget.key) === "gift-claim", "\u9886\u53D6\u8584\u793C\u76EE\u6807");
assert(giftTarget && !giftTarget.tab, "\u8584\u793C\u76EE\u6807\u4E0D\u662F\u5E95\u680F\u9875\u7B7E");
var giftPlan = planCoach(GIFT_PANEL, giftTarget, true);
assert(contains(giftPlan.hole, mid(GIFT_PANEL).x, mid(GIFT_PANEL).y), "\u6316\u6D1E\u5E94\u5305\u4F4F\u8584\u793C\u9762\u677F");
assert(contains(giftPlan.hole, mid(GIFT_BUTTON).x, mid(GIFT_BUTTON).y), "\u6316\u6D1E\u5E94\u5305\u4F4F\u6536\u5165\u5E93\u623F\u6309\u94AE");
assertClick(giftPlan, mid(GIFT_BUTTON).x, mid(GIFT_BUTTON).y, true, "\u6536\u5165\u5E93\u623F");
assertClick(giftPlan, mid(GIFT_PANEL).x, mid(GIFT_PANEL).y, true, "\u8584\u793C\u9762\u677F\u6316\u6D1E");
assertClick(giftPlan, 66, 110, false, "\u4ED3\u5E93\u5165\u53E3");
assertClick(giftPlan, 654, 110, false, "\u8BBE\u7F6E\u5165\u53E3");
assertClick(giftPlan, 154, 1095, false, "\u6D3E\u9063\u5165\u53E3");
assertClick(giftPlan, 612, 1096, false, "\u638C\u95E8\u6BBF\u5165\u53E3");
assertClick(giftPlan, 248, 1223, true, "\u5E95\u680F\u5F1F\u5B50\uFF08\u76EE\u6807\u4E0D\u662F\u9875\u7B7E\u65F6\u4ECD\u53EF\u70B9\uFF09");
assertClick(giftPlan, 360, 1223, true, "\u5E95\u680F\u7075\u5BA0");
assertClick(giftPlan, 136, 1223, true, "\u5E95\u680F\u5B97\u95E8");
assertClick(giftPlan, 472, 1223, true, "\u5E95\u680F\u5E03\u9635\uFF08\u906E\u7F69\u653E\u884C\uFF0C\u89C4\u5219\u5C42\u62E6\u622A\uFF09");
assertClick(giftPlan, 584, 1223, true, "\u5E95\u680F\u8BD5\u5251\uFF08\u906E\u7F69\u653E\u884C\uFF0C\u89C4\u5219\u5C42\u62E6\u622A\uFF09");
assert(GIFT_MASK.h === TAB_TOP, "\u7ACB\u5B97\u8584\u793C\u62E6\u70B9\u5E94\u505C\u5728\u5E95\u680F\u4E0A\u65B9");
claimSave = claimGift(claimSave);
var idleTarget = coachTarget(claimSave, { name: "home" }, false);
assert((idleTarget == null ? void 0 : idleTarget.key) === "idle-claim", "\u9886\u53D6\u6302\u673A\u76EE\u6807");
var idlePlan = planCoach(IDLE_CLAIM, idleTarget, true);
assertClick(idlePlan, mid(IDLE_CLAIM).x, mid(IDLE_CLAIM).y, true, "\u9886\u6302\u673A");
assertClick(idlePlan, 66, 110, false, "\u6302\u673A\u5F15\u5BFC\u65F6\u4ED3\u5E93\u4E0D\u53EF\u70B9");
assertClick(idlePlan, 248, 1223, true, "\u6302\u673A\u5F15\u5BFC\u65F6\u5E95\u680F\u5F1F\u5B50\u53EF\u70B9");
claimSave = collectIdle(claimSave, 17e11).save;
claimSave = syncGuide(claimSave, 17e11);
assert(claimSave.guideStep === "disciple", "\u9886\u53D6\u5B8C\u6BD5\u5E94\u770B\u5F1F\u5B50");
var homeDisciple = coachTarget(claimSave, { name: "home" }, true);
assert((homeDisciple == null ? void 0 : homeDisciple.key) === "home-disciples", "\u9996\u9875\u5E94\u6307\u5411\u5F1F\u5B50\u9875\u7B7E");
assert(aliasKeys("home-disciples").includes("tab-disciples"), "home-disciples \u5E94\u6620\u5C04\u5230 tab-disciples");
var tabDiscipleBox = box(196, 1195, 104, 56);
var homeDisciplePlan = planCoach(tabDiscipleBox, homeDisciple, true);
assertClick(homeDisciplePlan, mid(tabDiscipleBox).x, mid(tabDiscipleBox).y, true, "\u5F1F\u5B50\u9875\u7B7E\u6316\u6D1E");
assertClick(homeDisciplePlan, 360, 400, false, "\u5F1F\u5B50\u5F15\u5BFC\u65F6\u9996\u9875\u4E2D\u90E8\u4E0D\u53EF\u70B9");
assert(homeDisciple && !homeDisciple.tab, "\u9996\u9875\u5F1F\u5B50\u5F15\u5BFC\u5141\u8BB8\u5E95\u680F");
assertClick(homeDisciplePlan, 136, 1223, true, "\u5F1F\u5B50\u5F15\u5BFC\u5728\u9996\u9875\u65F6\u5B97\u95E8\u53EF\u70B9");
var listTarget = coachTarget(claimSave, { name: "disciples" }, true);
assert((listTarget == null ? void 0 : listTarget.key) === "disciple-ling-qingqiu", "\u540D\u518C\u5E94\u6307\u5411\u51CC\u6E05\u79CB");
var lingRow = box(56, 238, 608, 203);
var lingPlan = planCoach(lingRow, listTarget, true);
assertClick(lingPlan, mid(lingRow).x, mid(lingRow).y, true, "\u6253\u5F00\u51CC\u6E05\u79CB");
assertClick(lingPlan, 360, 80, false, "\u540D\u518C\u6807\u9898\u4E0D\u53EF\u70B9");
assertClick(lingPlan, 136, 1223, true, "\u540D\u518C\u5F15\u5BFC\u65F6\u5E95\u680F\u5B97\u95E8\u53EF\u70B9");
claimSave = noteDiscipleOpened(claimSave, "ling-qingqiu");
assert(formationLock(claimSave) == null, "\u770B\u8FC7\u5F1F\u5B50\u540E\u5E03\u9635\u5E94\u89E3\u9501");
assert(arenaLock(claimSave) === "\u8BF7\u5148\u786E\u8BA4\u5E03\u9635", "\u672A\u786E\u8BA4\u9635\u5BB9\u524D\u8BD5\u5251\u4ECD\u9501");
var formHome = coachTarget(claimSave, { name: "home" }, true);
assert((formHome == null ? void 0 : formHome.key) === "home-formation", "\u9996\u9875\u5E94\u6307\u5411\u5E03\u9635");
var tabFormBox = box(420, 1195, 104, 56);
var formHomePlan = planCoach(tabFormBox, formHome, true);
assertClick(formHomePlan, mid(tabFormBox).x, mid(tabFormBox).y, true, "\u5E03\u9635\u9875\u7B7E");
assertClick(formHomePlan, 248, 1223, true, "\u5E03\u9635\u5F15\u5BFC\u5728\u9996\u9875\u65F6\u5F1F\u5B50\u9875\u7B7E\u4ECD\u53EF\u70B9");
var formPage = coachTarget(claimSave, { name: "formation" }, true);
assert((formPage == null ? void 0 : formPage.key) === "confirm-formation", "\u5E03\u9635\u9875\u5E94\u6307\u5411\u786E\u8BA4\u6309\u94AE");
var confirmAtTop = CONFIRM_FORMATION;
var confirmPlan = planCoach(confirmAtTop, formPage, true);
assert(confirmPlan.scrollDelta > 800, `\u786E\u8BA4\u9635\u5BB9\u5E94\u81EA\u52A8\u4E0A\u6EDA\uFF0C\u5B9E\u9645 delta=${confirmPlan.scrollDelta}`);
assert(confirmPlan.targetBox.y + confirmPlan.targetBox.h + 10 < TAB_TOP, "\u4E0A\u6EDA\u540E\u786E\u8BA4\u6309\u94AE\u5E94\u9732\u51FA\u5728\u5E95\u680F\u4E4B\u4E0A");
assertClick(confirmPlan, mid(confirmPlan.targetBox).x, mid(confirmPlan.targetBox).y, true, "\u786E\u8BA4\u8FD9\u5957\u5F00\u573A\u9635\u5BB9");
assertClick(confirmPlan, 360, 200, false, "\u5E03\u9635\u9875\u4E0A\u90E8\u88AB\u906E\u7F69\u62E6\u4F4F");
assertClick(confirmPlan, 248, 1223, true, "\u786E\u8BA4\u9635\u5BB9\u65F6\u5E95\u680F\u5F1F\u5B50\u53EF\u70B9");
claimSave = confirmFormation(claimSave);
assert(arenaLock(claimSave) == null, "\u786E\u8BA4\u9635\u5BB9\u540E\u8BD5\u5251\u89E3\u9501");
var trialHome = coachTarget(claimSave, { name: "home" }, true);
assert((trialHome == null ? void 0 : trialHome.key) === "home-arena", "\u9996\u9875\u5E94\u6307\u5411\u8BD5\u5251");
var tabArena = box(532, 1195, 104, 56);
var trialOnDisciples = coachTarget(claimSave, { name: "disciples" }, true);
assert((trialOnDisciples == null ? void 0 : trialOnDisciples.key) === "tab-arena" && trialOnDisciples.tab, "\u5728\u5176\u4ED6\u9875\u65F6\u76EE\u6807\u662F\u8BD5\u5251\u9875\u7B7E");
var tabOnlyPlan = planCoach(tabArena, trialOnDisciples, true);
assert(tabOnlyPlan.allowTabs === false, "\u76EE\u6807\u662F\u5E95\u680F\u9875\u7B7E\u65F6\u4E0D\u518D\u653E\u884C\u5176\u4ED6\u9875\u7B7E");
assert(tabOnlyPlan.scrollDelta === 0, "\u9875\u7B7E\u76EE\u6807\u4E0D\u5E94\u5E26\u52A8\u9875\u9762\u6EDA\u52A8");
assert(contains(tabOnlyPlan.hole, mid(tabArena).x, mid(tabArena).y), "\u9875\u7B7E\u6316\u6D1E\u5E94\u4ECD\u5BF9\u51C6\u9875\u7B7E");
assertClick(tabOnlyPlan, mid(tabArena).x, mid(tabArena).y, true, "\u8BD5\u5251\u9875\u7B7E\u6316\u6D1E");
assertClick(tabOnlyPlan, 248, 1223, false, "\u76EE\u6807\u4E3A\u8BD5\u5251\u9875\u7B7E\u65F6\u5F1F\u5B50\u9875\u7B7E\u4E0D\u53EF\u70B9");
assertClick(tabOnlyPlan, 360, 400, false, "\u76EE\u6807\u4E3A\u8BD5\u5251\u9875\u7B7E\u65F6\u9875\u9762\u4E2D\u90E8\u4E0D\u53EF\u70B9");
var trialArena = coachTarget(claimSave, { name: "arena" }, true);
assert((trialArena == null ? void 0 : trialArena.key) === "stage-shanmen", "\u8BD5\u5251\u9875\u5E94\u6307\u5411\u51FA\u6218");
var shanmenPlan = planCoach(BATTLE_BTN, trialArena, true);
assertClick(shanmenPlan, mid(BATTLE_BTN).x, mid(BATTLE_BTN).y, true, "\u5C71\u95E8\u8BD5\u5251\u51FA\u6218");
assertClick(shanmenPlan, 360, 600, false, "\u5173\u5361\u5217\u8868\u88AB\u906E\u7F69\u62E6\u4F4F");
assertClick(shanmenPlan, 248, 1223, true, "\u51FA\u6218\u5F15\u5BFC\u65F6\u5E95\u680F\u5F1F\u5B50\u53EF\u70B9");
var battle = setupBattle(save, "stage", "shanmen", 12345);
var end = runToEnd(battle);
assert(end.result === "win" || end.result === "lose", "\u6218\u6597\u5E94\u7ED3\u675F");
var settled = settleBattle(save, "stage", "shanmen", end.result === "win", 12345);
assert(settled.save.guideStep === "done" || end.result !== "win" || settled.save.guideStep === "done", "\u80DC\u573A\u540E\u5F15\u5BFC\u5E94\u7ED3\u675F");
if (end.result === "win") assert(settled.save.guideStep === "done", "\u6253\u5B8C\u5C71\u95E8\u8BD5\u5251\u5F15\u5BFC\u5E94\u7ED3\u675F");
assert(lateLock(settled.save) == null || end.result !== "win", "\u901A\u5173\u540E\u4ED3\u5E93\u6D3E\u9063\u638C\u95E8\u6BBF\u5E94\u5F00\u653E");
assert(templateOf("qingwu-linglu").name === "\u9752\u68A7\u7075\u9E7F" && templateOf("zhenyue-xuangui").name === "\u9547\u5CB3\u7384\u9F9F", "\u4E94\u53EA\u7075\u5BA0\u540D\u9F50\u5168");
assert(!askUnlocked(save), "\u7B2C\u4E00\u573A\u8BD5\u5251\u540E\u95EE\u7075\u4ECD\u672A\u5F00\uFF0C\u9700\u8FC7\u4E91\u5CA9\u5B88\u5173");
assert(lateLock(save) === "\u901A\u8FC7\u7B2C\u4E00\u573A\u8BD5\u5251\u540E\u5F00\u653E", "\u672A\u5F00\u6218\u524D\u6D3E\u9063\u638C\u95E8\u4ECD\u9501");
assert(dispatchStatus(save, "shanmen-xunye", 17e11) === "idle", "\u5F00\u5C40\u6D3E\u9063\u4E3A\u7A7A\u95F2");
var autoPlan = autoDispatchSelection(save, "shanmen-xunye", 17e11);
var _a2;
assert(Boolean((_a2 = autoPlan.members) == null ? void 0 : _a2.length) || Boolean(autoPlan.error), "\u4E00\u952E\u6D3E\u9063\u5E94\u7ED9\u51FA\u4EBA\u9009\u6216\u539F\u56E0");
var lockedAsk = performAsk(save, 1);
assert(lockedAsk.error && lockedAsk.results.length === 0, "\u672A\u89E3\u9501\u95EE\u7075\u4E0D\u53EF\u62BD\u53D6");
var lockedIncense = claimDailyIncense(save);
assert(lockedIncense.save != null, "\u65E5\u9886\u9999\u51FD\u6570\u53EF\u8C03\u7528");
if (end.result === "win") {
  assert(lateLock(settled.save) == null, "\u5C71\u95E8\u8BD5\u5251\u901A\u5173\u540E\u6D3E\u9063\u638C\u95E8\u5E94\u5F00\u653E");
  const freeSave = { ...settled.save, field: settled.save.field.map(() => null), bench: settled.save.bench.map(() => null) };
  const started = startAutoDispatch(freeSave, "shanmen-xunye", 17e11);
  assert(!started.error && started.save.dispatchJobs.some((j) => j.taskId === "shanmen-xunye"), "\u901A\u5173\u540E\u5E94\u80FD\u4E00\u952E\u6D3E\u9063\u5C71\u95E8\u5DE1\u591C " + (started.error || ""));
  assert(dispatchStatus(started.save, "shanmen-xunye", 17e11) === "running", "\u6D3E\u51FA\u540E\u5E94\u4E3A\u8FDB\u884C\u4E2D");
  const readySave = { ...started.save, dispatchJobs: started.save.dispatchJobs.map((j) => j.taskId === "shanmen-xunye" ? { ...j, endsAt: 0 } : j) };
  assert(dispatchStatus(readySave, "shanmen-xunye", 17e11) === "ready", "\u5230\u671F\u540E\u53EF\u9886\u53D6");
}
assert(TITLE_TYPE.cover.x === padBox(72, 29, 249, 88).x && TITLE_TYPE.cover.w === padBox(72, 29, 249, 88).w, "\u6807\u9898\u76D6\u4F4F\u8303\u56F4");
assert(ROUND_TYPE.cover.x === padBox(543, 49, 676, 80).x && ROUND_TYPE.cover.h === padBox(543, 49, 676, 80).h, "\u56DE\u5408\u76D6\u4F4F\u8303\u56F4");
assert(TIP_TYPE.cover.y === padBox(191, 1213, 531, 1249, 6).y && TIP_TYPE.cover.w === padBox(191, 1213, 531, 1249, 6).w, "\u6218\u62A5\u63D0\u793A\u76D6\u4F4F\u8303\u56F4");
assert(TITLE_TYPE.cover.x < TITLE_TYPE.startX && TITLE_TYPE.startX < TITLE_TYPE.cover.x + TITLE_TYPE.cover.w, "\u6D3B\u5B57\u6807\u9898\u843D\u5728\u76D6\u4F4F\u8303\u56F4\u5185");
assert(ROUND_TYPE.startX >= ROUND_TYPE.cover.x && ROUND_TYPE.startX <= ROUND_TYPE.cover.x + ROUND_TYPE.cover.w, "\u6D3B\u5B57\u56DE\u5408\u843D\u5728\u76D6\u4F4F\u8303\u56F4\u5185");
assert(TIP_TYPE.baseline >= TIP_TYPE.cover.y && TIP_TYPE.baseline <= TIP_TYPE.cover.y + TIP_TYPE.cover.h + 8, "\u6D3B\u5B57\u63D0\u793A\u843D\u5728\u76D6\u4F4F\u8303\u56F4\u5185");
var recMidX = RECORD_HIT.x + RECORD_HIT.w / 2;
assert(!(recMidX >= TIP_TYPE.cover.x && recMidX <= TIP_TYPE.cover.x + TIP_TYPE.cover.w), "\u76D6\u63D0\u793A\u4E0D\u5E94\u76D6\u4F4F\u5E95\u56FE\u6218\u62A5\u70ED\u533A");
assert(SETTLE_SLOTS.drops.length === 2, "\u7ED3\u7B97\u53EA\u6709\u4E24\u4E2A\u6389\u843D\u683C");
assert(SETTLE_SLOTS.xiweiLabel.y === 540 && SETTLE_SLOTS.lingshiLabel.y === 643, "\u4FEE\u4E3A\u7075\u77F3\u683C\u5B50");
var midExtra = settleCardHasMidExtra({ cultivation: 12, stones: 40, scrolls: 1, pills: 1, incense: 1 }, [{ name: "\u7384\u94C1\u5C51", qty: 1, quality: "\u51E1", defId: "mat-fan" }]);
assert(!midExtra, "\u6709\u7075\u517D\u4E39\u548C\u529F\u6CD5\u6B8B\u5377\u65F6\u5361\u9762\u4E0D\u5E94\u51FA\u73B0\u8FD9\u4E9B\u8BCD");
var settleCopy = settleCardCopy({ cultivation: 12, stones: 40, scrolls: 1, pills: 1 }, [{ name: "\u7384\u94C1\u5C51", qty: 1, quality: "\u51E1", defId: "mat-fan" }, { name: "\u7B2C\u4E8C\u4EF6", qty: 2, quality: "\u7075" }, { name: "\u7B2C\u4E09\u4EF6", qty: 1, quality: "\u5B9D" }]);
assert(settleCopy.drops.length === 2 && settleCopy.drops[0].name === "\u7384\u94C1\u5C51" && settleCopy.drops[0].quantity === "\xD71" && settleCopy.drops[0].quality === "\u51E1", "\u6389\u843D\u6309\u683C\u5B50\u53EA\u5C55\u793A\u524D\u4E24\u4EF6");
assert(settleCopy.xiweiValue === "+12" && settleCopy.lingshiValue === "+40", "\u4FEE\u4E3A\u7075\u77F3\u4ECD\u663E\u793A");
assert(battleTitleText("arena") === "\u8BBA\u5251\u53F0", "\u8BBA\u5251\u6218\u6597\u6807\u9898\u5E94\u4E3A\u8BBA\u5251\u53F0");
assert(battleTitleText("stage") === "\u8BD5\u5251", "\u8BD5\u5251\u6218\u6597\u6807\u9898\u4E0D\u53D8");
assert(ARENAS.length === 5, "\u8BBA\u5251\u699C\u4E94\u5BB6\u5BF9\u624B");
assert(ARENAS[0].school === "\u843D\u971E\u5251\u5E90" && ARENAS[0].master === "\u5468\u665A\u6674", "\u843D\u971E\u5251\u5E90");
assert(arenaOf("xuantie").school === "\u7384\u94C1\u5C71\u5E84" && arenaOf("biluo").school === "\u78A7\u843D\u533B\u820D", "\u7384\u94C1\u4E0E\u78A7\u843D");
assert(arenaOf("youming").school === "\u5E7D\u51A5\u9601" && arenaOf("wuling").school === "\u4E94\u7075\u5C71", "\u5E7D\u51A5\u4E0E\u4E94\u7075");
assert(dailyTokenCap() === 10, "\u8BBA\u5251\u4EE4\u6BCF\u65E5\u5341\u679A");
assert(freshSave(17e11).tokens === 10 && freshSave(17e11).points === 0, "\u5F00\u5C40\u8BBA\u5251\u4EE4\u4E0E\u79EF\u5206");
var guideSave = freshSave(17e11);
assert(duelChallengeError(guideSave, "luoxia", 17e11) === "\u8BF7\u5148\u5B8C\u6210\u5F00\u5C40\u5F15\u5BFC", "\u5F15\u5BFC\u672A\u5B8C\u4E0D\u80FD\u6311\u6218\u8BBA\u5251");
var readyDuel = { ...guideSave, guideStep: "done" };
assert(duelChallengeError(readyDuel, "luoxia", 17e11) === "\u4E0A\u573A\u9700\u5E03\u6EE1\u516D\u4EBA", "\u5F00\u5C40\u9635\u5BB9\u4E0D\u8DB3\u4E0D\u80FD\u6311\u6218");
var filled = {
  ...readyDuel,
  field: ["a", "b", "c", "d", "e", "f"],
  bench: ["g", "h", "i"]
};
var filledErr = duelChallengeError(filled, "luoxia", 17e11);
assert(filledErr !== "\u8BF7\u5148\u5B8C\u6210\u5F00\u5C40\u5F15\u5BFC" && filledErr !== "\u4ECA\u65E5\u8BBA\u5251\u4EE4\u5DF2\u7528\u5C3D\uFF0C\u660E\u65E5\u518D\u6765\u3002", "\u4EE4\u8FD8\u5728\u65F6\u5E94\u5148\u8FC7\u9635\u5BB9\u6821\u9A8C: " + filledErr);
var noToken = { ...readyDuel, tokens: 0, tokenDate: readyDuel.tokenDate };
assert(duelChallengeError(noToken, "luoxia", 17e11) === "\u4ECA\u65E5\u8BBA\u5251\u4EE4\u5DF2\u7528\u5C3D\uFF0C\u660E\u65E5\u518D\u6765\u3002", "\u65E0\u4EE4\u4E0D\u53EF\u6311\u6218");
var spent = spendToken({ ...readyDuel, tokens: 10 }, 17e11);
assert(spent && spent.tokens === 9, "\u6311\u6218\u5E94\u6263\u4E00\u679A\u8BBA\u5251\u4EE4");
var emptyAfterRefresh = refreshDaily({ ...readyDuel, tokens: 0, tokenDate: "2000-01-01" }, 17e11);
assert(emptyAfterRefresh.tokens === 10, "\u8DE8\u65E5\u5E94\u56DE\u590D\u5341\u679A\u8BBA\u5251\u4EE4");
var problem = formationProblem(readyDuel, "arena", "luoxia");
assert(problem === "\u4E0A\u573A\u9700\u5E03\u6EE1\u516D\u4EBA", "\u8BBA\u5251\u9635\u5BB9\u89C4\u5219");
var arenaWin = settleBattle(spent, "arena", "luoxia", true, 42);
assert(arenaWin.reward && arenaWin.reward.points === 24, "\u843D\u971E\u80DC\u5229\u8BBA\u5251\u79EF\u5206");
assert(arenaWin.save.points === 24, "\u79EF\u5206\u5199\u5165\u5B58\u6863");
assert(arenaWin.save.arenaWins.luoxia === 1, "\u80DC\u573A\u8BB0\u5165\u8BBA\u5251\u699C");
assert(arenaWin.save.stones === spent.stones + 170, "\u7075\u77F3\u53D1\u653E");
assert(rewardText(arenaWin.reward).includes("\u8BBA\u5251\u79EF\u5206") && rewardText(arenaWin.reward).includes("\u7075\u77F3"), "\u5956\u8D4F\u6587\u6848\u542B\u79EF\u5206\u4E0E\u7075\u77F3");
assert(!rewardText(arenaWin.reward).includes("\u7075\u6C14"), "\u4E0D\u5199\u7075\u6C14");
var arenaLose = settleBattle(spent, "arena", "luoxia", false, 43);
assert(!arenaLose.reward && arenaLose.save.points === spent.points, "\u843D\u8D25\u4E0D\u53D1\u5956");
var copyWin = arenaSettleCopy(true, "\u843D\u971E\u5251\u5E90", "\u5468\u665A\u6674", arenaWin.reward);
assert(copyWin.title === "\u8BBA\u5251\u80DC\u5229" && copyWin.subtitle === "\u843D\u971E\u5251\u5E90 \xB7 \u5468\u665A\u6674", "\u8BBA\u5251\u7ED3\u7B97\u6807\u9898");
assert(copyWin.tokenLine === "\u5DF2\u7528\u53BB\u4E00\u679A\u8BBA\u5251\u4EE4\u3002", "\u7ED3\u7B97\u63D0\u793A\u7528\u4EE4");
assert(copyWin.rewardLine.includes("\u8BBA\u5251\u79EF\u5206") && !copyWin.rewardLine.includes("\u7075\u6C14"), "\u7ED3\u7B97\u5956\u8D4F\u884C");
var copyLose = arenaSettleCopy(false, "\u843D\u971E\u5251\u5E90", "\u5468\u665A\u6674", null);
assert(copyLose.rewardLine === "\u6B64\u6218\u6CA1\u6709\u5956\u8D4F\u3002" && copyLose.tokenLine === "\u5DF2\u7528\u53BB\u4E00\u679A\u8BBA\u5251\u4EE4\u3002", "\u843D\u8D25\u4ECD\u63D0\u793A\u7528\u4EE4");
var wulingReward = arenaOf("wuling").reward;
assert(wulingReward.pills === 1 && wulingReward.points === 68, "\u4E94\u7075\u5C71\u5956\u8D4F\u542B\u7075\u517D\u4E39\u4E0E\u79EF\u5206");
var compareItem = { ...sampleItem, atk: 22, level: 0, hp: 0, def: 0, spd: 0, crit: 0 };
var cmpLines = compareStatLines(compareItem);
assert(cmpLines.some((line) => line.includes("\u653B\u51FB+")) && cmpLines.some((line) => line.includes("\u5F3A\u5316") && line.includes("/6")), "\u5BF9\u7167\u9875\u5C5E\u6027\u884C");
assert(COMPARE_SLOTS.headerRight && true, "\u5BF9\u7167\u9009\u4E2D\u683C");
assert(KAITI_FAMILY === "Qingxiao Kaiti", "\u6977\u4F53\u65CF\u540D");
var panel = emptyPanelState();
assert(panel.panel === "none", "\u6218\u6597\u9762\u677F\u9ED8\u8BA4\u5173\u95ED");
openSwapPanel(panel);
assert(panel.panel === "sub", "\u6253\u5F00\u6362\u4EBA\u9762\u677F");
var midSave = settled.save;
var midBattle = setupBattle(midSave, "stage", "shanmen", 99);
assert(midBattle.manualLeft === 2 && midBattle.tacticLeft >= 1, "\u5F00\u573A\u6362\u4EBA\u4E0E\u6539\u6218\u672F\u6B21\u6570");
var fieldAlly = midBattle.units.find((u) => u.side === "ally" && u.onField);
var benchAlly = midBattle.units.find((u) => u.side === "ally" && !u.onField && u.alive);
if (fieldAlly && benchAlly) {
  const denied = tryManualSwap(midBattle, fieldAlly.uid, benchAlly.uid);
  if (denied.ok) {
    assert(denied.next.manualLeft === midBattle.manualLeft - 1, "\u6362\u4EBA\u540E\u6B21\u6570\u51CF\u4E00");
    assert(denied.next !== midBattle, "\u6362\u4EBA\u5E94\u4EA7\u751F\u65B0\u72B6\u6001");
  }
} else {
  const fail = tryManualSwap(midBattle, "no-out", "no-in");
  assert(!fail.ok && fail.error === "\u8FD9\u6B21\u6362\u4EBA\u6CA1\u6709\u751F\u6548", "\u65E0\u6548\u4EBA\u9009\u4E0D\u80FD\u6362\u4EBA");
}
var noPick = tryManualSwap(midBattle, null, null);
assert(!noPick.ok, "\u672A\u9009\u4EBA\u4E0D\u80FD\u6362");
openTacticPanel(panel, midBattle);
assert(panel.panel === "tactic" && panel.draftUid, "\u6253\u5F00\u6539\u6218\u672F\u9762\u677F");
var same = tryChangeTactics(midBattle, panel.draft);
if (same.ok) assert(same.next.tacticLeft === midBattle.tacticLeft - 1, "\u6539\u6218\u672F\u6B21\u6570\u51CF\u4E00");
var twice = tryChangeTactics(same.ok ? same.next : midBattle, panel.draft);
assert(!twice.ok, "\u672C\u573A\u53EA\u80FD\u6539\u4E00\u6B21\u6218\u672F");
var hpFull = barFillSource("hp", 200, 23, 1);
assert(hpFull !== null && hpFull.sx >= 0 && hpFull.sy >= 0 && hpFull.sx + hpFull.sw <= 200 + 1e-6 && hpFull.sy + hpFull.sh <= 23 + 1e-6, "\u8840\u6761\u6EE1\u69FD\u53D6\u6837\u4E0D\u8D85\u51FA\u538B\u7F29\u56FE");
var hpHalf = barFillSource("hp", 200, 23, 0.5);
var _a3;
assert(hpHalf !== null && Math.abs(hpHalf.sw * 2 - ((_a3 = hpFull == null ? void 0 : hpFull.sw) != null ? _a3 : 0)) < 1e-4, "\u8840\u6761\u4E00\u534A\u5BBD\u5EA6\u6309\u6BD4\u4F8B");
var shFull = barFillSource("shield", 200, 28, 1);
assert(shFull !== null && shFull.sx + shFull.sw <= 200 + 1e-6 && shFull.sy + shFull.sh <= 28 + 1e-6, "\u76FE\u6761\u6EE1\u69FD\u53D6\u6837\u4E0D\u8D85\u51FA\u538B\u7F29\u56FE");
assert(barFillSource("hp", 200, 23, 0) === null, "\u7A7A\u8840\u4E0D\u53D6\u6837");
assert(taggedFloat({ uid: "u", text: "-36", tone: "damage" }).text === "\u4F24\u5BB3 -36", "\u6389\u8840\u98D8\u5B57");
assert(taggedFloat({ uid: "u", text: "\u76FE20", tone: "shield" }).text === "\u62A4\u76FE +20", "\u52A0\u76FE\u98D8\u5B57");
assert(taggedFloat({ uid: "u", text: "+12", tone: "heal" }).text === "\u6CBB\u7597 +12", "\u6CBB\u7597\u98D8\u5B57");
assert(taggedFloat({ uid: "u", text: "\u7834\u76FE", tone: "text" }).text === "\u7834\u76FE", "\u7834\u76FE\u63D0\u793A");
setVfxSpecPack({
  tables: JSON.parse(fs.readFileSync("extra-vfx/spec/vfx-four-2s-tables.json", "utf8")),
  anchors: JSON.parse(fs.readFileSync("extra-vfx/spec/vfx-four-2s-anchors.json", "utf8")),
  approved: JSON.parse(fs.readFileSync("extra-vfx/spec/approved-vfx-spec.json", "utf8")),
  batch5: JSON.parse(fs.readFileSync("extra-vfx/spec/batch5-vfx-spec.json", "utf8")),
  jinni: JSON.parse(fs.readFileSync("extra-vfx/spec/jinni-vfx-spec.json", "utf8")),
  manifest: JSON.parse(fs.readFileSync("extra-vfx/manifest.json", "utf8"))
});
assert(swordQiParts(2).some((part) => part.role === "hit" || part.role === "swing"), "\u666E\u653B\u5200\u5149\u6709\u53D6\u6837\u5E27");
assert(petBiteTimeline().length === VFX_FOUR_TICKS, "\u7075\u5BA0\u51FA\u624B\u65F6\u95F4\u8F74");
assert(vfxKey("/art/approved/battle-vfx/four-normalized-2s-r1/sword-qi/qi-body-512.png") === "vfx:four-normalized-2s-r1/sword-qi/qi-body-512.png", "\u7279\u6548\u8D44\u6E90\u952E");
var vfxBattle = setupBattle(settled.save, "stage", "shanmen", 99);
var vfxNext = advance(vfxBattle);
var player = new PresentationPlayer(vfxBattle);
player.load(vfxNext, 0, 1);
assert(player.busy, "\u6218\u6597\u6F14\u51FA\u65F6\u949F\u5E94\u64AD\u653E\u672C\u6BB5\u52A8\u4F5C");
player.tick(500, player.epoch);
var frame = player.frame();
assert(frame.clock.progress > 0 && frame.clock.progress < 1, "\u6F14\u51FA\u65F6\u949F\u63A8\u8FDB");
var _a4;
assert(actionCue(frame.clock) === null || typeof ((_a4 = actionCue(frame.clock)) == null ? void 0 : _a4.text) === "string", "\u51FA\u624B\u63D0\u793A\u53EF\u89E3\u6790");
void ensureExtraPack().then((ok) => {
  var _a5, _b2, _c, _d, _e, _f;
  assert(ok && isExtraReady(), "\u65E0\u5FAE\u4FE1\u5206\u5305\u63A5\u53E3\u65F6\u5E94\u76F4\u63A5\u4F7F\u7528\u78C1\u76D8 extra-ui");
  const trial05BattleBottom = TRIAL05_R2_BATTLE.y + TRIAL05_R2_BATTLE.h;
  assert(trial05BattleBottom <= TRIAL05_R2_TAB_TOP + 0.01, "\u51FA\u6218\u724C\u987B\u5B8C\u6574\u843D\u5728\u9875\u7B7E\u4E0A\u65B9");
  assert(TRIAL05_R2_SCROLL.h > 400, "\u5173\u5361\u5217\u8868\u987B\u6709\u4E2D\u95F4\u6EDA\u52A8\u533A");
  assert(TRIAL05_R2_WINDOW.w > 500 && TRIAL05_R2_WINDOW.h > 200, "\u5C71\u95E8\u521D\u95EE\u98CE\u666F\u7A97\u5C3A\u5BF8");
  const packed = trial05RowPack(5, 0);
  assert(packed.rows[3].y + packed.rows[3].h <= TRIAL05_R2_SCROLL.h + 1, "\u9996\u5C4F\u5E94\u5BB9\u7EB3\u524D\u56DB\u5173");
  assert(packed.rows[4].y + packed.rows[4].h > TRIAL05_R2_SCROLL.h, "\u7B2C5\u5173\u987B\u6EDA\u52A8\u624D\u5B8C\u5168\u53EF\u89C1");
  assert(fs.existsSync("extra-reveal/manifest.json") && fs.existsSync("extra-ui/img/trial05/bg.jpg"), "\u5B8C\u6574\u5305\u5E94\u542B trial05-r2 \u4E0E\u63ED\u6653\u5206\u5305");
  const cueMetricsPath = "extra-font/spec/battle-cue-font-metrics.json";
  const cueTipPath = "extra-font/spec/typography-tip.json";
  assert(fs.existsSync(cueMetricsPath) && fs.existsSync(cueTipPath), "\u51FA\u624B\u63D0\u793A\u5EA6\u91CF\u4E0E\u6837\u5F0F\u9501\u5E94\u5728 extra-font");
  const cueHash = require("crypto").createHash("sha256").update(fs.readFileSync(cueMetricsPath)).digest("hex");
  const tipHash = require("crypto").createHash("sha256").update(fs.readFileSync(cueTipPath)).digest("hex");
  assert(fs.statSync(cueMetricsPath).size === 226538 && cueHash === "eaf09e465af5b7efb28e9d245487857f82be1c65cd49804103086d18f02c4e7b", "\u5EA6\u91CF JSON \u54C8\u5E0C");
  assert(tipHash === "a2ac3b18460894fcb98c9a0d70439cb4d8786e030166f958d856ec273f5ffddf", "\u6837\u5F0F\u9501\u54C8\u5E0C");
  const fontHash = require("crypto").createHash("sha256").update(fs.readFileSync("extra-font/gkai00mp.ttf")).digest("hex");
  assert(fontHash === "61519fb9bdda4a1a3aa02a12cbb76c2ef897ce879775d7ea2265d0a65fe54d16", "\u5305\u5185\u6977\u4F53\u4ECD\u662F\u5DF2\u6279\u540C\u4E00\u4EFD");
  assert(fs.existsSync("extra-font/ARPHICPL.TXT"), "\u5206\u53D1\u5B57\u4F53\u987B\u4FDD\u7559 ARPHICPL.TXT");
  setCueMetrics(JSON.parse(fs.readFileSync(cueMetricsPath, "utf8")));
  const laid = layoutActionCue("\u82CF\u633D\u9752\xB7\u56DE\u6625", false);
  assert(laid && laid.shown === "\u82CF\u633D\u9752\xB7\u56DE\u6625" && laid.size === CUE_STYLE.activeSize, "\u51FA\u624B\u63D0\u793A\u5E94\u6309\u5EA6\u91CF\u6392\u6D3B\u5B57\uFF0C\u4E0D\u5F97\u7528\u70E4\u5B57\u4EBA\u540D");
  assert(fs.existsSync("extra-ui/img/enhance/enhance-bg-default-armor-on.jpg"), "\u5F3A\u5316\u9875\u5DF2\u6279\u80CC\u666F\u5E94\u8FDB\u5206\u5305");
  assert(fs.existsSync("extra-vfx/audio/sfx_chuanlin_hit1.mp3") && fs.existsSync("extra-vfx/audio/sfx_chuanlin_hit2.mp3"), "\u7A7F\u6797\u53CC\u51FB\u5E94\u662F\u4E24\u6761\u72EC\u7ACB\u77ED\u6587\u4EF6");
  assert(fs.existsSync("extra-vfx/audio/sfx_enhance_success.mp3"), "\u5E94\u8865\u5F3A\u5316\u6210\u529F\u97F3\u6548");
  assert(!fs.existsSync("extra-vfx/audio/sfx_pet_bite.mp3") && !fs.existsSync("extra-vfx/audio/sfx_bite.mp3"), "\u4E0D\u8981\u65B0\u589E\u672A\u6388\u6743\u6495\u54AC\u4E13\u58F0");
  const vfxAudio = JSON.parse(fs.readFileSync("extra-vfx/audio.json", "utf8"));
  assert(Object.keys(vfxAudio).length >= 70, "\u6280\u80FD\u97F3\u6548\u5E94\u6253\u8FDB extra-vfx");
  assert(fs.readFileSync("src/screens/arena.ts", "utf8").includes("title: '\u7B2C\u4E00\u7AE0 \xB7 \u5C71\u95E8\u521D\u95EE'"), "\u516D\u7AE0\u5165\u53E3\u7AE0\u540D\u987B\u4E3A\u300C\u7B2C\u4E00\u7AE0 \xB7 \u5C71\u95E8\u521D\u95EE\u300D");
  assert(fs.readFileSync("src/screens/arena.ts", "utf8").includes("\u951A\u70B9 \xB7 \u96F7\u5761\u5BF9\u5792"), "\u7B2C\u4E94\u7AE0\u987B\u6392\u951A\u70B9 \xB7 \u96F7\u5761\u5BF9\u5792");
  assert(!fs.readFileSync("src/screens/arena.ts", "utf8").includes("engine.text('\u8BBA\u5251\u53F0'"), "\u516D\u7AE0\u5165\u53E3\u4E0D\u8981\u52A0\u8BBA\u5251\u53F0\u6309\u94AE");
  assert(!fs.readFileSync("src/screens/arena.ts", "utf8").includes("engine.text('\u5C1A\u672A\u5F00\u542F'"), "\u4E0D\u8981\u7528\u5C1A\u672A\u5F00\u542F\u957F\u6761\u4EE3\u66FF\u9501");
  const storeSrc = fs.readFileSync("src/store.ts", "utf8");
  assert(storeSrc.includes("closeStageList()"), "\u5F15\u5BFC\u7ED3\u675F\u540E\u70B9\u8BD5\u5251\u9875\u7B7E\u5E94\u56DE\u5230\u516D\u7AE0\u5165\u53E3");
  assert(storeSrc.includes("this.page.name !== 'battle'"), "\u4ECE\u7ED3\u7B97\u8FD4\u56DE\u65F6\u4E0D\u8981\u6E05\u6389\u5F53\u524D\u5173\u5361\u7AE0");
  assert(storeSrc.includes("snapFormationTop()"), "\u70B9\u5E03\u9635\u9875\u7B7E\u5E94\u56DE\u5230\u9898\u533A\u4E0E\u524D\u6392");
  assert(fs.readFileSync("src/screens/formation.ts", "utf8").includes("export function snapFormationTop"), "\u5E03\u9635\u8FDB\u5165\u5E94\u5BF9\u51C6\u9996\u5C4F");
  assert(fs.readFileSync("src/trial05-r2.ts", "utf8").includes("y + 24"), "\u5C71\u95E8\u5217\u8868\u987B\u7559\u51FA\u7B2C5\u5173\u5B8C\u6574\u9732\u51FA\u7684\u6EDA\u52A8\u4F59\u91CF");
  assert(fs.readFileSync("src/screens/arena.ts", "utf8").includes("last.row.h + 80"), "\u516D\u7AE0\u5165\u53E3\u987B\u80FD\u6EDA\u5230\u5B8C\u6574\u7B2C6\u7AE0");
  const rosterSrc = fs.readFileSync("src/screens/roster.ts", "utf8");
  assert(!rosterSrc.includes("engine.drawAsset('disciple-list-header-type')"), "\u5F1F\u5B50\u9898\u4E0E\u8BF4\u660E\u987B\u7528\u6977\u4F53\u6D3B\u5B57\uFF0C\u4E0D\u7528\u70E4\u5B57\u5C42");
  assert(rosterSrc.includes("tracking: 10"), "\u5F1F\u5B50\u6807\u9898\u987B\u6309\u5B57\u8DDD 10 \u6392");
  assert(rosterSrc.includes("badgeBox.y + badgeBox.h + 20"), "\u95E8\u6D3E\u724C\u987B\u5728\u540D\u5B57\u4E0E\u70BC\u6C14\u884C\u4E4B\u95F4\uFF0C\u4E0D\u80FD\u538B\u5B57");
  assert(rosterSrc.includes("\u6218\u529B ${"), "\u6218\u529B\u683C\u5F0F\u987B\u4E3A\u300C\u6218\u529B n\u300D");
  const masterSrc = fs.readFileSync("src/screens/master.ts", "utf8");
  assert(masterSrc.includes("wrapPaperLines"), "\u638C\u95E8\u8BF4\u660E\u987B\u6309\u7EB8\u9762\u89C4\u5219\u6298\u884C");
  assert(masterSrc.includes("size: 28, tracking: 0, leading: 40"), "\u638C\u95E8\u6B63\u6587\u5B57\u53F7\u987B\u4E3A 28\u3001\u884C\u8DDD 40");
  const arenaSrc = fs.readFileSync("src/screens/arena.ts", "utf8");
  assert(arenaSrc.includes("engine.setScroll(max)"), "\u5173\u5361\u5217\u8868\u9009\u4E2D\u4E0D\u53D8\u65F6\u53EA\u66F4\u65B0\u6EDA\u52A8\u4E0A\u9650");
  assert(!/selectedId === lastKeptSelected[\s\S]{0,200}setScroll\([^\n]+,[^\n]+\)/.test(arenaSrc), "\u9009\u4E2D\u4E0D\u53D8\u65F6\u4E0D\u8981\u4F20\u5165\u6EDA\u52A8\u4F4D\u7F6E\u4EE5\u514D\u6BCF\u5E27\u6EDA\u5230\u5E95");
  const battleSrc = fs.readFileSync("src/screens/battle.ts", "utf8");
  assert(battleSrc.includes("engine.text('\u6218\u62A5'"), "\u6218\u6597\u9875\u987B\u91CD\u753B\u53EF\u89C1\u7684\u6218\u62A5\u5165\u53E3");
  assert(battleSrc.includes("layoutBattleTip"), "\u5E95\u90E8\u6218\u62A5\u6D3B\u5B57\u987B\u6298\u884C\uFF0C\u7981\u6B62 fillText maxWidth \u6A2A\u5411\u538B\u7F29");
  assert(battleSrc.includes("slot.y + 20"), "\u4EBA\u7269\u540D\u5B57\u987B\u5199\u5728\u5361\u9762\u6700\u4E0A\u65B9");
  assert(!battleSrc.includes("slot.y + slot.h + 16"), "\u4E0D\u8981\u628A\u540D\u5B57\u753B\u5728\u6846\u5E95\u4E0B");
  const saveLogic = fs.readFileSync("src/vendor/logic/save.ts", "utf8");
  assert(saveLogic.includes("!save.cleared[id]"), "nonce \u649E\u8F66\u65F6\u4ECD\u987B\u8BB0\u4E0B\u5DF2\u6253\u8D62\u5374\u672A\u8BB0\u5DF2\u901A\u7684\u5173\u5361");
  let trial = freshSave(17e11);
  for (const id of ["shanmen", "xiqu"]) {
    const r = settleBattle(trial, "stage", id, true, 100 + id.length);
    trial = r.save;
    assert(trial.cleared[id], "\u5E94\u8BB0\u4E0B " + id + " \u5DF2\u901A");
  }
  assert(stageUnlocked(trial, "linjian"), "\u7B2C\u4E09\u5173\u5E94\u5728\u524D\u4E24\u5173\u5DF2\u901A\u540E\u5F00\u542F");
  const lin = settleBattle(trial, "stage", "linjian", true, 100);
  assert(lin.save.cleared.linjian, "\u6253\u8D62\u6797\u95F4\u95FB\u98CE\u540E\u5FC5\u987B\u8BB0\u5165 cleared.linjian");
  assert(lin.first, "\u6797\u95F4\u95FB\u98CE\u5E94\u4E3A\u9996\u6B21\u901A\u5173");
  assert(stageUnlocked(lin.save, "shiban"), "\u6253\u8D62\u540E\u5E94\u5F00\u542F\u77F3\u962A\u8F83\u6280");
  const collide = settleBattle(lin.save, "stage", "shiban", true, 100);
  assert(collide.save.cleared.shiban, "\u5373\u4F7F nonce \u4E0E\u4E0A\u4E00\u573A\u76F8\u540C\uFF0C\u6253\u8D62\u7684\u65B0\u5173\u4E5F\u8981\u8BB0\u5DF2\u901A");
  const loseStay = settleBattle(trial, "stage", "linjian", false, 200);
  assert(!loseStay.save.cleared.linjian, "\u8D25\u5317\u4E0D\u5F97\u63A8\u8FDB");
  assert(fs.readFileSync("src/trial05-r2.ts", "utf8").includes("y: 1016"), "\u5C71\u95E8\u5173\u5361\u6EDA\u52A8\u533A\u4E0D\u88AB\u9875\u811A\u6728\u7EB9\u76D6\u4F4F");
  assert(fs.readFileSync("src/screens/arena.ts", "utf8").includes("\u7B2C${localIndex}\u5173"), "\u5173\u540D\u5199\u6210\u7B2CN\u5173");
  assert(fs.readFileSync("src/screens/warehouse.ts", "utf8").includes("if (picking && slot)"), "\u4ED3\u5E93\u9898\u533E\u5DF2\u70E4\u5219\u4E0D\u8981\u518D\u5199\u4ED3\u5E93");
  assert(!/engine\.text\('返回', WAREHOUSE_BACK/.test(fs.readFileSync("src/screens/warehouse.ts", "utf8")), "\u4ED3\u5E93\u8FD4\u56DE\u4E0D\u8981\u53E0\u6D3B\u5B57");
  assert(!/engine\.text\('返回', BACK/.test(fs.readFileSync("src/screens/duel.ts", "utf8")), "\u8BBA\u5251\u8FD4\u56DE\u4E0D\u8981\u53E0\u6D3B\u5B57");
  assert(fs.readFileSync("src/screens/battle.ts", "utf8").includes("box(16, 22, 140, 71)"), "\u7ED3\u7B97\u8FD4\u56DE\u5C3A\u5BF8\u5E94\u5BF9\u9F50\u54C1\u8D28\u9501");
  assert(battleTitleText("stage") === "\u8BD5\u5251" && battleTitleText("arena") === "\u8BBA\u5251\u53F0", "\u8BD5\u5251\u6218\u6597\u6807\u9898\u5199\u8BD5\u5251\uFF0C\u4E0D\u8981\u5199\u6210\u8BD5\u5251\u53F0");
  assert(fs.readFileSync("src/screens/settings.ts", "utf8").includes("input-slot") && !fs.readFileSync("src/chrome.ts", "utf8").includes("showModal"), "\u6539\u540D\u987B\u7528\u5DF2\u6279\u8F93\u5165\u69FD\uFF0C\u4E0D\u8981\u7CFB\u7EDF\u767D\u6846");
  assert(fs.readFileSync("src/screens/home.ts", "utf8").includes("drawDimToTabs"), "\u7ACB\u5B97\u8584\u793C\u906E\u7F69\u987B\u76D6\u5230\u9875\u7B7E\u4EE5\u4E0A");
  assert(fs.readFileSync("src/screens/battle-panels.ts", "utf8").includes("tactic-dim"), "\u6539\u6218\u672F\u987B\u5148\u76D6\u6EE1\u906E\u7F69");
  assert(fs.readFileSync("src/screens/dispatch.ts", "utf8").includes("contentH - TABBAR.y"), "\u6D3E\u9063\u987B\u6EDA\u5230\u6728\u6846\u5E95\u5E76\u907F\u5F00\u9875\u7B7E\uFF0C\u4E0D\u8981\u628A\u9875\u811A\u62C9\u5230 160");
  assert(fs.existsSync("assets/audio/sfx_saber_hit.mp3"), "\u5200\u51FB\u4E13\u58F0\u5E94\u5728\u4E3B\u5305");
  const saberHash = require("crypto").createHash("sha256").update(fs.readFileSync("assets/audio/sfx_saber_hit.mp3")).digest("hex");
  assert(fs.statSync("assets/audio/sfx_saber_hit.mp3").size === 6904 && saberHash === "505d15a2f7882f7aa885e79b47369aaa3c7f1cbf7d5e3bf0447491599520a9b7", "\u5200\u51FB\u987B\u662F\u5DF2\u91C7\u7528\u7684 delivery-v2 \u6B63\u5F0F\u6587\u4EF6");
  const mainManifest = JSON.parse(fs.readFileSync("assets/manifest.json", "utf8"));
  assert(((_b2 = (_a5 = mainManifest.__audio) == null ? void 0 : _a5.sfx_saber_hit) == null ? void 0 : _b2.src) === "assets/audio/sfx_saber_hit.mp3", "\u5200\u51FB\u987B\u5199\u5165\u4E3B\u5305 __audio");
  const extraUi = JSON.parse(fs.readFileSync("extra-ui/manifest.json", "utf8"));
  assert(((_c = extraUi["chapter-title-plaque-empty"]) == null ? void 0 : _c.w) === 305 && ((_d = extraUi["chapter-title-plaque-empty"]) == null ? void 0 : _d.h) === 51, "\u7A7A\u7AE0\u540D\u533E\u5E94\u6309\u53EF\u89C1\u58F3 305\xD751 \u63A5\u5165 extra-ui");
  assert(((_e = extraUi["icon-lock-gold"]) == null ? void 0 : _e.w) === 58 && ((_f = extraUi["icon-lock-gold"]) == null ? void 0 : _f.h) === 86, "\u91D1\u9501\u5E94\u6309\u53EF\u89C1\u58F3 58\xD786 \u63A5\u5165 extra-ui");
  assert(fs.existsSync("extra-ui/img/trial-chapters/chapter-title-plaque-empty.png") && fs.existsSync("extra-ui/img/trial-chapters/icon-lock-gold.png"), "r1.1 \u7A7A\u533E\u4E0E\u91D1\u9501\u5E94\u5728 extra-ui");
  const arenaSrc15 = fs.readFileSync("src/screens/arena.ts", "utf8");
  assert(arenaSrc15.includes("drawAsset('chapter-title-plaque-empty'") && arenaSrc15.includes("drawAsset('icon-lock-gold'"), "\u516D\u7AE0\u5165\u53E3\u987B\u5148\u753B\u7A7A\u533E\u518D\u5199\u6D3B\u5B57\uFF0C\u9501\u5728\u6700\u4E0A");
  assert(arenaSrc15.includes("drawTightMiddotText") && arenaSrc15.includes("drawChapterType"), "\u7AE0\u540D\u4E0E\u951A\u70B9\u95F4\u9694\u70B9\u987B\u6309\u58A8\u754C\u6536\u70B9\u6392");
  assert(arenaSrc15.includes("fontFamily: KAITI_FAMILY") && arenaSrc15.includes("typ.nameSize"), "\u5C71\u95E8\u5173\u540D\u987B\u7528\u6977\u4F53\u5E76\u6309 type-spec \u5B57\u53F7");
  const dispatchSrc = fs.readFileSync("src/screens/dispatch.ts", "utf8");
  assert(!dispatchSrc.includes("\u9700${task.slots}\u540D\xB7\u7A7A\u95F2") && !dispatchSrc.includes("\u9635/\u66FF"), "\u6D3E\u9063\u4E0D\u8DB3\u8BF4\u660E\u4E0D\u8981\u7528\u8C03\u8BD5\u53E5");
  assert(dispatchSrc.includes("\u987B\u6D3E\u51FA ${task.slots} \u4EBA") && dispatchSrc.includes("\u6682\u65E0\u7A7A\u95F2"), "\u6D3E\u9063\u4E0D\u8DB3\u987B\u56DE r9 \u6C47\u603B\u53E5");
  assert(dispatchSrc.includes("contentH - FOOTER_H") && dispatchSrc.includes("FOOTER_H = 30"), "\u6D3E\u9063\u9875\u811A\u987B\u6309 30 \u9AD8\u6728\u6846\u6536\u4F4F\uFF0C\u4E0D\u8981\u62C9\u957F");
  const warehouseSrc = fs.readFileSync("src/screens/warehouse.ts", "utf8");
  assert(warehouseSrc.includes("168 / 255") && warehouseSrc.includes("rgba(14, 10, 8"), "\u4ED3\u5E93\u8BE6\u60C5\u987B\u7528\u6EE1\u5C4F #0E0A08 \u900F\u660E\u5EA6 168 \u6697\u7F69");
  assert(warehouseSrc.includes("\u7528\u4E8E\u5F3A\u5316\u88C5\u5907\uFF0C\u4E0D\u80FD\u76F4\u63A5\u88C5\u5907\u3002"), "\u4ED3\u5E93\u8BF4\u660E\u987B\u5B8C\u6574\u5199\u51FA\u7528\u4E8E\u5F3A\u5316\u88C5\u5907\uFF0C\u4E0D\u8981\u5207\u6389\u7528");
  assert(!warehouseSrc.includes("wrapText(body, 110"), "\u4ED3\u5E93\u8BF4\u660E\u4E0D\u8981\u5728 x=110 \u5C45\u4E2D\u4EE5\u514D\u5DE6\u4FA7\u5207\u5B57");
  const battleSrc15 = fs.readFileSync("src/screens/battle.ts", "utf8");
  assert(battleSrc15.includes("qualityOnly") && battleSrc15.includes("fontFamily: KAITI_FAMILY"), "\u7ED3\u7B97\u6D3B\u5B57\u987B\u7528\u6977\u4F53\uFF0C\u54C1\u8D28\u884C\u4E0D\u5F97\u5E26\u5165\u6570\u91CF");
  assert(!battleSrc15.includes("void ensureVfxPack()"), "\u5F00\u6218\u4E0D\u8981\u518D\u7A7A\u7B49\u7279\u6548\u5206\u5305");
  const appSrc = fs.readFileSync("src/app.ts", "utf8");
  assert(appSrc.includes("isVfxPackReady()") && appSrc.includes("drawVfxGate") && appSrc.includes("retryVfxPack"), "\u5F00\u6218\u524D\u987B\u7B49 extra-vfx \u8F7D\u5165\u6210\u529F\uFF0C\u5931\u8D25\u53EF\u91CD\u8BD5");
  const vfxSrc = fs.readFileSync("src/vfx/draw-vfx.ts", "utf8");
  assert(vfxSrc.includes("function drawWellGlow") && vfxSrc.includes("slot.portrait.x, slot.portrait.y, slot.portrait.w, slot.portrait.h"), "\u51FA\u624B\u67D4\u91D1\u987B\u6309\u4E95\u6846\u753B");
  assert(vfxSrc.includes("if (opacity) drawWellGlow(engine, `vfx:actor-cue-2s-r1/glow-${slot.id}.png`"), "actor-cue \u4E0D\u5F97\u518D\u8D70\u6574\u9875 drawPageGlow");
  assert(vfxSrc.includes("if (hit) drawPageGlow(engine, `vfx:hit-glow-red-purple-r1b/hit-glow-${hit}/glow-${slot.id}.png`, 1)"), "\u53D7\u51FB\u7EA2\u7D2B\u5149\u4ECD\u8D70\u6574\u9875 drawPageGlow");
  const audioSrcFile = fs.readFileSync("src/audio.ts", "utf8");
  assert(audioSrcFile.includes("flushPendingSfx") && audioSrcFile.includes("pendingSfx"), "\u4E13\u58F0\u672A\u6CE8\u518C\u65F6\u4E0D\u5F97\u9759\u9ED8\u4E22\u6389");
  const project = JSON.parse(fs.readFileSync("project.config.json", "utf8"));
  assert(project.appid === "", "\u5DE5\u7A0B AppID \u5FC5\u987B\u4ECD\u662F\u7A7A\u5B57\u7B26\u4E32");
  assert(!fs.existsSync("assets/audio/sfx_pet_bite.mp3"), "\u4E0D\u8981\u628A\u6495\u54AC\u4E13\u58F0\u6253\u8FDB\u4E3B\u5305");
  const fontSrc = fs.readFileSync("src/font.ts", "utf8");
  assert(fontSrc.includes("wx.loadFont") && !fontSrc.includes("loadFontFace"), "\u6977\u4F53\u4E3B\u8DEF\u5F84\u987B\u662F wx.loadFont\uFF0C\u4E0D\u8981\u7528 loadFontFace");
  assert(fontSrc.includes("loadFont(PACK_FONT)") || fontSrc.includes("wx.loadFont(path)") || fontSrc.includes("registerFont(PACK_FONT)"), "\u987B\u5728\u5206\u5305\u6210\u529F\u540E\u518D loadFont \u5305\u5185\u8DEF\u5F84");
  assert(fontSrc.includes("waitFontPack") && fontSrc.includes("loadSubpackage"), "\u987B\u7B49 extra-font \u5206\u5305\u6210\u529F\u540E\u518D\u8BFB\u5B57\u4F53");
  assert(fontSrc.includes("USER_DATA_PATH") && fontSrc.includes("copyFile"), "loadFont \u5305\u5185\u8DEF\u5F84\u5931\u8D25\u540E\u624D\u62F7\u5230 USER_DATA_PATH \u518D\u8BD5");
  assert(!fontSrc.includes("wxfile://") && !fontSrc.includes("http://"), "\u4E0D\u8981\u5199\u6B7B wxfile \u6216 http \u5B57\u4F53\u8DEF\u5F84");
  assert(fontSrc.includes("scheduleRetry") && fontSrc.includes("RETRY_BASE_MS") && fontSrc.includes("errMsg"), "\u5B57\u4F53\u52A0\u8F7D\u5931\u8D25\u987B\u8BB0\u4E0B\u539F\u56E0\u5E76\u9000\u907F\u91CD\u8BD5");
  assert(fs.readFileSync("game.js", "utf8").includes("__qxP") && fs.readFileSync("game.js", "utf8").includes("extra-font"), "\u4E3B\u5305 game.js \u987B\u5728\u8F7D\u5165 main \u524D\u9884\u52A0\u8F7D extra-font \u548C extra-battle");
  const appSrc16 = fs.readFileSync("src/app.ts", "utf8");
  const engineAt = appSrc16.indexOf("const engine = new Engine()");
  const dirtyAt = appSrc16.indexOf("setFontDirty(() => { engine.dirty = true })");
  const kaitiAt = appSrc16.indexOf("ensureKaiti()");
  assert(engineAt >= 0 && dirtyAt > engineAt && kaitiAt > dirtyAt, "\u987B\u5148\u63A5 setFontDirty \u518D ensureKaiti\uFF0C\u4E14\u90FD\u5728\u521B\u5EFA Engine \u4E4B\u540E");
  const engineSrc16 = fs.readFileSync("src/engine.ts", "utf8");
  assert(engineSrc16.includes("kaitiFace") && engineSrc16.includes("name === KAITI_FAMILY"), "\u753B\u5E03\u91CC\u7684 Qingxiao Kaiti \u987B\u6620\u5C04\u5230 loadFont \u8FD4\u56DE\u7684\u771F\u540D");
  const formSrc = fs.readFileSync("src/screens/formation.ts", "utf8");
  const formModel = fs.readFileSync("src/vendor/ui/approved-pages/formation-model.ts", "utf8");
  assert(!formSrc.includes("kind === 'withdraw'") && !formSrc.includes('kind === "withdraw"'), "\u5E03\u9635\u9875\u4E0D\u8981\u518D\u753B\u64A4\u4E0B\u70ED\u533A");
  assert(!formModel.includes("text('btn-withdraw','\u64A4\u4E0B')") && !formModel.includes("kind:'withdraw'"), "\u5E03\u9635\u6A21\u578B\u4E0D\u8981\u518D\u751F\u6210\u64A4\u4E0B\u6309\u94AE\uFF0C\u7A7A\u67DC\u4E5F\u4E0D\u51FA\u73B0");
  assert(formSrc.includes("swapSlots") && formSrc.includes("下阵") && formSrc.includes("更换") && formSrc.includes("战术"), "\u5DF2\u4E0A\u9635\u4EBA\u7269\u53EF\u518D\u70B9\u4E0B\u9635\uFF0C\u5E76\u70B9\u53E6\u4E00\u7AD9\u4F4D\u6362\u4F4D");
  assert(formModel.includes("点开后可选下阵、更换或战术") && formModel.includes("点另一个站位可换位置"), "\u5E03\u9635\u63D0\u793A\u987B\u4E0E\u65B0\u4E92\u52A8\u4E00\u81F4");
  assert(formSrc.includes("action.kind === 'confirm'") && formSrc.includes("action.kind === 'recommend'"), "\u63A8\u8350\u9635\u5BB9\u4E0E\u786E\u8BA4\u8FD9\u5957\u5F00\u573A\u9635\u5BB9\u987B\u4FDD\u7559");
  const formSeed = recommendFormation(freshSave(17e11));
  const formA = formSeed.field[0];
  const formB = formSeed.field[1];
  assert(formA && formB, "\u63A8\u8350\u9635\u5BB9\u5E94\u81F3\u5C11\u4E24\u4EBA\u4E0A\u573A\uFF0C\u624D\u80FD\u6D4B\u6362\u4F4D");
  const formSwapped = swapFormationSlots(formSeed, { area: "field", index: 0 }, { area: "field", index: 1 });
  assert(!formSwapped.error && formSwapped.save.field[0] === formB && formSwapped.save.field[1] === formA, "\u70B9\u53E6\u4E00\u7AD9\u4F4D\u5E94\u4E92\u6362\u4F4D\u7F6E");
  let formAt = formSwapped.save;
  let emptyAt = formAt.field.findIndex((id) => !id);
  if (emptyAt < 0) {
    const cleared = placeUnit(formAt, "field", 2, null);
    assert(!cleared.error, "\u5E94\u80FD\u5148\u7A7A\u51FA\u4E00\u4E2A\u7AD9\u4F4D");
    formAt = cleared.save;
    emptyAt = 2;
  }
  const mover = formAt.field[0];
  const formMoved = swapFormationSlots(formAt, { area: "field", index: 0 }, { area: "field", index: emptyAt });
  assert(!formMoved.error && formMoved.save.field[emptyAt] === mover && !formMoved.save.field[0], "\u6362\u5230\u7A7A\u4F4D\u5E94\u662F\u79FB\u52A8");
  const stay = formMoved.save.field[1];
  const formDown = placeUnit(formMoved.save, "field", emptyAt, null);
  assert(!formDown.error && !formDown.save.field[emptyAt] && formDown.save.field[1] === stay, "\u518D\u70B9\u5DF2\u4E0A\u9635\u4EBA\u7269\u5E94\u53EF\u4E0B\u9635");
  const formSwap = placeUnit(formDown.save, "field", 1, mover);
  assert(!formSwap.error && formSwap.save.field[1] === mover && !formSwap.save.field.includes(stay), "\u70B9\u4E0B\u65B9\u672A\u4E0A\u9635\u7684\u4EBA\u5E94\u66F4\u6362\u8BE5\u7AD9\u4F4D");
  console.log("smoke-ok", {
    result: end.result,
    rounds: end.round,
    logs: end.log.length,
    guide: settled.save.guideStep,
    granted: settled.granted,
    giftHole: giftPlan.hole,
    confirmDelta: Math.round(confirmPlan.scrollDelta),
    extra: isExtraReady()
  });
});
