#!/usr/bin/env python3
"""Generate placeholder SVG assets for the SCVK showroom site."""
import os
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(BASE, "assets")
PRODUCTS = os.path.join(ASSETS, "products")
os.makedirs(PRODUCTS, exist_ok=True)

CREAM = "#f6f0e6"
CREAM2 = "#efe6d6"
GOLD = "#c2a46d"
GOLD_DARK = "#9a7a44"
INK = "#2a2320"

BACKDROP = f"""
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <radialGradient id="bg" cx="50%" cy="38%" r="75%">
    <stop offset="0%" stop-color="{CREAM}"/>
    <stop offset="100%" stop-color="{CREAM2}"/>
  </radialGradient>
"""

def ring_glyph(cx=160, cy=150):
    return f"""
    <circle cx="{cx}" cy="{cy}" r="46" fill="none" stroke="{GOLD}" stroke-width="10"/>
    <circle cx="{cx}" cy="{cy}" r="46" fill="none" stroke="{GOLD_DARK}" stroke-width="3" stroke-dasharray="4 10" opacity=".7"/>
    <circle cx="{cx}" cy="{cy}" r="14" fill="{GOLD}" opacity=".55"/>
    <circle cx="{cx+52}" cy="{cy-14}" r="7" fill="{GOLD_DARK}" opacity=".9"/>
    <circle cx="{cx+64}" cy="{cy-2}" r="5" fill="{GOLD}" opacity=".8"/>
"""

def bangle_glyph(cx=160, cy=140):
    return f"""
    <path d="M {cx} {cy-72} a 72 72 0 1 1 -0.1 0" fill="none" stroke="{GOLD}" stroke-width="14" stroke-linecap="round"/>
    <path d="M {cx-10} {cy-64} a 64 64 0 1 1 -0.1 0" fill="none" stroke="{GOLD_DARK}" stroke-width="3" opacity=".65"/>
    <circle cx="{cx}" cy="{cy-72}" r="6" fill="{GOLD_DARK}"/>
    <circle cx="{cx-52}" cy="{cy-50}" r="5" fill="{GOLD}" opacity=".9"/>
    <circle cx="{cx+52}" cy="{cy-50}" r="5" fill="{GOLD}" opacity=".9"/>
"""

def earring_glyph(cx=160, cy=150):
    return f"""
    <line x1="{cx}" y1="{cy-70}" x2="{cx}" y2="{cy-40}" stroke="{GOLD}" stroke-width="4"/>
    <circle cx="{cx}" cy="{cy-70}" r="4" fill="{GOLD_DARK}"/>
    <path d="M {cx} {cy-38} a 26 26 0 1 1 -0.1 0 z" fill="none" stroke="{GOLD}" stroke-width="8"/>
    <circle cx="{cx}" cy="{cy-38}" r="5" fill="{GOLD_DARK}"/>
    <circle cx="{cx-44}" cy="{cy+2}" r="4" fill="{GOLD}" opacity=".7"/>
"""

def anklet_glyph(cx=160, cy=150):
    dots = " ".join(f"<circle cx=\"{x}\" cy=\"0\" r=\"4.5\" fill=\"{GOLD}\"/>" for x in range(-90, 91, 30))
    return f"""
    <g transform="translate({cx},{cy})">
      <path d="M -100 30 q 20 -44 48 -48 q 60 -8 104 60" fill="none" stroke="{GOLD}" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(-40,-14)">{dots}</g>
      <circle cx="62" cy="38" r="9" fill="{GOLD_DARK}" opacity=".9"/>
    </g>
"""

def frame(w, h, glyph, label=None, tall=False):
    gx = w / 2.0
    gy = h / 2.0
    if label:
        gy -= 30
    body = f"""
    <svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{label or 'placeholder image'}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="36%" r="80%">
          <stop offset="0%" stop-color="{CREAM}"/>
          <stop offset="100%" stop-color="{CREAM2}"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <g transform="translate(0 0) scale(1)">{glyph}</g>
    </svg>"""
    # glyph coords were authored for 320x320; rescale for other sizes
    return body

