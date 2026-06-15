# Daily Deck

A mobile-friendly web app that serves **10 fresh questions every day** across 8 themed packs. Great for parties, road trips, dinners, or deepening conversations.

## Packs

| Pack | Vibe |
| --- | --- |
| ⚖️ Would You Rather | Playful choices and fun debates |
| 🔮 Deep Talks | Get vulnerable and go deeper |
| 🌶️ Spicy | Turn up the heat! |
| 😡 Ragebait | Try not to crash out |
| 🔥 Hot Takes | Defend your most controversial opinions |
| 🤪 Silly Dares | Just a little unhinged |
| 👉 Who's Most Likely To | Call them out |
| 📸 Memory Lane | Relive the best moments |

## How the "daily" part works

- Each pack holds a bank of questions. Every day, the app deterministically selects **10** of them.
- Selection is seeded by the calendar date, so **everyone sees the same 10 questions for a given pack on a given day**, with no backend required.
- The set **rotates each day** and won't repeat until the bank cycles through, then reshuffles.
- The deck **resets at local midnight**. Per-pack progress for the current day is saved in `localStorage`.

See `src/lib/daily.ts` for the seeded shuffle (FNV-1a hash + mulberry32 PRNG + Fisher–Yates).

## Tech

- React + TypeScript + Vite
- No backend, no dependencies beyond React — fully static, deployable anywhere (Vercel, Netlify, GitHub Pages, etc.)

## Develop

```bash
npm install
npm run dev      # start dev server
npm run lint     # eslint
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Add or edit questions

All content lives in `src/data/packs.ts`. Add strings to any pack's `questions` array (keep at least 10 per pack). Bumping each bank to a multiple of 10 keeps daily rotation perfectly even.
