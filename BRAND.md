# Vortex house style

One look for every Vortex product (Kestrel Terminal first). If a page doesn't follow this, it doesn't look like Vortex.

## Colour (60 / 30 / 10)

| Role | Share | Colour | Use |
| --- | --- | --- | --- |
| Navy (dominant) | 60% | `#0C1322` | Page background |
| Ivory and slate (secondary) | 30% | `#EDE8DE` text, `#121A2B` cards, `#172034` raised cards | Text, cards, panels |
| Gold (accent) | 10% | `#C9A45A` | Main buttons, active tab, key numbers only |

Status colours, used only to show meaning:

- Good: `#63B394`
- Watch: `#D8AB62`
- Risk: `#D4746B`
- Info and charts: `#86ABD4`
- Muted text: `#9AA2B2`

## Type

- **Inter** for headings and body text. Headings are semibold with slightly tight letter spacing.
- **JetBrains Mono** for numbers, labels and codes.

## Surfaces

- Solid cards: 1px hairline border (`rgba(255,255,255,.08)`), 10px corner radius, very soft shadow.
- Not allowed: glass or blur, glows, gradient text, gradient blobs, animated backgrounds, emoji icons, scrolling tickers.

## Buttons

- **Primary:** solid gold with navy text. Use one per screen.
- **Secondary:** outline with ivory text.

Tokens live in `src/styles.css` (`:root` and the "Vortex house style" block).
