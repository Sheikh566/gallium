// prefers-reduced-motion, followed live. Springs snap, ripples stop and the room holds still while it is set.

/** True while the user asks for reduced motion. A live binding: importers always see the current value. */
export let RM = false;

type Listener = (reduced: boolean) => void;
const listeners: Listener[] = [];

/** Calls fn after every change of the preference (after RM is updated). Returns the unsubscribe. */
export function onMotionChange(fn: Listener): () => void {
  listeners.push(fn);
  return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
}

if (typeof window !== 'undefined') {
  try {
    const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    RM = rmq.matches;
    rmq.addEventListener('change', (e) => {
      RM = e.matches;
      listeners.forEach((fn) => fn(RM));
    });
  } catch (e) {}
}
