# Vortex house style

One look for every Vortex product (Kestrel first). Calm, light and quiet, built for banks and large companies. If a page doesn't follow this, it doesn't look like Vortex.

## Colour (60 / 30 / 10)

| Role | Share | Colour | Use |
| --- | --- | --- | --- |
| Warm white (dominant) | 60% | `#FAF8F4` page, `#FFFFFF` cards | Backgrounds and cards |
| Ink (secondary) | 30% | `#17181B` text and main buttons, `#66635C` muted text, `#E6E1D7` borders | Text, buttons, lines |
| Bronze (accent) | 10% | `#9A6B22` | Small labels, one highlighted word, key figures |

Charts use this fixed order (checked for colour blindness): bronze `#B0812F`, plum `#7A3E8C`, green `#1F8F64`.

Status colours, used only to show meaning, always with a word next to them:

- Good: `#1F8F64`
- Watch: `#A8701B`
- Risk: `#B4473A`

No blue anywhere.

## Type

- **Instrument Serif** for large headlines and big figures.
- **Inter** for everything else, including numbers (tabular figures).

## Shapes

- Cards: white, 1px border, 20px rounded corners, a very soft shadow.
- Buttons: fully rounded pills. Primary is ink with white text, one per screen. Secondary is white with a border.

## Not allowed

Moving or shader backgrounds, glowing or animated borders, glass or blur, gradient text, scrolling ticker rows, emoji icons. Motion is limited to short fades and charts growing into place.

Tokens live in `src/styles.css` (`:root` and the "Vortex house style" block).
