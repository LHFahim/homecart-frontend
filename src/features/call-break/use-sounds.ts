"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { playCollect, playWin } from "./sounds";

const STORAGE_KEY = "call-break-sound";
const listeners = new Set<() => void>();
let context: AudioContext | null = null;
let soundOn: boolean | null = null;

function isSoundOn(): boolean {
  if (soundOn === null) {
    try {
      soundOn = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      soundOn = true;
    }
  }

  return soundOn;
}

function toggleSound(): void {
  soundOn = !isSoundOn();

  try {
    localStorage.setItem(STORAGE_KEY, soundOn ? "on" : "off");
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/** Phones only allow sound after a tap, and pause it when the app is left. */
function unlock(): void {
  if (!isSoundOn() || typeof AudioContext === "undefined") {
    return;
  }

  context ??= new AudioContext();

  if (context.state !== "running") {
    void context.resume().catch(() => {});
  }
}

function play(sound: (context: BaseAudioContext, at: number) => void): void {
  if (
    isSoundOn() &&
    context?.state === "running" &&
    document.visibilityState === "visible"
  ) {
    sound(context, context.currentTime);
  }
}

/** Plays when a trick is collected and when the game is won. */
export function useSounds({
  collecting,
  won,
}: {
  collecting: boolean;
  won: boolean;
}) {
  // Stay quiet when opening a game that finished earlier.
  const [wonBefore] = useState(won);

  useEffect(() => {
    document.addEventListener("click", unlock);

    return () => document.removeEventListener("click", unlock);
  }, []);

  useEffect(() => {
    if (collecting) {
      play(playCollect);
    }
  }, [collecting]);

  useEffect(() => {
    if (won && !wonBefore) {
      play(playWin);
    }
  }, [won, wonBefore]);

  return {
    soundOn: useSyncExternalStore(subscribe, isSoundOn, () => true),
    toggleSound,
  };
}
