#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Hearing 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 244)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (203, 213, 222)
NAVY = (31, 58, 95)
NAVY_2 = (47, 85, 128)
RUST = (154, 63, 34)
GREEN = (43, 90, 69)
TRACK = (224, 231, 238)
CREAM = (240, 245, 250)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Hearing">\n'
    '<rect width="64" height="64" rx="13" fill="#1f3a5f"/>\n'
    '<rect x="14" y="12" width="30" height="40" rx="4" fill="#f0f5fa"/>\n'
    '<path d="M20 21h18M20 27h18M20 33h12" stroke="#1f3a5f" stroke-width="2.4" stroke-linecap="round"/>\n'
    '<circle cx="45" cy="45" r="12" fill="#9a3f22"/>\n'
    '<path d="M39.5 45.2l3.6 3.6 7-7.2" stroke="#f0f5fa" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def page(d, s, cx, cy, paper, ink):
    """처분서 한 장 — s 배율, (cx, cy) 중심."""
    w, h = 30 * s, 40 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(4 * s)), fill=paper)
    for i, ln in enumerate((18, 18, 12)):
        y = cy - 11 * s + i * 7 * s
        d.line([cx - 11 * s, y, cx - 11 * s + ln * s, y], fill=ink, width=max(1, int(2.2 * s)))


def check_seal(d, s, cx, cy, fill, paper):
    """확인 표식 — 붉은 원과 체크."""
    r = 11 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.line([cx - 4.4 * s, cy + 0.4 * s, cx - 1.2 * s, cy + 3.6 * s], fill=paper, width=max(1, int(2.6 * s)), joint="curve")
    d.line([cx - 1.2 * s, cy + 3.6 * s, cx + 4.6 * s, cy - 3.6 * s], fill=paper, width=max(1, int(2.6 * s)), joint="curve")


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        page(d, s * 0.92, 29 * s, 31 * s, CREAM, NAVY)
        check_seal(d, s * 0.95, 45 * s, 45 * s, RUST, CREAM)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(228, 233, 238), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(228, 233, 238), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    page(d, 1.3, 88, 80, CREAM, NAVY)
    check_seal(d, 1.2, 106, 98, RUST, CREAM)
    d.text((136, 50), "Hearing", font=serif_b(40), fill=INK)
    d.text((138, 106), "행정처분 절차 판정 · decision procedure", font=sans(17), fill=MUT)

    d.text((64, 172), "이 처분,", font=serif_b(52), fill=INK)
    d.text((64, 238), "말할 기회를 줬나", font=serif_b(52), fill=INK)
    d.text((64, 334), "사전통지·의견청취·이유·불복 안내를", font=sans(21), fill=INK2)
    d.text((64, 370), "여덟 신호로 처분마다 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛시청 2026년 11월 처분 대장", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(246, 229, 222), outline=RUST, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=RUST)
    d.text((866, 190), "70.6", font=serif_b(50), fill=NAVY)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("처분 식별", 0.84), ("사전통지", 0.54), ("의견청취", 0.73), ("이유 제시", 0.59),
            ("처분 방식", 0.83), ("불복 안내", 0.75), ("처분기준", 0.75), ("집행·기록", 0.75)]
    y = 292
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = RUST if ratio < 0.7 else (GREEN if ratio >= 0.9 else (96, 112, 128))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 23
    d.text((770, 482), "처분 12건 · 지적 16건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/hearing · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
