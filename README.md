# Aaron Su, portfolio

My portfolio site. It shows two projects I built, Nota and Tally, plus my skills, licenses and resume.

**[See it live](https://aaron-portfolio-111.vercel.app)**

## Built with

Next.js, React, TypeScript, Tailwind, Motion, Lenis and Lucide.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## Where things are

| To change | Edit |
| --- | --- |
| Projects and case studies | `content/projects.ts` |
| Skills in the connected nodes graphic | `content/skills.ts` |
| Name, links, resume | `content/site.ts` |
| Headline, photo and the tiles beside it | `content/hero.ts` |
| Timeline | `content/now.ts` |
| Licenses | `content/credentials.ts` |
| About, tools, contact | `content/about.ts` |
| QR code words | `content/qr.ts` |
| Colours, light and dark | the top of `app/globals.css` |

The design plan is in [DESIGN.md](DESIGN.md).

## Deploying

Runs on Vercel's free plan with no settings or environment variables.
