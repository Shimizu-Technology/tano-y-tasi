import { useSyncExternalStore } from "react";

let width = 0;
let height = 0;
const listeners = new Set<() => void>();

// Run before the first React render. Browser bars resize even svh on iOS Chrome.
// Use the layout width so a pinch cannot masquerade as a rotation.
export function trackScreenHeight() {
  const root = document.documentElement;
  const touch = navigator.maxTouchPoints > 0 || matchMedia("(pointer: coarse)").matches;
  let rotatingWithKeyboard = false;
  let timer = 0;
  function settle() {
    if (!rotatingWithKeyboard) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => { rotatingWithKeyboard = false; }, 350);
  }
  function measure() {
    const nextWidth = root.clientWidth;
    const nextHeight = root.clientHeight;
    if (!nextWidth || nextHeight < 200 || document.hidden) return;
    if ((window.visualViewport?.scale ?? 1) > 1.01) return;
    if (width === nextWidth) {
      if (height === nextHeight || (touch && !rotatingWithKeyboard)) return;
      // Dismissing a keyboard can leave focus in the field. Follow the
      // height through its closing animation, then freeze the new layout.
      if (nextHeight > height) settle();
    } else {
      clearTimeout(timer);
      const field = document.activeElement;
      rotatingWithKeyboard = touch && !!(field?.matches("input, textarea") || (field instanceof HTMLElement && field.isContentEditable));
    }
    width = nextWidth;
    height = nextHeight;
    root.style.setProperty("--screen-h", height + "px");
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom, 0px)";
    document.body.append(probe);
    root.style.setProperty("--screen-bottom", getComputedStyle(probe).paddingBottom);
    probe.remove();
    listeners.forEach((notify) => notify());
  }
  measure();
  window.addEventListener("resize", measure);
  window.visualViewport?.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  document.addEventListener("visibilitychange", measure);
  document.addEventListener("focusout", settle);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function useScreenHeight() {
  return useSyncExternalStore(subscribe, () => height || window.innerHeight, () => 0);
}
