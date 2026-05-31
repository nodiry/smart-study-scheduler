const cache: Record<string, HTMLAudioElement> = {};

export function playSound(name: "start" | "end" | "error" | "warning" | "break", volume = 0.6) {
  if (typeof window === "undefined") return;
  if (!cache[name]) cache[name] = new Audio(`/sound/${name}.mp3`);
  const audio = cache[name];
  audio.currentTime = 0;
  audio.volume = volume;
  audio.play().catch(() => {});
}
