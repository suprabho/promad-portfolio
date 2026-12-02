import type { CSSProperties } from "react"

/**
 * First-visit page loader for promad.design.
 *
 * The brand's yellow leaf card fills behind the PRO/mad wordmark as the page
 * really loads (DOM parsed → fonts ready → window load), then the screen lifts
 * away like a curtain.
 *
 * It is a server component on purpose: the markup ships in the initial HTML and
 * a tiny inline script drives it, so it animates and dismisses on its own
 * schedule instead of waiting for React to hydrate this (fairly heavy) page.
 *
 * - Shows once per browser session; reloads and client navigations skip it.
 * - Leaves as soon as the page has loaded (after a short ~650ms intro), and
 *   never stays longer than 4s, even if something on the page is slow.
 * - prefers-reduced-motion: no movement, a quick fade instead.
 * - No JavaScript, or the script fails: it hides itself (noscript / 8s CSS failsafe).
 * - Fixed and transform-only, so it causes no layout shift.
 */

const LOADER_ID = "promad-loader"

const loaderScript = `(function () {
  var root = document.getElementById("${LOADER_ID}");
  if (!root) return;
  var KEY = "promad:loader-seen";
  try {
    if (sessionStorage.getItem(KEY)) { root.setAttribute("data-state", "done"); return; }
  } catch (e) {}

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MIN = reduce ? 0 : 650;   // let the wordmark finish rising in
  var MAX = 4000;               // never hold the page longer than this
  var EXIT = reduce ? 350 : 800;
  var count = root.querySelector("[data-loader-count]");
  var start = performance.now();
  var stage = 8, ceil = 40, shown = 0, finished = false;

  // Real milestones. Between them the bar creeps toward a ceiling so it never looks stuck.
  function reach(s, c) { if (s > stage) { stage = s; ceil = c; } }
  function onReady() {
    reach(45, 70);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { reach(72, 94); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady); else onReady();
  if (document.readyState === "complete") reach(100, 100); else window.addEventListener("load", function () { reach(100, 100); });

  function render(p) {
    root.style.setProperty("--loader-progress", p + "%");
    if (count) count.textContent = ("00" + Math.round(p)).slice(-3);
  }

  function finish() {
    if (finished) return;
    finished = true;
    render(100);
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    root.setAttribute("data-state", "exit");
    setTimeout(function () { root.setAttribute("data-state", "done"); }, EXIT);
  }

  function frame(now) {
    if (finished) return;
    var elapsed = now - start;
    if (elapsed > MAX) reach(100, 100);
    if (stage < ceil) stage += (ceil - stage) * 0.008;
    shown = reduce ? stage : shown + (stage - shown) * 0.14;
    if (stage >= 100 && shown > 99.5) shown = 100;
    render(shown);
    if (shown >= 100 && elapsed >= MIN) { finish(); return; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // rAF pauses in background tabs; make sure the loader still clears.
  setTimeout(finish, MAX + 1000);
})();`

const tileShape = "rounded-tl-[28px] rounded-br-[28px] md:rounded-tl-[44px] md:rounded-br-[44px]"
const tilePadding = "border px-7 py-5 sm:px-10 sm:py-7 md:px-14 md:py-9"

function Wordmark() {
  return (
    <span className="flex items-baseline whitespace-nowrap">
      <span className="inline-block font-sans text-[0.84em] font-extrabold motion-safe:animate-loader-rise">
        PRO
      </span>
      <span className="inline-block font-serif font-bold motion-safe:animate-loader-rise motion-safe:[animation-delay:90ms]">
        mad
      </span>
    </span>
  )
}

export function SiteLoader() {
  return (
    <>
      <div
        id={LOADER_ID}
        data-state="loading"
        role="status"
        aria-live="polite"
        // The inline script updates data-state, the progress variable and the counter
        // before React hydrates; React never re-renders this, so it keeps those values.
        suppressHydrationWarning
        style={{ "--loader-progress": "0%" } as CSSProperties}
        className={[
          "group fixed inset-0 z-[100] flex flex-col overflow-hidden bg-background text-foreground",
          "animate-loader-failsafe",
          "transition-[transform,opacity,border-radius] duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]",
          "data-[state=exit]:pointer-events-none data-[state=done]:hidden",
          "motion-safe:data-[state=exit]:-translate-y-full motion-safe:data-[state=exit]:rounded-br-[72px]",
          "motion-reduce:duration-300 motion-reduce:data-[state=exit]:opacity-0",
        ].join(" ")}
      >
        <span className="sr-only">Loading Promad Design Studio</span>

        <div
          aria-hidden="true"
          className="flex flex-1 items-center justify-center px-6 transition-[transform,opacity] duration-500 ease-out group-data-[state=exit]:opacity-0 motion-safe:group-data-[state=exit]:-translate-y-16"
        >
          <div className="relative select-none text-5xl leading-none tracking-tight sm:text-7xl md:text-8xl">
            {/* Empty card: outline and muted wordmark */}
            <div className={`${tileShape} ${tilePadding} border-foreground/15 text-foreground/20`}>
              <Wordmark />
            </div>
            {/* Brand yellow card, revealed left to right with real progress */}
            <div
              className={`absolute inset-0 ${tileShape} ${tilePadding} border-transparent bg-[#FAFF00] text-black`}
              style={{ clipPath: "inset(0 calc(100% - var(--loader-progress, 0%)) 0 0)" }}
            >
              <Wordmark />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="flex items-end justify-between px-6 pb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/50 transition-opacity duration-300 group-data-[state=exit]:opacity-0 md:px-10 md:pb-8"
        >
          <span>Promad Design Studio</span>
          <span className="tabular-nums text-foreground">
            <span data-loader-count suppressHydrationWarning>
              000
            </span>
            %
          </span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
      <noscript>
        <style>{`#${LOADER_ID}{display:none!important}`}</style>
      </noscript>
    </>
  )
}
