"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "./art";

const ID = "music";

/** Browsers allow sound only from a click or a key press, so call this directly in the event handler. */
export const playMusic = () => { (document.getElementById(ID) as HTMLAudioElement | null)?.play().catch(() => {}); }; // the button stays for a second try

/** The songs, one after the other. This lives in the root layout, so the music plays on from page to page. */
export function Music({ songs }: { songs: string[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const song = useRef(0);
  const [playing, setPlaying] = useState(false);
  const cover = usePathname() === "/";
  const next = () => {
    song.current = (song.current + 1) % songs.length;
    audio.current!.src = songs[song.current]; // the same element, because phones let only an element that a guest started play on
    playMusic();
  };
  return (
    <>
      <audio ref={audio} id={ID} src={songs[0]} preload="auto" onEnded={next} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {(playing || !cover) && (
        <button type="button" onClick={() => (playing ? audio.current?.pause() : playMusic())} aria-label={playing ? "Pause music" : "Play music"} className="fixed bottom-4 right-4 z-30 grid size-12 cursor-pointer place-items-center rounded-full bg-olive text-ivory shadow-paper transition hover:bg-olive-deep">
          <Icon name={playing ? "pause" : "play"} />
        </button>
      )}
    </>
  );
}
