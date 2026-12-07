export let RM = false;

type Listener = (reduced: boolean) => void;
const listeners: Listener[] = [];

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
