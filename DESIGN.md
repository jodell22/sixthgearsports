# Sixth Gear Sports design notes

The public marketing site (`/`, `/sponsor`, 404) still uses the navy and gold system in `app/globals.css`.

## Sideline theme (`/demo`)

Direction C, Sideline, is the demo theme. Tokens are derived at runtime from the school primary and accent in `lib/branding.ts`. Storage stays `sgs-admin-demo:v5`. No new saved settings.

### Tokens

Existing PR #9 tokens stay: `--brand-primary`, `--brand-accent`, `--on-primary`, `--on-accent`, `--brand-ring-edge`, `--brand-button`, `--on-brand-button`, `--brand-label`.

Contrast rules stay the same:
- On-color is white or ink `#0B1220`, whichever has the higher ratio.
- Save is blocked if neither reaches 4.5:1 on the primary or the button color.
- If the accent is under 3:1 on white, rings get a primary edge and the primary button uses the primary fill. Riverside Hawks gold `#C4A25A` is 2.42:1 on white, so Hawks primary buttons are navy.
- Labels on primary use the accent when it is at least 4.5:1, otherwise the on-primary color.

Sideline adds derived tokens: `--brand-primary-ink`, `--brand-accent-ink`, `--brand-accent-on-light`, `--brand-tint`, `--brand-tint-2`, `--brand-line`, `--brand-edge-strong`, `--brand-hero-muted`, plus fixed `--sl-canvas` `#F3F4F6`, `--sl-card` `#FFFFFF`, `--sl-id-body` `#FBFAF5`.

`--brand-accent-on-light` is the accent darkened until it is at least 4.5:1 on white, `#F3F4F6`, and `#EFECE3`. Eyebrows, sample tags, and tier labels on light surfaces use it. `--brand-primary-ink` is darkened against the same three backgrounds so small text on the canvas stays readable.

### Type

`/demo` self-hosts Barlow Condensed (700, 800, and italics) and Barlow (400–700) from `app/fonts/`, with the OFL 1.1 license files. The marketing site keeps Barlow Condensed and Source Sans 3.

Italic condensed is for headlines, ID-card names, and big numbers. Buttons, nav, tabs, chips, and body stay upright.

### Components

Shared Sideline pieces live in `app/demo/sideline.css`: 10 px radius buttons, status chips that keep semantic colors, student-ID cards, tables, drawers, switches, fields, tabs, admin shell, toasts, empty states, and the neutral grey Hidden treatment.

The `-8°` skew stays on the Tonight tag, the VS puck, and the diagonal slash. Buttons are not skewed.

Never themed: gold demo banners, the Sixth Gear Sports logo and wordmark, status chip colors, and error/success colors.

Sponsor tiers use school colors plus a small upright text label. There are no metallic gold, silver, or bronze gradients.

Old navy/gold demo styling is replaced inside `/demo`. Remaining admin screens continue in the next Sideline PR. Storage stays `sgs-admin-demo:v5`; sponsor tier prices, the Gold cap, and optional descriptions live in that same key.
