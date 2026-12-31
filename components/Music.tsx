"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { music } from "@/content";
import { Art, Icon } from "./art";

// One <audio> element in the root layout plays on from page to page. The round button and the player both read and
// control that element, so they always agree.
const ID = "music";
const find = () => document.getElementById(ID) as HTMLAudioElement | null;

/** Browsers allow sound only from a click or a key press, so call this directly in the event handler. */
export const playMusic = () => { find()?.play().catch(() => {}); }; // the button stays for a second try

let order: string[] = []; // the songs in a random order, new for each visit

function shuffle(songs: string[]) {
  const list = [...songs];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Every song plays once before one comes back. It is the same element, because phones let only an element that a guest started play on. */
function skip(by: 1 | -1) {
  const audio = find()!;
  audio.src = order[(order.indexOf(audio.getAttribute("src")!) + by + order.length) % order.length];
  playMusic();
}

const toggle = () => { const audio = find()!; if (audio.paused) playMusic(); else audio.pause(); };

const events = ["play", "pause", "loadstart", "durationchange", "timeupdate"];
function subscribe(update: () => void) {
  const audio = find();
  events.forEach((name) => audio?.addEventListener(name, update));
  return () => events.forEach((name) => audio?.removeEventListener(name, update));
}

/** Reads one value from the audio element and follows its changes. */
function useAudio<T extends string | number | boolean>(read: (audio: HTMLAudioElement) => T, before: T) {
  return useSyncExternalStore(subscribe, () => { const audio = find(); return audio ? read(audio) : before; }, () => before);
}
const usePlaying = () => useAudio((a) => !a.paused, false);

/** The audio and its small button on every page. */
export function Music() {
  const playing = usePlaying();
  const started = useRef(false); // after the first start, only the controls decide, so a pause stays a pause
  const cover = usePathname() === "/";

  useEffect(() => {
    const audio = find()!;
    if (audio.getAttribute("src")) return;
    order = shuffle(music.map((song) => song.src));
    audio.src = order[0];
  }, []);

  // A guest who skips the cover: try at once, then at each tap or key press until the browser allows sound.
  useEffect(() => {
    if (cover) return;
    const start = (e?: Event) => {
      if (started.current || (e?.target instanceof Element && e.target.closest("[data-music]"))) return; // the controls start the music themselves
      playMusic();
    };
    start();
    const taps = ["click", "touchend", "keydown"];
    taps.forEach((name) => document.addEventListener(name, start));
    return () => taps.forEach((name) => document.removeEventListener(name, start));
  }, [cover]);

  return (
    <>
      {/* Not preload="auto": that downloads a whole song (3 to 5 MB) before the pictures and the 3D. */}
      <audio id={ID} preload="metadata" onEnded={() => skip(1)} onPlay={() => { started.current = true; }} />
      {(playing || !cover) && (
        <button data-music type="button" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"} className="fixed bottom-3 right-3 z-30 grid size-10 cursor-pointer place-items-center rounded-full bg-olive text-ivory shadow-paper transition hover:bg-olive-deep sm:bottom-4 sm:right-4 sm:size-12">
          <Icon name={playing ? "pause" : "play"} className="size-5 sm:size-6" />
        </button>
      )}
    </>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A card with the current song: play, pause, change song, or move inside the song. */
export function MusicPlayer({ className = "" }: { className?: string }) {
  const playing = usePlaying();
  const src = useAudio((a) => a.getAttribute("src") ?? "", "");
  const time = useAudio((a) => Math.floor(a.currentTime), 0);
  const length = useAudio((a) => Math.floor(a.duration) || 0, 0); // NaN until the file header is here
  const song = music.find((s) => s.src === src);
  const round = "grid cursor-pointer place-items-center rounded-full transition";

  return (
    <section data-music data-reveal aria-label="Music player" className={`paper relative mx-auto w-full max-w-sm -rotate-1 px-6 pb-6 pt-9 text-center text-olive shadow-paper sm:max-w-md sm:px-9 ${className}`}>
      <Art id="keepsakes/tape" sizes="9rem" className="absolute -top-4 left-1/2 w-32 -translate-x-1/2 rotate-2" />
      <Art id="botanicals/cosmos-peach" sizes="5rem" className="absolute -bottom-6 -left-5 w-18 max-sm:-left-3 max-sm:w-14" />
      <h3 className="min-h-8 text-balance text-2xl font-semibold italic leading-tight">{song?.title}</h3>
      <p className="mt-1 min-h-7 text-lg text-ink">{song?.artist}</p>
      <input type="range" min={0} max={length || 1} value={Math.min(time, length)} disabled={!length} onChange={(e) => { find()!.currentTime = Number(e.target.value); }} aria-label="Position in the song" aria-valuetext={`${clock(time)} of ${clock(length)}`} className="mt-3 h-8 w-full cursor-pointer accent-olive" />
      <div aria-hidden className="flex justify-between text-base tabular-nums lining-nums"><span>{clock(time)}</span><span>{clock(length)}</span></div>
      <div className="mt-1 flex items-center justify-center gap-5">
        <button type="button" onClick={() => skip(-1)} aria-label="Previous song" className={`${round} size-12 hover:bg-olive/10`}><Icon name="previous" /></button>
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={`${round} size-14 bg-olive text-ivory shadow-paper hover:bg-olive-deep`}><Icon name={playing ? "pause" : "play"} className="size-7" /></button>
        <button type="button" onClick={() => skip(1)} aria-label="Next song" className={`${round} size-12 hover:bg-olive/10`}><Icon name="next" /></button>
      </div>
    </section>
  );
}
