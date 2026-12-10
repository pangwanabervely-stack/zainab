// Tactile feedback for taps. Android/Chrome: Vibration API. iOS 18+ Safari: toggling a hidden <input switch> via its label
// produces a system haptic tick. Everything is a silent no-op where unsupported or when the user asks for reduced motion.
type Kind = "tap" | "select" | "success" | "error";
const PATTERN: Record<Kind, number | number[]> = { tap: 8, select: 12, success: [10, 40, 18], error: [24, 50, 24] };

let sw: HTMLLabelElement | null = null;
function iosTick() {
  if (!sw) {
    const label = document.createElement("label");
    label.setAttribute("aria-hidden", "true");
    label.style.cssText = "position:fixed;left:-100px;top:-100px;width:1px;height:1px;opacity:0;pointer-events:none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    label.append(input);
    document.body.append(label);
    sw = label;
  }
  sw.click();
}

export function haptic(kind: Kind = "tap") {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (typeof navigator.vibrate === "function") navigator.vibrate(PATTERN[kind]);
  else if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) iosTick();
}
