# Sixth Gear Sports

Public marketing site for [sixthgearsports.com](https://sixthgearsports.com). Static Next.js export. No backend and no environment variables.

## Build

```bash
npm install
npm run build
```

The static site is written to `out/`.

On Vercel, the framework preset is Next.js. The build command is `npm run build` (or `next build`). Because `output: "export"` is set, Vercel serves the exported site. Do not add environment variables.

Attach only the apex domain `sixthgearsports.com` (and `www`, which redirects to the apex). Leave `baycut.sixthgearsports.com` and `squares.sixthgearsports.com` on their existing projects.
