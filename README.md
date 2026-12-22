# Aaron Su, portfolio

Next.js, TypeScript, Tailwind, Motion, Lenis and Lucide.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## Changing things

| To change | Edit |
| --- | --- |
| Projects and case studies | `content/projects.ts` |
| Skills in the connected nodes graphic | `content/skills.ts` |
| Name, links, resume | `content/site.ts` |
| Headline, photo and the tiles beside it | `content/hero.ts` |
| Timeline | `content/now.ts` |
| Licenses | `content/credentials.ts` |
| About, tools, contact | `content/about.ts` |
| QR code words (it points at the LinkedIn link in `site.ts`) | `content/qr.ts` |
| Colours, light and dark | the top of `app/globals.css` |

### Your photo

Put a square image in `public` and set `hero.photo` in `content/hero.ts` to its path, like `"/me.jpg"`.

### A third project

1. Put its icon and screenshots in `public/projects`.
2. Copy a block in `content/projects.ts` and change the words.
3. Give it a hub in `content/skills.ts`: a free spot in the graphic and the skills it uses.

The tile, case study, dock icon and graphic all pick it up. A third tile takes the full width.
`art.images` can be an empty list, in which case the icon is shown on its own.

### Still missing

Nothing unfinished shows on the page. These appear once you fill them in:

- Your photo: `photo` in `content/hero.ts`
- Status or year of each license: `status` in `content/credentials.ts`
- Tally's next step and link: `next` and `links` in `content/projects.ts`

Not sure about something yet? Write it as `[PLACEHOLDER: ...]` and it is highlighted on the page.

## Deploying

Runs on Vercel's free plan with no settings or environment variables. `vercel.json` sets the framework,
because this project used to be a Vite app.
