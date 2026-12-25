# ScopeKit website

The website for [ScopeKit](https://github.com/shashwat2048/scopekit), a short rule that makes AI coding agents look for the related bugs nobody reported.

Built with Next.js, React, Tailwind CSS and three.js. All the 3D art is drawn in code.

## Run it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:3000. Use `npm run build` and `npm start` for the production version, and `npm run lint` before you commit.

## Change it

| To change | Edit |
| --- | --- |
| The words on any page | `content/` |
| The YouTube Shorts | `data/shorts.json`, explained in `data/README.md` |
| Titles and descriptions for search engines | `lib/seo.ts` |
| Links to GitHub, Agensi and YouTube | `lib/site.ts` and `content/home.ts` |
| Colours and type | `app/tokens.css`, `app/fonts.ts` and `app/globals.css` |
| The cat, the bug hunt and the other scenes | `components/three/` |

The benchmark figures come from the published ScopeKit session records. To rebuild them:

```sh
node scripts/build-benchmarks.mjs PATH_TO_SCOPEKIT
```

## Put it online

Set `NEXT_PUBLIC_SITE_URL` to the final address, such as `https://example.com`, so that search engines and link previews get the right links. On Vercel the site falls back to the production address by itself.
