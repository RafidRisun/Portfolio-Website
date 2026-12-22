export type LightingMode = "auto" | "day" | "night";

// Read local time on each minute boundary and when a sleeping tab wakes.
export function roomLighting(sync: (now: Date, night: boolean) => void) {
  let mode: LightingMode = "auto";
  let timer: number;
  function update() {
    window.clearTimeout(timer);
    const now = new Date();
    const hour = now.getHours();
    sync(now, mode === "auto" ? hour < 6 || hour >= 18 : mode === "night");
    timer = window.setTimeout(update, 60_000 - now.getTime() % 60_000);
  }
  document.addEventListener("visibilitychange", update);
  window.addEventListener("pageshow", update);
  window.addEventListener("focus", update);
  update();
  return {
    setMode(value: LightingMode) {
      mode = value;
      update();
    },
    dispose() {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("focus", update);
    },
  };
}
