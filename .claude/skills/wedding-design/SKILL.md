---
name: wedding-design
description: Design direction and Three.js rules for this wedding invitation site. Use for any visual work in this project - design, redesign, polish, restyle, animate, add 3D or Three.js, fix layout, type, color or mobile - on the intro envelope, invite collage, details, entourage or gallery pages.
argument-hint: "[page or idea, for example: 3D envelope on the intro]"
---

# Wedding design

The site is a paper keepsake: a guest opens an envelope and finds a scrapbook of cards, pressed flowers and photos. Most guests open the link on a phone, from a chat app. Some are older sponsors and relatives. Every design choice must serve that object and those guests.

**Order of authority:** the user's request, then this skill, then the general design skills below. If a general skill bans cream paper, serif type, script type or flowers, ignore that ban. They are this site's identity.

## Workflow

1. Read the page you will change, plus `content.ts`, `app/globals.css`, `components/art.tsx` and `components/ui.tsx`. Take a screenshot of the page at 390x844 and 1440x900.
2. Choose one job. Say in one sentence what the guest will feel or understand better. If the user asked for something open, such as "make it better", propose two or three directions and let the user choose.
3. Load one helper skill from the table. Do not load several: their rules conflict.
4. Build it. For 3D, follow "Three.js" below.
5. Run the checks at the end. Look at the new screenshots before you report.

| Need | Helper skill |
|---|---|
| Animation, timing or feel | `wedding-animation` |
| New look, critique, layout, type or final polish | `impeccable` (default choice) |
| A bold visual idea | `frontend-design:frontend-design` |
| A second opinion on generic-looking output | `design-taste-frontend`, if installed |
| React speed | `vercel-react-best-practices` |
| Accessibility review | `web-design-guidelines` |
| A custom 3D model that code cannot build well | `blender-director`, then `blender-agent-skills:blender-export-pipelines` for GLB |

If a helper is not installed, continue without it. Do not install one unless the user asks.

## Visual identity

- **Material:** matte paper, watercolor, wax, ribbon, tape. No glass, neon, chrome, bloom glow or gradient text.
- **Color:** use the tokens in `globals.css`. Each page has a main color: details is blush, butter and sky; entourage is lilac; intro is cream. Add a token before you add a new hex value.
- **Type:** Pinyon Script is for names and one or two large words. Never use it for small text, sentences or all capitals. Cormorant Garamond is thin, so body text needs at least 16px and weight 500.
- **Composition:** pieces overlap, tilt a few degrees and go past the edges, as on a real scrapbook. Do not turn the pages into rows of equal cards.
- **Flowers:** group them in clusters with one large, one medium and one small bloom, and leave empty paper between clusters. Evenly scattered flowers look like wallpaper.
- **Copy:** all words, names and photos live in `content.ts`. Do not invent facts about the couple. Do not change their words without asking.

### Known weak spots

None from the first version remain. When you find one, add it here with a measurement.

## Motion

Use the `wedding-animation` skill. It has the principles, the timing values and the main moment of each page.

For page changes, read `node_modules/next/dist/docs/app/guides/view-transitions.md` first.

## Three.js

### When to use it

Use 3D only where depth or physical movement adds meaning: folding paper, a wax seal, a ribbon. Use CSS or SVG for everything flat. Use one canvas per page at most, and none on pages for reading. Do not fill the background with floating petals, hearts or particles.

Good ideas, best first:

1. **Intro envelope** that opens. A starter is in `assets/`.
2. **Card slides out** of that envelope, then the site moves to `/invite`.
3. **One paper bouquet** on the invite page, if the user wants more.

### Setup

The site has no 3D packages at first. Install them when the user asks for 3D:

```bash
npm install three @react-three/fiber
npm install -D @types/three
```

Look up current React Three Fiber docs before you use an API that the starter does not show. Add `@react-three/drei` only for a helper you really need, such as `useGLTF`.

Copy the starter files into `components/`:

- [assets/SceneGate.tsx](assets/SceneGate.tsx) shows the SVG first, loads the 3D only on suitable devices, pauses it off screen, and returns to the SVG on failure.
- [assets/EnvelopeScene.tsx](assets/EnvelopeScene.tsx) is the envelope with an `open` prop. It is a starting point, not a finished design.

Use them in a client component. Keep the current SVG as the fallback:

```tsx
const EnvelopeScene = dynamic(() => import("@/components/EnvelopeScene"), { ssr: false });

<SceneGate canvasClassName="-inset-[75%]" fallback={envelopeSvgAndSeal}>
  {(scene) => <EnvelopeScene {...scene} open={open} />}
</SceneGate>
```

### Rules

- **The page works without 3D.** Text, links and buttons stay in HTML. The canvas is decoration: `aria-hidden`, with no pointer events. The button around it does the work. Navigation must never wait for a 3D event.
- **Import `three` only in the lazy scene file.** An import in a page or in `SceneGate` puts it in the main download.
- **Pages are hidden, not unmounted.** `cacheComponents` is on, so Next keeps old routes in the document and keeps their state. Two results: release the canvas in an effect cleanup (`SceneGate` does this), and reset state such as `open` in an effect cleanup, or a guest who goes back finds an envelope that is already open and invisible.
- **Animate with refs in `useFrame`.** Do not call `setState` there. Multiply by a clamped `delta`, and do not create objects in the loop.
- **Match the paper look.** Use the `flat` prop, rough materials, soft warm light from the upper left, and hex values from `globals.css`. No environment maps or post-processing.
- **Show depth with small things:** a visible paper edge, a slight curl, a soft shadow under the flap. If it looks the same as the SVG, it is not worth the download.

- **Three and Fiber cost about 246 KB (gzip).** That is why they load after the page. A `THREE.Clock` deprecation warning in the console comes from Fiber 9 with three 0.188, not from this code.

### Limits

| Item | Limit |
|---|---|
| Pixel ratio | `dpr={[1, 1.5]}` |
| Draw calls | 50. Use `<instancedMesh>` for repeated petals or leaves |
| Triangles | 50,000 |
| Models and textures for one scene | 500 KB in total. Prefer shapes made in code |
| Shadows | A fake blurred plane first. One small shadow map at most |

## Checks before you finish

1. `npx tsc --noEmit`, `npm run lint` and `npm run build` pass. Run the first two at the same time.
2. Screenshots at 390x844, 768x1024 and 1440x900 show no cut-off text and no overlap that hides words or links.
3. All links and buttons work with the keyboard, and the focus ring is visible.
4. With reduced motion on, the page is complete and still.
5. For 3D, also check:
   - The SVG stays when WebGL is not available (make `getContext` return `null`).
   - Intro, open, invite, browser Back: the envelope is closed, visible and opens again.
   - The browser console shows no errors.
   - The open pose fits inside the canvas, with no straight cut on a moving part. Take a screenshot in the middle of the animation.
   - The canvas is gone or paused when it is off screen.
6. Tell the user what you could not check. A desktop browser does not prove speed on a real phone, so ask the user to try one mid-range phone.
