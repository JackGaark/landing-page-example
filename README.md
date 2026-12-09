# AI Turning World

A React + TypeScript + Vite editorial atlas, with Three.js and Framer Motion.

## Run

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

The supplied AI Definitions glossary is included as 739 terms. Scroll through five viewport-length movements per term, select a globe marker, use the solar arc, press left/right, or search the complete glossary. The solar course shows five definitions at a time; advancing to another group updates its labels. Definition dialogs contain the source text and attribution.

The globe, textures, cloud shell, atmosphere, orbital geometry and renderers persist throughout the journey. Three synchronized canvases separate rear motifs, Earth, and foreground motifs. Hysteresis controls depth transfers. All animation damping uses elapsed time. Reduced motion disables ambient movement, entrance offsets and smooth navigation. Ambient audio is opt-in and synthesized locally.

Earth maps load from the Three.js example texture collection. No generated raster illustrations are used. Google Fonts supplies Cormorant Garamond and DM Sans; serif and sans-serif fallbacks are available.

## Validation and current limits

- TypeScript and Vite production build passed.
- Browser inspection remains **unverified**: this execution environment denied local port binding and browser policy denied file-based preview.
- Sites is registered in `.openai/hosting.json`, but publication failed because the source repository host could not resolve. No deployment was confirmed.
- The first five definitions have distinct procedural motif families; later definitions reuse those families with new coordinates and the complete source copy. They do not yet have individually authored visual explanations.
- Five nearby definition markers are exposed at a time to preserve legibility; every term is reachable through the searchable glossary. Hundreds of simultaneous text labels would be unreadable, especially on mobile.

The complete original glossary transcription is in `public/glossary.md`; parsed content is in `src/terms.json`.
