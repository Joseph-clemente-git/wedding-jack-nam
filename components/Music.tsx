"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./art";

const ID = "music";

/** Browsers allow sound only from a click or a key press, so call this directly in the event handler. */
export const playMusic = () => { (document.getElementById(ID) as HTMLAudioElement | null)?.play().catch(() => {}); }; // the button stays for a second try

/** The songs, one after the other. This lives in the root layout, so the music plays on from page to page. */
export function Music({ songs }: { songs: string[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const song = useRef(0);
  const [playing, setPlaying] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const started = useRef(false); // after the first start, only the button decides, so a pause stays a pause
  const cover = usePathname() === "/";
  // A guest who skips the cover: try at once, then at each tap or key press until the browser allows sound.
  useEffect(() => {
    if (cover) return;
    const start = (e?: Event) => {
      if (started.current || button.current?.contains(e?.target as Node)) return; // the button starts the music itself
      playMusic();
    };
    start();
    const events = ["click", "touchend", "keydown"];
    events.forEach((name) => document.addEventListener(name, start));
    return () => events.forEach((name) => document.removeEventListener(name, start));
  }, [cover]);
  const next = () => {
    song.current = (song.current + 1) % songs.length;
    audio.current!.src = songs[song.current]; // the same element, because phones let only an element that a guest started play on
    playMusic();
  };
  return (
    <>
      <audio ref={audio} id={ID} src={songs[0]} preload="auto" onEnded={next} onPlay={() => { started.current = true; setPlaying(true); }} onPause={() => setPlaying(false)} />
      {(playing || !cover) && (
        <button ref={button} type="button" onClick={() => (playing ? audio.current?.pause() : playMusic())} aria-label={playing ? "Pause music" : "Play music"} className="fixed bottom-4 right-4 z-30 grid size-12 cursor-pointer place-items-center rounded-full bg-olive text-ivory shadow-paper transition hover:bg-olive-deep">
          <Icon name={playing ? "pause" : "play"} />
        </button>
      )}
    </>
  );
}
