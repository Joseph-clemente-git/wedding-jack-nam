---
name: wedding-animation
description: Animation principles, timing values and a screen-by-screen motion map for this wedding invitation site. Use to add, refine, slow down, speed up, time, critique or fix any motion here - the envelope opening, cards landing on the invitation, scroll reveals, timeline, butterflies, gallery viewer, hover, page changes, GSAP, CSS or useFrame code.
argument-hint: "[screen and feeling, for example: cover, make the seal feel heavier]"
---

# Wedding animation

Every movement must look like paper, wax, a flower or a butterfly moved by a gentle hand. If a guest remembers the effect and not the invitation, the effect is too much.

For color, type, layout and 3D setup, use `wedding-design`. The skill named `animation` is for Blender. Do not use it for site code.

## Principles

1. **One main moment for each screen.** Everything else supports it or stays still. To make the main moment stronger, first make its neighbors quieter.
2. **Motion has a reason.** It shows where a thing came from, where it went, or what the guest can touch. If you cannot name the reason, remove the motion.
3. **Weight sets the time.** Light things (petal, dot, icon) are quick and can overshoot a little. Heavy things (envelope, flap) start slowly and stop slowly. Two objects of different weight never share one duration and ease.
4. **Prepare, act, settle.** A big action gets a small sign before it and a small rest after it. The seal gives way before the flap moves. The flap bends, then relaxes.
5. **Overlap the beats.** Start the next part before the last one ends. Parts that start together look mechanical. Parts that wait for each other look slow.
6. **Move on arcs.** Paper that travels also turns and tilts a little. Straight lines are only for scrolling and for plain text.
7. **Keep objects continuous.** A thing that leaves one place arrives in the next place. The card becomes the page, and the small photo becomes the large photo. Do not fade between two views of one object if it can travel.
8. **Arrive slowly, leave quickly.** Going out takes about two thirds of the time of coming in.
9. **The guest is in charge.** A control reacts within 100 ms. A new action interrupts the old motion from its current position. Motion never locks scrolling and never hides the words a guest came to read for long.
10. **Idle motion is breath.** It is small, slow and uneven. Give each object its own phase and period. Keep it beside text, not behind it.
11. **The page is complete without motion.** With reduced motion, everything is visible, still and in its final place.

**Never use:** elastic or bounce eases, spinning, flashing, letter-by-letter text, falling petals, confetti, a custom cursor, scroll that is taken over, or a loop that asks for attention.

## Timing values

These are the values in the code now. Start from them. Change one for a reason that you can say.

| Motion | Time | Ease |
|---|---|---|
| Button hover and press | 0.15 s | CSS default |
| Card lifts under the pointer / drops back | 0.45 s / 0.7 s | `power2.out` |
| Question opens | 0.35 s | `ease` |
| Photo grows / goes back | 0.55 s / 0.4 s | `power3.out` / `power2.inOut` |
| Scroll reveal | 0.6 s, 16 px up, at most 0.3 s from first to last in one group. Blocks that the guest skipped show at once | `power2.out` |
| Page title rises | 1.1 s, 18 px | `cubic-bezier(0.2, 0.7, 0.2, 1)` |
| Card lands on the invitation | large photo 1.1 s, date 1 s, link cards 0.95 s with 0.1 s between them | soft `out` for heavy pieces, `back.out(1.4)` for link cards |
| Chosen card comes up, next page opens | 0.8 s | `power2.out` for the first lift, then `power2.in` |
| Envelope opening, click to next page | 3.9 s | one ease for each part |
| Idle sway and flight | periods of 7 s or more. Wing beats are faster | sine |

Ease by role:

- `out` for things that arrive.
- `in` for things that leave or fall.
- `inOut` for heavy things that start and stop in view.
- `none` for scroll-linked motion and veils.
- `back.out` only for light things that land. Use 1.1 to 1.5. The timeline dot uses 2.5 because it is only 12 px wide.

## Which tool

| Need | Use | Where |
|---|---|---|
| Hover, press, a title that rises once | CSS | `app/globals.css`, Tailwind classes |
| Reveal, parallax, a drawn line, timeline rows | `data-reveal`, `data-parallax`, `data-draw`, `data-step` | `components/Motion.tsx` |
| A sequence with several parts | One GSAP timeline | the component that owns the screen |
| 3D | GSAP moves plain numbers. `useFrame` reads them | `components/pose.ts`, `components/three/` |

GSAP is installed. Do not add another animation library.

## Code rules

- Animate `transform` and `opacity` only. The question panel is the one exception, because its height must change.
- One property has one owner. If CSS and GSAP both write `transform` on an element, one of them loses. Put one motion on a wrapper, or use the separate CSS properties `translate`, `rotate` and `scale`.
- `globals.css` stops CSS motion for reduced motion. **It does not stop GSAP.** Use `gsap.matchMedia()` or check `matchMedia("(prefers-reduced-motion: reduce)")` in the handler.
- Next hides old pages and keeps their state. In an effect cleanup, revert or kill the tweens and reset the numbers. If you do not, a guest who goes back finds the end of the animation.
- Hide an element from JavaScript only, and only when it is below the fold. Then nothing flashes, and nothing stays hidden if the script fails.
- To add a part to the envelope, add a 0 to 1 number to `closedPose` in `pose.ts`, move it in the timeline in `app/page.tsx`, and read it in `useFrame`.
- Call `keepBusy()` while 3D moves on purpose. Without it, the scene draws at 30 frames per second.
- In `useFrame`, use a clamped `delta`, do not call `setState`, and do not create objects.
- On the invitation, each HTML card and its 3D paper read the same `piece.state`. Move the state, never the element alone, or the words slide off the paper.
- The cover has a second opening for devices without WebGL. When you change the 3D opening, check that this one still tells the same story.