def make(path, w, h, glyph, label):
    gx, gy = w / 2.0, h / 2.0
    if w != 320:
        scale = min(w / 320.0, h / 320.0)
        glyph = f'<g transform="translate({(w - 320*scale)/2} {(h - 320*scale)/2}) scale({scale})">{glyph}</g>'
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="36%" r="80%">
      <stop offset="0%" stop-color="{CREAM}"/>
      <stop offset="100%" stop-color="{CREAM2}"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{GOLD}"/>
      <stop offset="100%" stop-color="{GOLD_DARK}"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  {glyph}
</svg>"""
    with open(path, "w") as f:
        f.write(svg)
    print("wrote", os.path.relpath(path, BASE))

make(os.path.join(ASSETS, "hero.svg"), 1600, 700,
     '<rect width="100%" height="100%" fill="url(#gold)" opacity="0.12"/>'
     '<circle cx="1180" cy="150" r="150" fill="none" stroke="#c2a46d" stroke-width="3" stroke-dasharray="6 12" opacity=".5"/>'
     '<g transform="translate(760 90) scale(1.35)">' + ring_glyph(160, 150) + '</g>'
     '<g transform="translate(250 70) scale(0.55)">' + bangle_glyph(160, 150) + '</g>'
     '<circle cx="1400" cy="520" r="9" fill="#c2a46d" opacity=".5"/>'
     '<circle cx="180" cy="560" r="6" fill="#c2a46d" opacity=".6"/>'
     '<circle cx="1460" cy="330" r="5" fill="#c2a46d" opacity=".5"/>',
     "SCVK hero banner")

make(os.path.join(ASSETS, "collection-gold.svg"), 720, 820,
     '<g transform="translate(110 140) scale(1.55)">' + ring_glyph(160, 150) + '</g>'
     '<g transform="translate(470 620) scale(0.5)">' + earring_glyph(160, 150) + '</g>',
     "Featured gold collection")

make(os.path.join(ASSETS, "collection-rings.svg"), 560, 420,
     '<g transform="translate(120 30) scale(1.1)">' + ring_glyph(160, 150) + '</g>'
     '<circle cx="430" cy="70" r="5" fill="#c2a46d" opacity=".6"/>'
     '<circle cx="470" cy="330" r="7" fill="#c2a46d" opacity=".5"/>',
     "Rings collection")

make(os.path.join(ASSETS, "about-team.svg"), 1400, 800,
     '<rect x="0" y="0" width="100%" height="100%" fill="#efe6d6"/>'
     '<g transform="translate(150 120) scale(1.9)">' + bangle_glyph(160, 150) + '</g>'
     '<g transform="translate(850 180) scale(1.5)">' + anklet_glyph(160, 150) + '</g>'
     '<g transform="translate(1150 420) scale(1.1)">' + earring_glyph(160, 150) + '</g>'
     '<circle cx="1400" cy="120" r="8" fill="#c2a46d" opacity=".5"/>',
     "Store and team")

products = [
    ("anklet-1", anklet_glyph(160, 150), "anklets"),
    ("anklet-2", anklet_glyph(160, 150) + '<g transform="translate(-60 10)">' + anklet_glyph(160, 150) + '</g>', "anklets"),
    ("ring-1", ring_glyph(160, 150), "rings"),
    ("ring-2", ring_glyph(160, 150) + '<circle cx="120" cy="120" r="30" fill="none" stroke="#9a7a44" stroke-width="6"/>', "rings"),
    ("bangle-1", bangle_glyph(160, 150), "bangles"),
    ("bangle-2", bangle_glyph(160, 150) + '<g transform="translate(70 60) scale(0.55)">' + bangle_glyph(160, 150) + '</g>', "bangles"),
    ("earring-1", earring_glyph(160, 150), "earrings"),
    ("earring-2", earring_glyph(160, 150) + '<g transform="translate(70 -20) scale(0.7)">' + earring_glyph(160, 150) + '</g>', "earrings"),
]

for name, glyph, cat in products:
    make(os.path.join(PRODUCTS, f"{name}.svg"), 480, 480, glyph, f"{name} placeholder")

print("Done.")
