# Sixth Gear Sports

Public marketing site for Sixth Gear Sports, the digital game program for high school athletics.

Live at [https://sixthgearsports.com](https://sixthgearsports.com). A sample game program is at [/demo](https://sixthgearsports.com/demo). Deployed on Vercel. No environment variables.

```bash
npm install
npm run build
```

The static export is written to `out/`.

## Sample admin demo

`/demo/admin` is a front-end-only sample of the school and sponsor admin side, for demos. It uses fictional data, a fixed demo date (Sep 18, 2026) and a role switcher instead of log-ins. Changes are kept only in the browser's localStorage, and the "Reset demo" button clears them. There is no backend, and every name and dollar amount is a sample. It is noindexed and reached from a link at the bottom of `/demo`.

`/demo/admin/prospects` is the seeded sponsor-prospecting screen for the same demo. It plots about 25 fictional businesses around a fictional Riverside High pin on a self-contained SVG map. There are no Places, map, or other paid API calls. Boosters and Cheer can work unclaimed rows and their own rows; the school view is read-only and vets onboarded prospects in the sponsor queue.