`tests/check.mjs` sets these limits. Do not change a limit only to make a check pass:

- The opening takes 2.4 to 4.6 s from click to `/invite`.
- The opening draws on more than 85% of the screen frames.
- The music starts within 1 s of the click.
- Cards on the invitation can be used 2.2 s after the page arrives.

## Screen map

All five screens were filmed and refined on December 31, 2026. Watch first, then decide. When the user approves a screen, update its row and remove the items that are done.

| Screen | Main moment | Motion now | Look at |
|---|---|---|---|
| Cover `/` | The seal gives way and the envelope opens | Everything comes in together, in about 1.1 s. Opening: approach 0 s, seal press 0.25, seal breaks 0.5, flap and scatter 1.0, card 1.7, bouquet 1.95, card lifts and flowers dip 2.7, card forward 3.05, veil 3.6, end 3.9 | **Approved by the user on December 31, 2026.** Do not change it without a request. Keep the card clear of the flowers before it comes forward, because its draw order changes in one step. A delay class does nothing on `.rise` or `.appear`: the unlayered `animation` shorthand in `globals.css` resets it. Use an inline `animationDelay`, as `Corners` does |
| Invitation `/invite` | The cards fly out of the envelope and land | Envelope 0 s, large photo 0.15, date 0.35, link cards 0.55 to 0.85, all down at 1.8 (`arrival` in `components/InviteBoard.tsx`). Sideways and down have different eases, which makes the arc. 3D loads after 1.85 s and shows at about 3 s. Exit: the chosen card answers at once, the others sink, veil 0.5 | **Approved by the user on December 31, 2026.** Do not change it without a request. Do not load the 3D earlier: building it stops the page for up to 0.46 s on the test computer. The 3D bouquet is fuller than the painted one, so the change can be seen |
| Details | None. Guests read here. The one accent is the timeline | Shared reveals. Each timeline row comes in when the line reaches its dot, and the line is complete when the list is fully on screen (`components/Motion.tsx`) | **Approved by the user on December 31, 2026.** Do not change it without a request. After a jump, all words on the screen are readable within 0.65 s on the test computer. Keep that |
| Entourage | None. Guests look for a name | The title and photo have no fade, so the page opens complete. Shared reveals: a heading and its small line are one block, and a pair (parents, Ninongs and Ninangs, Groomsmen and Bridesmaids) comes in together. Candle, veil, cord and the bearers follow each other | **Approved by the user on December 31, 2026.** Do not change it without a request. Keep both sides of a pair equal |
| Gallery | A photo lifts from the page and grows | The title has no fade. Opening: photo 0.55 s from the same crop to the full picture, paper 0.3, verse and buttons from 0.25. Closing: words 0.12, photo 0.4, paper 0.3. The frame stays empty while the photo is out. The numbers are in `view` in `components/Gallery.tsx` | **Approved by the user on December 31, 2026.** Do not change it without a request. The viewer always returns to the photo that was open, also when it was off the screen |
| Painted butterflies, on every page | None | A burst of five wing beats, a glide, two beats, a rest: 6 to 7.5 s for one cycle. The path is two cycles, so they rise while they beat and sink while they glide. `flutter` and `hover-path` in `app/globals.css` | **Approved by the user on December 31, 2026.** Do not change them without a request. Two butterflies on one screen must not have the same `--n` (see `Butterfly` in `components/art.tsx`) |

## Refine a screen

Work on one screen at a time.

1. **Watch it.** Run the site and use the screen as a guest does, at 390x844 and 1440x900. Take screenshots at the start, middle and end of each beat. Include the way in and the way out.
2. **Name the feeling.** Write one sentence: "The guest feels ...". Then list what works against it, with the principle number.
3. **Write a beat sheet** and show it to the user before you build. Give a recommendation. If the user already asked for one exact change, skip this step.

   | Beat | Starts | Lasts | Object | Movement | Ease | Reason |
   |---|---|---|---|---|---|---|

4. **Build the main moment first.** Then make the rest quieter. Remove motion before you add motion.
5. **Check it:**
   - No beat has a jump at its start or end, or a part cut off in the middle.
   - A quick second click, a click during the entrance, browser Back and a fast scroll all work.
   - Reduced motion shows the full page, still.
   - No WebGL still shows the full page and still opens the envelope, for the cover and the invitation.
   - `npx tsc --noEmit`, `npm run lint`, `npm run build` and `npm run check` pass. `README.md` tells how to start the server for the last one.
6. **Report** the old and new times. Ask the user to judge the feel on a real phone: screenshots do not show rhythm.
