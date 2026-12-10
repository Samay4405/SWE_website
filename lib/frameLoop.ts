/**
 * One shared requestAnimationFrame loop for the hero's sky, telescope and scroll
 * tracking. Each part registers a task while it has work to do and removes it when
 * idle; when nothing is registered, or the tab is hidden, no frames run at all.
 */
type FrameTask = (now: number) => void;

const tasks = new Set<FrameTask>();
let rafId = 0;
let listening = false;

function frame(now: number) {
  rafId = 0;
  // Copy first: a task may remove itself (or another) while running
  for (const task of Array.from(tasks)) task(now);
  schedule();
}

function schedule() {
  if (!rafId && tasks.size > 0 && !document.hidden) {
    rafId = requestAnimationFrame(frame);
  }
}

function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      schedule();
    }
  });
}

/** Run `task` every frame until stopFrameTask is called. Adding twice is a no-op. */
export function startFrameTask(task: FrameTask) {
  listen();
  tasks.add(task);
  schedule();
}

export function stopFrameTask(task: FrameTask) {
  tasks.delete(task);
  if (tasks.size === 0 && rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

/** Run `task` once, on the next shared frame */
export function onNextFrame(task: FrameTask) {
  const once: FrameTask = (now) => {
    stopFrameTask(once);
    task(now);
  };
  startFrameTask(once);
}
