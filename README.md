# Jack & Nam: wedding invitation

A paper invitation for the browser. The guest opens a 3D envelope, then finds the cards, the details, the entourage and the photos.

Built with Next.js, React Three Fiber, GSAP and Tailwind. The 3D models come from Blender.

## Run it

```bash
npm install
npm run dev                          # work on the site
npm run build && npx next start -p 3210   # the real site, for checks
npm run check                        # browser checks against port 3210
```

`npm run check` needs a browser. Run `npx playwright install chromium` once, or use your own Chrome: `node tests/check.mjs --channel chrome`. Add `--shots some-folder` to save a screenshot of every page at seven sizes.

`node tests/browsers.mjs` makes one guest visit on phone and tablet sizes in the engines of Safari, Firefox and Chrome. Run `npx playwright install webkit firefox` once. It uses your own Chrome.

## Change the words, names, dates and links

Edit `content.ts`. Everything a guest reads about your day is in that file. Change these before you share the site:

| Item | Where in `content.ts` |
|---|---|
| Names, hashtag | `couple` |
| Date and time (six fields, keep them in agreement) | `date` |
| Address of the live site | `siteUrl`. Link previews in chats need it. It can stay empty on Vercel |
| RSVP form link | `rsvpUrl`. It is a placeholder now |
| Songs | `music`. The files are in `public/music/`. One starts when a guest opens the invitation, and the order is random for each visit |
| Venue and directions link | `venue` |
| Dress code | `dressCode`, `dressCodeNote`, `palette`. The suits of the Best Man and the Groomsmen are in `bestMan` and `groomsmen`, just above |
| Entourage | `entourage`. The names are placeholders. Long names wrap |

Section headings and button text are in the page files in `app/`.

## Change the photos

The photos are from the pre-nup shoot, saved at 2400 px. To change one:

1. Put your photos in `public/photos/`. JPG, PNG and WebP work. Large files are fine: the site makes small versions for phones.
2. In `content.ts`, change the paths in `photos`, for example `cover: "/photos/garden.jpg"`.
3. For `gallery` photos, write an `alt` text that says what the photo shows. Guests who use a screen reader hear it.
4. Look at each page. If a crop cuts off a face, move the focus point. `focus: "50% 25%"` means 50% from the left and 25% from the top. Gallery photos have `focus` in `content.ts`. For the other photos it is on the `<Photo>` tag in the page file.

| Photo | Best shape | Where it shows |
|---|---|---|
| `cover` | Upright, faces near the top | Phone cover, behind the envelope |
| `envelope` | Upright | Large photo on the invitation |
| `details`, `footer` | Wide, couple on the right | Behind white text |
| `entourage` | Wide, couple on the right | Behind white text |
| `share` | Wide, couple near the middle, under 300 KB | Preview when someone shares a link |
| `dressCode`, `timeline` | Wide | Phones only |
| `faq`, `party` | Any, faces near the middle | Oval and round frames |
| `gallery` | Any, as many as you like | Gallery. The first two also show on the invitation |

## How it works

```
content.ts            words, names, links, photo paths
app/                  one folder for each page
components/
  art.tsx             <Art id="florals/divider">: one painting from the kit
  ui.tsx              section, heading, divider, photo
  Music.tsx           the songs, the small button on every page, and the player on the details page
  SwipeBack.tsx       swipe right to go back to the invitation, and its hint
  Motion.tsx          reveal, parallax and timeline drawing on scroll
  SceneLayer.tsx      loads 3D after the page, stops it off screen, keeps the paintings if 3D fails
  InviteBoard.tsx     the cards on the invitation
  Gallery.tsx         scrapbook and photo viewer
  pose.ts             the state of the envelope, as numbers from 0 to 1
  three/              everything that imports three.js. Loaded only when needed
public/watercolor/    the original paintings and manifest.json. Do not edit
public/derived/       small textures made from the paintings
public/models/        the 3D models
tests/check.mjs       browser checks
tests/browsers.mjs    a guest visit in Safari, Firefox and Chrome
```

- **HTML does the work, 3D is decoration.** Text, links and buttons are normal HTML. The canvas sits behind them and takes no input.
- **One 3D unit is one CSS pixel.** HTML elements jack the places, and the 3D objects go there. The two stay aligned on every screen size.
- **GSAP moves plain numbers and the scenes read them.** To change the opening, edit the timeline in `app/page.tsx`.
- **Speed.** The idle scene draws at 30 frames per second. Call `keepBusy()` from `three/stage.tsx` while something moves on purpose, and it draws on every screen frame. If a phone is too slow, `Pace` in the same file gives the 3D fewer pixels until it keeps up.
- **No 3D** with reduced motion or without WebGL. The painted envelope takes its place.

The site needs a host that runs Next.js, because the server makes the small photos. A static export does not do that.

For the models and paintings, read [../docs/assets.md](../docs/assets.md). For test results, read [../docs/report.md](../docs/report.md).
