# itsjath

Personal site for [Jathniel Ahonsi](https://github.com/Roblemm), built with Astro.

## Stack

- [Astro](https://astro.build), static site generation with selective hydration
- Plain CSS and JavaScript, no framework
- One Vercel function (`api/note.js`) that emails the contact form

## Requirements

- Node.js 22.12+
- npm

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Scripts

| Command                 | Description                    |
| ----------------------- | ------------------------------ |
| `npm run dev`           | Start development server       |
| `npm run build`         | Production build               |
| `npm run preview`       | Preview production build       |
| `npm run check`         | TypeScript + Astro check       |
| `npm run release:check` | Run tests and production build |
| `npm test`              | Run unit tests                 |

## Project structure

```text
src/pages/     # home, business (unlisted), work/company-app, resume-qr, 404
src/layouts/   # shared page shell
src/scripts/   # one script per page, plus shared.js
src/styles/    # one stylesheet per page, plus base.css
api/           # contact form sender, needs RESEND_API_KEY in Vercel
archive/       # old write-ups and pictures, not on the site
```

## Deployment

Configured for [Vercel](https://vercel.com). Push to `main` to deploy, or run `npm run build` locally and serve `dist/`.

## Release workflow

Use `dev` for the evolving portfolio. Push ongoing page experiments, longer case studies, and unfinished polish there so Vercel can keep a preview deployment without changing the public site.

Use `main` for the recruiter-ready production site. Only move finished, honest, public-safe changes to `main`.

Run `npm run release:check` before pushing `main`.

## License

Private, all rights reserved.
