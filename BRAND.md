# Vortex house style

One look for every Vortex product (Kestrel first). Calm, white and precise, built for banks and large companies. If a page doesn't follow this, it doesn't look like Vortex.

## Logo

The Kestrel mark is a K monogram in an evergreen tile (9px corner radius on a 32px tile). The upper arm sweeps like a kestrel's wing; the lower leg is brass. Next to it, the word "Kestrel" in Geist semibold with tight letter spacing. Files: `src/components/terminal/kestrel-mark.tsx` and `public/favicon.svg`.

## Colour (60 / 30 / 10)

| Role | Share | Colour | Use |
| --- | --- | --- | --- |
| White (dominant) | 60% | `#FFFFFF` page and cards, `#F3F5F2` soft panels | Backgrounds |
| Evergreen and ink (secondary) | 30% | `#0E3A2C` main buttons, active tab, dark band; `#111412` text; `#5A635E` muted text; `#E3E7E2` borders | Brand, text, lines |
| Brass (accent) | 10% | `#B4852C` (on dark: `#D9A94A`); `#8E6420` when used as text | The logo leg, small labels, one highlight per view |

Charts use this fixed order (checked for colour blindness): brass `#B0812F`, plum `#7A3E8C`, green `#1F8F64`.

Status colours, only to show meaning and always with a word next to them: good `#1F8F64`, watch `#A8701B`, risk `#B4473A`.

No blue anywhere.

## Type

Geist for everything, self-hosted. Headlines are semibold with tight letter spacing (about -0.04em at large sizes). Numbers use tabular figures. No second display font, no monospace labels.

## Shapes and spacing

- Corners: product frames 22px, cards 16px, inputs 14px, buttons and chips fully rounded.
- Cards: white, 1px border, very soft shadow.
- Sections are 80–96px apart on desktop. Side-by-side boxes must end at the same height; if one side is longer, make the shorter side sticky or move content so they balance.

## Phones

Design the phone layout on its own; never shrink the laptop layout to fit.
- One top bar: logo on the left, a menu button on the right. The menu opens a full-screen list of pages with large type.
- Page edges 20px, card padding 20px. Headlines 34 to 42px.
- Forms stack: full-width input, then a full-width button. Inputs use 16px text so phones don't zoom.
- Rows of options scroll sideways from edge to edge instead of being cut off.
- Tables become one card per row.
- Decorative frames (browser windows, waveforms) are hidden on phones.
- When results sit below controls, a small results bar stays pinned to the bottom of the screen.

## Not allowed

Moving or shader backgrounds, glowing or animated borders, glass or blur, gradient text, scrolling ticker rows, emoji icons, scroll-triggered fade-ins on every section, all-caps eyebrow labels, arrows appended to button text.

Tokens live in `src/styles.css` (`:root` and the "Vortex house style" block).
