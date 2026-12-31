# Leelen Nyuysoni Asheri — Portfolio

A responsive personal engineering portfolio built with Angular 22, standalone components, TypeScript, and CSS. Its visual identity uses midnight navy, cobalt blue, warm ivory, editorial typography, and original CSS project studies rather than fabricated product screenshots.

The floating portfolio guide accepts visitor questions and responds from a small set of portfolio facts in the browser. It does not use a remote AI service or send/store visitor messages.

An ambient field of cobalt particles bends away from the mouse, then springs back behind the interface. It is hidden on touch devices and when reduced motion is enabled.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200/`. The page reloads when source files change.

## Build

```bash
npm run build
```

Production output is written to `dist/leelen-portfolio/browser/`.

## Deploy

Build with `npm run build`, then publish the contents of `dist/leelen-portfolio/browser/` to a static web host such as Vercel, Netlify, or GitHub Pages. Configure the host to serve `index.html` as the fallback for unknown routes.

## Before publishing

- The confirmed email address is included in the contact section and the CV PDF at `public/Leelen-Nyuysoni-Asheri-CV.pdf`.
- The palette-matched LeeDev logo is available as `public/LeeDev-platform.jpg` and is used in the header, footer, portfolio guide and social preview.
- `public/favicon.svg` and `public/sitemap.xml` are included; update `sitemap.xml` if the domain changes.
- The DreamLeague repository is not public, so the project links only to its live demo. ReKollect's former Vercel URL now returns 404, so only its GitHub repository is linked.
- J-Store is presented as a pre-launch marketplace with a live preview, not a launched production product.
- Project preview artwork is illustrative, not a screenshot of the live products. Replace with real screenshots when available.
