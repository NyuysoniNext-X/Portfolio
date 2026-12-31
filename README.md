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

Build with `npm run build`, then publish the contents of `dist/leelen-portfolio/browser/` to a static web host such as Vercel, Netlify, or GitHub Pages. Configure the host to serve `index.html` as the fallback for unknown routes. Add the final public domain before publishing an Open Graph image or sitemap.

## Before publishing

- The confirmed email address is included in the contact section and draft CV.
- The original CV PDF is available at `public/Leelen-Nyuysoni-Asheri-CV.pdf`; the text file remains a lightweight fallback.
- The palette-matched LeeDev logo is available as `public/LeeDev-platform.jpg` and is used in the header, footer and portfolio guide.
- Add verified LinkedIn or other professional profile links if desired.
- The text CV is retained as a lightweight fallback; the primary download is the supplied PDF.
- Add an Open Graph image and sitemap after the deployment domain is known.
- The supplied DreamLeague repository URL currently returns 404; add its corrected public source URL before linking it here.

Project preview artwork is illustrative, not a screenshot of the live products. Project status labels and links should be checked again before deployment.
