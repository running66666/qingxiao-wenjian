#!/usr/bin/env python3
"""Compress locked prototype art into the minigame asset pack. Do not invent new art."""
from __future__ import annotations

import json
import os
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path("/workspace/qingxiao-wenjian-minigame")
PUB = Path("/workspace/qingxiao-wenjian/public")
OUT = ROOT / "assets"
IMG = OUT / "img"
AUD = OUT / "audio"
MANIFEST = OUT / "manifest.json"

JPEG_BG = 72
JPEG_THUMB = 78
MAX_BG_W = 540
THUMB_W = 180


def ensure(path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def almost_opaque(im: Image.Image, threshold: int = 250) -> bool:
    if im.mode != "RGBA":
        return True
    mn, mx = im.getchannel("A").getextrema()
    return mn >= threshold


def resize_to_width(im: Image.Image, max_w: int) -> Image.Image:
    if max_w and im.width > max_w:
        h = max(1, round(im.height * max_w / im.width))
        return im.resize((max_w, h), Image.Resampling.LANCZOS)
    return im


def trim_alpha(im: Image.Image, pad: int = 1) -> tuple[Image.Image, tuple[int, int, int, int]]:
    """Return cropped image and crop box in original pixel coords (x, y, w, h)."""
    if im.mode != "RGBA":
        return im, (0, 0, im.width, im.height)
    alpha = im.getchannel("A")
    bbox = alpha.getbbox()
    if not bbox:
        return im, (0, 0, im.width, im.height)
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(im.width, r + pad)
    b = min(im.height, b + pad)
    return im.crop((l, t, r, b)), (l, t, r - l, b - t)


def save_jpeg(im: Image.Image, dest: Path, quality: int, max_w: int | None) -> None:
    ensure(dest)
    if im.mode == "RGBA":
        bg = Image.new("RGB", im.size, (14, 10, 6))
        bg.paste(im, mask=im.split()[-1])
        im = bg
    elif im.mode != "RGB":
        im = im.convert("RGB")
    if max_w:
        im = resize_to_width(im, max_w)
    im.save(dest, "JPEG", quality=quality, optimize=True, progressive=True)


def save_png(im: Image.Image, dest: Path, colors: int = 128, max_w: int | None = None) -> None:
    ensure(dest)
    if max_w:
        im = resize_to_width(im, max_w)
    if im.mode != "RGBA":
        im = im.convert("RGBA")
    try:
        quantized = im.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        quantized.save(dest, "PNG", optimize=True)
    except Exception:
        im.save(dest, "PNG", optimize=True)


def copy_audio(src: Path, dest: Path) -> dict:
    ensure(dest)
    shutil.copy2(src, dest)
    return {"src": str(dest.relative_to(ROOT)).replace("\\", "/"), "bytes": dest.stat().st_size}


def add_image(manifest: dict, key: str, dest: Path, box: tuple[int, int, int, int], native: tuple[int, int], kind: str) -> None:
    manifest[key] = {
        "src": str(dest.relative_to(ROOT)).replace("\\", "/"),
        "x": box[0],
        "y": box[1],
        "w": box[2],
        "h": box[3],
        "nativeW": native[0],
        "nativeH": native[1],
        "kind": kind,
        "bytes": dest.stat().st_size,
    }


def process_bg(manifest: dict, key: str, src: Path, dest: Path, max_w: int = MAX_BG_W, quality: int = JPEG_BG) -> None:
    im = Image.open(src)
    box = (0, 0, im.width, im.height)
    if almost_opaque(im):
        save_jpeg(im, dest, quality, max_w)
        kind = "jpeg"
    else:
        # Keep PNG, maybe slightly downscale
        save_png(im.convert("RGBA"), dest.with_suffix(".png"), colors=160, max_w=max_w)
        dest = dest.with_suffix(".png")
        kind = "png"
    out = Image.open(dest)
    add_image(manifest, key, dest, box, (out.width, out.height), kind)


def process_overlay(manifest: dict, key: str, src: Path, dest: Path, colors: int = 96, max_w: int | None = None) -> None:
    im = Image.open(src).convert("RGBA")
    cropped, box = trim_alpha(im)
    save_png(cropped, dest, colors=colors, max_w=max_w)
    out = Image.open(dest)
    add_image(manifest, key, dest, box, (out.width, out.height), "png")


def main() -> None:
    if IMG.exists():
        shutil.rmtree(IMG)
    if AUD.exists():
        shutil.rmtree(AUD)
    IMG.mkdir(parents=True)
    AUD.mkdir(parents=True)
    manifest: dict = {}

    # --- Home ---
    home = PUB / "art/approved/home-no-dup-buttons-r1"
    process_bg(manifest, "home-bg", home / "layers/00-home-bg-no-dup-buttons-r3.png", IMG / "home/bg.jpg", 540, 70)
    overlays = {
        "home-frame-cangku": home / "layers/10-btn-round-frame-cangku-720.png",
        "home-frame-shezhi": home / "layers/10-btn-round-frame-shezhi-720.png",
        "home-icon-cangku": home / "layers/20-icon-cangku-720.png",
        "home-icon-shezhi": home / "layers/20-icon-shezhi-720.png",
        "home-text-cangku": home / "typography/layers/text-cangku-720.png",
        "home-text-shezhi": home / "typography/layers/text-shezhi-720.png",
        "home-paiqian-open": home / "typography/layers/text-entry-paiqian-open-720.png",
        "home-paiqian-locked": home / "typography/layers/text-entry-paiqian-locked-720.png",
        "home-zhangmen-open": home / "typography/layers/text-entry-zhangmen-open-720.png",
        "home-zhangmen-locked": home / "typography/layers/text-entry-zhangmen-locked-720.png",
        "home-dispatch-dot": home / "layers/40-state-dispatch-red-dot-720.png",
    }
    for key, src in overlays.items():
        process_overlay(manifest, key, src, IMG / f"home/{key}.png", colors=64)

    idle = PUB / "art/approved/home-idle-claim-r5"
    process_bg(manifest, "idle-board", idle / "board-empty-r5.png", IMG / "home/idle-board.jpg", 688, 78)
    # force box to official placement
    manifest["idle-board"]["x"] = 16
    manifest["idle-board"]["y"] = 712
    manifest["idle-board"]["w"] = 688
    manifest["idle-board"]["h"] = 276
    process_overlay(manifest, "idle-title", idle / "text-guaji-xiulian-gold-44.png", IMG / "home/idle-title.png")
    manifest["idle-title"].update({"x": 268, "y": 729, "w": 182, "h": 44})
    process_overlay(manifest, "idle-fill", idle / "trough-fill-gold.png", IMG / "home/idle-fill.png", colors=32, max_w=541)
    manifest["idle-fill"].update({"x": 89, "y": 809, "w": 541, "h": 29})
    process_overlay(manifest, "idle-lingqu", idle / "text-lingqu-gold.png", IMG / "home/idle-lingqu.png")
    manifest["idle-lingqu"].update({"x": 309, "y": 881, "w": 102, "h": 44})
    process_overlay(manifest, "idle-zanwu", idle / "text-zanwu-gold.png", IMG / "home/idle-zanwu.png")
    manifest["idle-zanwu"].update({"x": 273, "y": 881, "w": 173, "h": 44})

    gift = PUB / "art/approved/home-founding-gift-placement-r1"
    process_overlay(manifest, "gift-mask", gift / "layers/05-mask-above-tabbar-720.png", IMG / "home/gift-mask.png", colors=16, max_w=540)
    process_overlay(manifest, "gift-panel", gift / "layers/10-gift-panel-720.png", IMG / "home/gift-panel.png", colors=96, max_w=540)
    process_overlay(manifest, "gift-button", gift / "layers/20-gift-button-720.png", IMG / "home/gift-button.png", colors=64)
    process_overlay(manifest, "gift-title", gift / "typography/layers/720-title.png", IMG / "home/gift-title.png")
    process_overlay(manifest, "gift-rewards", gift / "typography/layers/720-rewards-fixture.png", IMG / "home/gift-rewards.png")
    process_overlay(manifest, "gift-button-label", gift / "typography/layers/720-button.png", IMG / "home/gift-button-label.png")

    # Resource icons
    icons = {
        "res-stones": PUB / "art/ui/kit/icons/resources/home-res-1-lingshi.png",
        "res-cultivation": PUB / "art/ui/kit/icons/resources/xiwei.png",
        "res-scrolls": PUB / "art/ui/kit/icons/resources/home-res-3-scroll.png",
        "res-pills": PUB / "art/ui/kit/icons/resources/home-res-4-beast.png",
        "res-tokens": PUB / "art/ui/kit/icons/resources/home-res-5-token.png",
        "res-points": PUB / "art/ui/kit/icons/resources/home-res-6-jade.png",
    }
    for key, src in icons.items():
        process_overlay(manifest, key, src, IMG / f"home/{key}.png", colors=64, max_w=64)

    # Tab bar
    tab = PUB / "art/approved/tabbar-r1"
    process_overlay(manifest, "tabbar-bg", tab / "components/tabbar-bg.png", IMG / "tabbar/bg.png", colors=64)
    manifest["tabbar-bg"].update({"x": 0, "y": 1165, "w": 720, "h": 115})
    process_overlay(manifest, "tab-shell-idle", tab / "components/tab-shell-idle.png", IMG / "tabbar/shell-idle.png", colors=32)
    process_overlay(manifest, "tab-shell-selected", tab / "components/tab-shell-selected.png", IMG / "tabbar/shell-selected.png", colors=32)
    for name in ("home", "disciples", "beasts", "formation", "arena"):
        for state in ("idle", "selected"):
            src = tab / f"typography/layers/text-{name}-{state}.png"
            if src.exists():
                process_overlay(manifest, f"tab-text-{name}-{state}", src, IMG / f"tabbar/text-{name}-{state}.png", colors=16)

    # Onboarding
    onboard = PUB / "art/approved/onboarding-kit-r2"
    process_overlay(manifest, "boot-ornament", onboard / "derived/00-loading-landscape.png", IMG / "onboard/ornament.png", colors=96)
    process_overlay(manifest, "modal-shell", onboard / "components/modal-shell-compact-empty.png", IMG / "onboard/modal-shell.png", colors=80, max_w=520)
    process_overlay(manifest, "modal-button", onboard / "components/button-primary-empty.png", IMG / "onboard/button.png", colors=48, max_w=280)
    process_overlay(manifest, "coach-plaque", onboard / "components/plaque-bond-help-empty.png", IMG / "onboard/coach.png", colors=64, max_w=400)
    pointer = onboard / "components/pointer-old-gold.png"
    if pointer.exists():
        process_overlay(manifest, "coach-pointer", pointer, IMG / "onboard/pointer.png", colors=48, max_w=160)

    # Formation
    process_bg(
        manifest,
        "formation-cabinet",
        PUB / "art/approved/formation-cabinet-spacing-r6/layers/board-empty-cabinet.png",
        IMG / "formation/cabinet.jpg",
        540,
        70,
    )
    process_overlay(
        manifest,
        "formation-title",
        PUB / "art/approved/formation-cabinet-spacing-r6/layers/type-title-buzhen.png",
        IMG / "formation/title.png",
    )
    aux = PUB / "art/approved/formation-layering-r5/backgrounds/formation-aux-wood-filled.png"
    process_bg(manifest, "formation-aux", aux, IMG / "formation/aux.jpg", 540, 70)
    manifest["formation-aux"].update({"x": 0, "y": 1280, "w": 720, "h": 1456})

    # Battle
    process_bg(
        manifest,
        "battle-page",
        PUB / "art/approved/battle-page-original-r1/slot-alignment-r1/layers/page-original-fixed.png",
        IMG / "battle/page.jpg",
        540,
        70,
    )
    process_overlay(
        manifest,
        "battle-speed-on",
        PUB / "art/approved/battle-page-original-r1/plaque-speed-selected.png",
        IMG / "battle/speed-on.png",
        colors=48,
    )
    process_overlay(
        manifest,
        "battle-speed-off",
        PUB / "art/approved/battle-page-original-r1/plaque-speed-unselected.png",
        IMG / "battle/speed-off.png",
        colors=48,
    )
    process_overlay(
        manifest,
        "battle-footer-on",
        PUB / "art/approved/battle-page-original-r1/plaque-footer-selected.png",
        IMG / "battle/footer-on.png",
        colors=48,
    )
    process_overlay(
        manifest,
        "battle-footer-off",
        PUB / "art/approved/battle-page-original-r1/plaque-footer-unselected.png",
        IMG / "battle/footer-off.png",
        colors=48,
    )
    hp = PUB / "art/approved/battle-page-original-r1/slot-alignment-r1/components/bar-hp-full.png"
    sh = PUB / "art/approved/battle-page-original-r1/slot-alignment-r1/components/bar-shield-full.png"
    if hp.exists():
        process_overlay(manifest, "battle-hp", hp, IMG / "battle/hp.png", colors=32, max_w=200)
    if sh.exists():
        process_overlay(manifest, "battle-shield", sh, IMG / "battle/shield.png", colors=32, max_w=200)
    process_overlay(
        manifest,
        "battle-log",
        PUB / "art/approved/battle-page-original-r1/log-expanded-empty.png",
        IMG / "battle/log.png",
        colors=80,
        max_w=540,
    )
    manifest["battle-log"].update({"x": 40, "y": 754, "w": 640, "h": 360})

    # Trial / settle
    process_bg(manifest, "trial-chapters", PUB / "art/ui/complete/trial-chapters-bg.png", IMG / "trial/chapters.jpg", 540, 70)
    process_bg(manifest, "trial-stages", PUB / "art/ui/complete/trial-stages-bg.png", IMG / "trial/stages.jpg", 540, 70)
    process_bg(manifest, "trial-settle", PUB / "art/ui/complete/trial-settle-bg.png", IMG / "trial/settle.jpg", 540, 70)
    process_bg(manifest, "stage-row-idle", PUB / "art/approved/trial-stages-r1/stage-row-idle.png", IMG / "trial/row-idle.jpg", 672, 72)
    process_bg(manifest, "stage-row-selected", PUB / "art/approved/trial-stages-r1/stage-row-selected.png", IMG / "trial/row-selected.jpg", 672, 72)
    back = PUB / "art/approved/settle-trial/btn-back-settle-0d4b9d82.png"
    if back.exists():
        process_overlay(manifest, "btn-back", back, IMG / "trial/btn-back.png", colors=48, max_w=200)

    # Disciple list (r3 approved art, compressed)
    dlist = PUB / "art/approved/disciple-list-r3/layers"
    process_bg(manifest, "disciple-list-bg", dlist / "00-bg-complete.png", IMG / "disciples/bg.jpg", 540, 72)
    process_overlay(manifest, "disciple-list-header", dlist / "06-header-shells-fixed.png", IMG / "disciples/disciple-list-header.png", colors=80)
    process_overlay(manifest, "disciple-list-header-type", dlist / "30-type-header-fixed.png", IMG / "disciples/disciple-list-header-type.png", colors=48)
    process_overlay(manifest, "disciple-row-empty", dlist / "10-row-empty.png", IMG / "disciples/row-empty.png", colors=96)
    process_overlay(manifest, "disciple-badge-empty", dlist / "15-badge-empty.png", IMG / "disciples/badge-empty.png", colors=32)

    # Thumbs
    thumb_map = {
        "qingzhang-quan": PUB / "art/approved/wenling/qingzhangquan/qingzhangquan-thumb-cbd10a7e.png",
        "ling-qingqiu": PUB / "art/thumbs/ling.jpg",
        "shen-wuya": PUB / "art/thumbs/shen.jpg",
        "tie-wushuang": PUB / "art/thumbs/tie.jpg",
        "huo-lieshan": PUB / "art/thumbs/huo.jpg",
        "su-wanqing": PUB / "art/thumbs/su.jpg",
        "bai-lu": PUB / "art/thumbs/bai.jpg",
        "ye-wuhen": PUB / "art/thumbs/ye.jpg",
        "liu-anxiang": PUB / "art/thumbs/liu.jpg",
        "gu-changkong": PUB / "art/thumbs/gu.jpg",
        "xie-shuangbai": PUB / "art/thumbs/xie.jpg",
        "qi-zhanguan": PUB / "art/thumbs/qi.jpg",
        "wei-hongzhuang": PUB / "art/thumbs/wei.jpg",
        "wen-jian": PUB / "art/thumbs/wen.jpg",
        "ji-qingluo": PUB / "art/thumbs/ji.jpg",
        "lu-wusheng": PUB / "art/thumbs/lu.jpg",
        "yan-chuanyang": PUB / "art/thumbs/yan.jpg",
        "pojun-jinni": PUB / "art/thumbs/jinni.jpg",
        "qingwu-linglu": PUB / "art/thumbs/deer.jpg",
        "xuan-shui-jiao": PUB / "art/thumbs/jiao.jpg",
        "chiyan-luan": PUB / "art/thumbs/luan.jpg",
        "zhenyue-xuangui": PUB / "art/thumbs/gui.jpg",
        "shijin-diao": PUB / "art/thumbs/diao.jpg",
        "zhanjin-xi": PUB / "art/thumbs/jinxi.jpg",
        "jinxian-xie": PUB / "art/thumbs/jinxie.jpg",
        "cangteng-mang": PUB / "art/thumbs/mang.jpg",
        "cuiyu-yuan": PUB / "art/thumbs/yuan.jpg",
        "guchun-xiong": PUB / "art/thumbs/xiong.jpg",
        "hantan-li": PUB / "art/thumbs/liyu.jpg",
        "chaosheng-ao": PUB / "art/thumbs/ao.jpg",
        "shuangpo-hu": PUB / "art/thumbs/shuanghu.jpg",
        "fentian-hu": PUB / "art/thumbs/fenghu.jpg",
        "rongyan-niu": PUB / "art/thumbs/rongniu.jpg",
        "danhuo-ya": PUB / "art/thumbs/huya.jpg",
        "zhenshan-shishi": PUB / "art/thumbs/shishi.jpg",
        "chensha-e": PUB / "art/thumbs/e.jpg",
        "zheyan-xiang": PUB / "art/thumbs/xiang.jpg",
    }
    for unit_id, src in thumb_map.items():
        if not src.exists():
            print("missing thumb", unit_id, src)
            continue
        dest = IMG / f"thumbs/{unit_id}.jpg"
        im = Image.open(src)
        save_jpeg(im, dest, JPEG_THUMB, THUMB_W)
        out = Image.open(dest)
        add_image(manifest, f"thumb-{unit_id}", dest, (0, 0, out.width, out.height), (out.width, out.height), "jpeg")

    # Audio (already small mp3s)
    audio_src = {
        "bgm_home": PUB / "audio/approved/delivery-v2-7da33029/bgm_home.mp3",
        "bgm_battle": PUB / "audio/approved/delivery-v2-7da33029/bgm_battle.mp3",
        "sfx_ui_click": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_ui_click.mp3",
        "sfx_ui_deny": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_ui_deny.mp3",
        "sfx_reward": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_reward.mp3",
        "sfx_victory": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_victory.mp3",
        "sfx_defeat": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_defeat.mp3",
        "sfx_formation_place": PUB / "audio/approved/remaining-sfx-delivery-v2-c710b8a9/sfx_formation_place.mp3",
        "sfx_hit": PUB / "audio/approved/delivery-v2-7da33029/sfx_hit.mp3",
        "sfx_sword_slash": PUB / "audio/approved/delivery-v2-7da33029/sfx_sword_slash.mp3",
    }
    audio_manifest = {}
    for key, src in audio_src.items():
        if not src.exists():
            print("missing audio", key)
            continue
        dest = AUD / f"{key}.mp3"
        audio_manifest[key] = copy_audio(src, dest)
    manifest["__audio"] = audio_manifest

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Size report
    def folder_size(p: Path) -> int:
        return sum(f.stat().st_size for f in p.rglob("*") if f.is_file())

    img_n = folder_size(IMG)
    aud_n = folder_size(AUD)
    print("images_bytes", img_n, "images_mb", round(img_n / 1048576, 3))
    print("audio_bytes", aud_n, "audio_mb", round(aud_n / 1048576, 3))
    print("assets_mb", round((img_n + aud_n) / 1048576, 3))
    print("manifest_entries", len(manifest) - 1)


if __name__ == "__main__":
    main()
