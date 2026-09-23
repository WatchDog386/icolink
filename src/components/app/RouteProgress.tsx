import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

/**
 * The thin green bar that runs across the top of the page while a route
 * loads, as on paystack.com.
 *
 * Timings exist to keep it from flickering on navigations that resolve
 * instantly: the bar only appears once a load has run past SHOW_DELAY, and
 * once shown it stays for at least MIN_VISIBLE so it never blinks in and out.
 * While loading it creeps towards 90% — it cannot know real progress, so it
 * slows as it goes and only reaches 100% when the route actually lands.
 */
const SHOW_DELAY = 90;
const MIN_VISIBLE = 360;
const DONE_FADE = 260;
const TICK = 160;

export function RouteProgress() {
  const isLoading = useRouterState({ select: (s) => s.status === "pending" });
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const shownAt = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };

    if (isLoading) {
      clear();
      const show = setTimeout(() => {
        shownAt.current = Date.now();
        setVisible(true);
        setProgress(12);
      }, SHOW_DELAY);
      timers.current.push(show);

      // Creep towards 90%, in ever smaller steps.
      const creep = setInterval(() => {
        setProgress((p) => (p === 0 ? p : Math.min(90, p + Math.max(1, (90 - p) * 0.28))));
      }, TICK);

      return () => {
        clear();
        clearInterval(creep);
      };
    }

    // Finished: run to 100%, hold briefly so the bar is never a blink, fade.
    clear();
    if (!visible) return;

    const held = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt.current));
    const finish = setTimeout(() => {
      setProgress(100);
      const hide = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, DONE_FADE);
      timers.current.push(hide);
    }, held);
    timers.current.push(finish);

    return clear;
    // `visible` is read, not tracked: re-running on it would restart the timers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
      role="progressbar"
      aria-label="Loading page"
      aria-busy="true"
    >
      <div
        className="h-full bg-brand shadow-[0_0_10px_rgb(0_184_122/0.7),0_0_5px_rgb(0_184_122/0.5)] transition-[width,opacity] duration-200 ease-out motion-reduce:transition-none"
        style={{ width: `${progress}%`, opacity: progress === 100 ? 0 : 1 }}
      />
    </div>
  );
}
