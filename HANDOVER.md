
## Chat B · text pass (v0.62, cozy.css only)
- Asked: "all text aligned, no overlap, good contrast and not blurred". Swept every tab, the map, battle and my own screens at 360×740 and 892×412 (gamelab textsweep.py + textcheck.js; text cut with "…" inside a clipping box no longer counts as overlap).
- Fixes, all appended at the end of cozy.css (wrapping, no restructure):
  - Skill tree crossroads notes (small.req): 9px at 4.4:1 → 10.5px at full opacity.
  - Branch headers (Guardian / Berserker / Weapon Master): 10.5px, one line, equal height, so the first row of nodes lines up (Weapon Master used to wrap and push its column down).
  - Class ladder tiers 11px; bottom-bar badge 10.5px; bag counts/▲ 11px, E 10.5px; map HUD counts and Dash 11px; battle turn-order % 10.5px (bar 15px tall, text fits with 4px either side).
- Left alone, for the TCG owner: card thumbnails in the binder are the full card scaled to 0.46, so their names, LV, stats, Weak and Seal read at 6.5–10px, and "Weak: Sword" can touch the Seal ribbon. The c2hp contrast reading is a false alarm (its dark backing is a sibling element).
