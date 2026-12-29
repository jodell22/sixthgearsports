# Sixth Gear Sports design notes

The public marketing site (`/`, `/sponsor`, 404) uses the Sideline tokens, fonts, cards, buttons, and `prefers-color-scheme` dark mode from `app/sideline-marketing.css`, on top of the shared tokens in `app/globals.css`.

## Sideline theme (`/demo`)

Direction C, Sideline, is the demo theme. Tokens are derived at runtime from the school primary and accent in `lib/branding.ts`. Storage stays `sgs-admin-demo:v5`. No new saved settings.

The old navy/gold demo styling is replaced inside `/demo`, including the remaining admin screens.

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

Italic condensed is for headlines, ID-card names, stand names, and big numbers. Buttons, nav, tabs, chips, and body stay upright.

Admin page titles are 48px/800 italic (36px on phones). Section heads are 34px/800 italic (28px on phones).

### Components

Shared Sideline pieces live in `app/demo/sideline.css`: 10 px radius buttons, status chips that keep semantic colors, student-ID cards, tables, drawers, switches, fields, tabs, admin shell, toasts, empty states, and the neutral grey Hidden treatment.

Admin screens use those pieces:
- Overview KPI tiles keep the corner slash. The to-do list is a white panel. Readiness is a white card with status chips.
- Schedule, rosters, concessions, sponsors, prospects, and payouts use Sideline tables, tabs, and chips.
- Concession stand cards are white with a 14px radius and an italic condensed stand name.
- Game Day Info sections are white cards. Hidden fields stay grayed and editable.
- Prospect status filters are pills. Map pin colors stay the status colors.
- Payout totals rows are emphasized. The 70/30 wording stays in Payouts headers and totals only.
- Branding keeps the form, preset swatches, contrast-check wording, and three live preview tiles.
- Redirect fallbacks (`/demo/admin/settings`, `/demo/admin/removals`, `/demo/admin/tiers`) are Sideline text links.

The `-8°` skew stays on the Tonight tag, the VS puck, and the diagonal slash. Buttons are not skewed.

Never themed: gold demo banners, the Sixth Gear Sports logo and wordmark, status chip colors, error/success colors, and sponsor tier marks.

Sponsor tiers use school colors plus a small upright text label. There are no metallic gold, silver, or bronze gradients.

If saved Gold sponsors exceed the cap, the extra records stay in storage. The fan lockup and the admin count both use the cap, and admin lists the over-cap Golds so staff can move them.

Storage stays `sgs-admin-demo:v5`; sponsor tier prices, the Gold cap, and optional descriptions live in that same key.

### Dark mode

`/demo` follows `prefers-color-scheme`. There is no appearance toggle. Demo pages set `color-scheme: light dark`. Dark tokens live in `app/demo/sideline-dark.css` and in the derived values from `lib/branding.ts`. Marketing pages stay on the light navy and gold system.

Dark stage is `#121820`, cards `#1C2430`, text `#F4F6F8`. The hero uses `--brand-hero-dark` (the school primary when white is at least 7:1, otherwise the primary darkened until it is). Matchup tiles and ID-card bodies dim to `#E3DCCB`. The fan hero button uses `--brand-hero-btn`, which stays readable on the hero even when `--brand-button` equals the primary.
