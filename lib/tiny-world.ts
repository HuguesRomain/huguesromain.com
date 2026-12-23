/**
 * Way in and out of the tiny world (its own repo and Vercel project, rewritten
 * to /tiny-world in next.config.ts).
 *
 * The room loads in an iframe behind the page. Leaving the site does not
 * navigate: the page itself becomes the picture on the MacBook of the room, and
 * the camera pulls back. The room has an orthographic camera, so its screen is
 * always a parallelogram and a CSS matrix is enough to keep the live page on it.
 * The other half lives in porte.js, in the tiny-world repo.
 */

export const TINY_WORLD_HREF = "/tiny-world";
/** With the file name, the room's relative paths resolve from the first byte. */
const FRAME_SRC = `${TINY_WORLD_HREF}/index.html?sortie=1`;
const TITLE = "Hugues's tiny world";
const READY_TIMEOUT_MS = 15_000;
/** Page width over its natural width below which a picture takes over. */
const FADE = { from: 0.17, to: 0.11 };

type Track = { m: number[]; echelle: number; rayon: number };
type Photo = { src: string; w: number; h: number; nl: number; nh: number; bas: number };
type Room = {
  pret: boolean;
  site: (() => void) | null;
  nuit: (on: boolean) => void;
  occupe: () => boolean;
  cadre: (o: { w: number; h: number; sombre: boolean; photo: Photo }) => void;
  direct: () => void;
  sortir: (track: (t: Track) => void, done: () => void) => void;
  rentrer: (track: (t: Track) => void, done: () => void) => void;
};
type RoomWindow = Window & { porte?: Room };
type State = "site" | "waiting" | "moving" | "room";

let state: State = "site";
let frame: HTMLIFrameElement | null = null;
let ready: Promise<Room> | null = null;
let scrollY = 0;
let siteTitle = "";
let size = { w: 0, h: 0 };
/** Width of a classic scrollbar, kept as a blank strip so nothing shifts. */
let gutter = 0;

const root = () => document.documentElement;
const stage = () => document.getElementById("site-stage") as HTMLElement;
const isDark = () => root().dataset.theme === "dark";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const atRoomUrl = () => location.pathname === TINY_WORLD_HREF;

/** Fetches the room's heavy files ahead, without building anything. */
export function prefetchTinyWorld() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection?.saveData;
  if (saveData || ready) return;
  for (const href of [
    FRAME_SRC,
    "https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js",
  ]) {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = href;
    document.head.append(link);
  }
}

/** Loads the room behind the page. Safe to call many times. */
export function prepareTinyWorld(): Promise<Room> {
  if (ready) return ready;
  ready = new Promise<Room>((resolve, reject) => {
    const el = document.createElement("iframe");
    el.className = "tiny-world-frame";
    el.title = TITLE;
    el.inert = true;
    el.allow = "autoplay; fullscreen; gamepad; encrypted-media";
    el.addEventListener(
      "tinyworld:pret",
      () => resolve((el.contentWindow as RoomWindow).porte as Room),
      { once: true },
    );
    window.setTimeout(() => reject(new Error("tiny world: timeout")), READY_TIMEOUT_MS);
    el.src = FRAME_SRC;
    document.body.append(el);
    frame = el;
  });
  ready.catch(() => {});
  return ready;
}

function unload() {
  frame?.remove();
  frame = null;
  ready = null;
}

function pagePhoto(w: number): Photo {
  const lang = root().lang === "fr" ? "fr" : "en";
  const wide = w < 640 ? 390 : w < 1200 ? 980 : 1440;
  const phone = wide === 390;
  return {
    src: `/images/tiny-world/${lang}-${isDark() ? "dark" : "light"}-${wide}.webp`,
    w: wide,
    h: phone ? 1000 : wide === 980 ? 1300 : 1000,
    nl: phone ? (lang === "fr" ? 296 : 312) : lang === "fr" ? 674 : 689,
    nh: phone ? 52 : 56,
    bas: phone ? 16 : 24,
  };
}

function measure() {
  const { style } = stage();
  size = { w: window.innerWidth, h: window.innerHeight };
  style.setProperty("--stage-w", `${size.w}px`);
  style.setProperty("--stage-h", `${size.h}px`);
  style.setProperty("--stage-gutter", `${gutter}px`);
}

/** Pins the page to the viewport, exactly where it is, so it can be transformed. */
function freeze() {
  const el = stage();
  scrollY = window.scrollY;
  gutter = window.innerWidth - root().clientWidth;
  measure();
  el.style.setProperty("--stage-y", `${-scrollY}px`);
  el.style.transform = "matrix(1,0,0,1,0,0)";
  root().dataset.tinyWorld = "moving";
}

function release() {
  const el = stage();
  el.removeAttribute("style");
  delete root().dataset.tinyWorld;
  window.scrollTo({ top: scrollY, behavior: "instant" });
}

function track({ m, echelle, rayon }: Track) {
  const { style } = stage();
  style.transform = `matrix(${m.map((v) => v.toFixed(5)).join(",")})`;
  const fade = Math.min(1, Math.max(0, (echelle - FADE.to) / (FADE.from - FADE.to)));
  style.opacity = fade === 1 ? "" : String(fade);
  const r = rayon * Math.min(1, (1 - echelle) * 8);
  style.borderRadius = `0 0 ${r}px ${r}px`;
}

function setUp(room: Room) {
  room.nuit(isDark());
  room.cadre({ ...size, sombre: isDark(), photo: pagePhoto(size.w) });
  room.site = () => (atRoomUrl() ? history.back() : void goBack());
}

function enterRoom() {
  state = "room";
  root().dataset.tinyWorld = "room";
  siteTitle = document.title;
  document.title = TITLE;
  if (!atRoomUrl()) history.pushState(null, "", TINY_WORLD_HREF);
  if (frame) {
    frame.inert = false;
    frame.contentWindow?.focus();
  }
  stage().inert = true;
}

function enterSite() {
  state = "site";
  stage().inert = false;
  document.title = siteTitle || document.title;
  release();
  if (atRoomUrl()) void openTinyWorld();
}

function fadeStage(to: 0 | 1, done: () => void) {
  stage()
    .animate([{ opacity: 1 - to }, { opacity: to }], { duration: 260, fill: "none" })
    .finished.then(done, done);
}

/** Pulls the camera out of the page. Falls back to a plain visit if it cannot. */
export async function openTinyWorld() {
  if (state !== "site") return;
  state = "waiting";
  let room: Room;
  try {
    room = await prepareTinyWorld();
  } catch {
    state = "site";
    // Static page outside the app router: a full navigation is what we want.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(TINY_WORLD_HREF);
    return;
  }
  state = "moving";
  freeze();
  setUp(room);
  if (reducedMotion()) {
    room.direct();
    fadeStage(0, enterRoom);
    return;
  }
  room.sortir(track, () => {
    enterRoom();
    if (!atRoomUrl()) void goBack();
  });
}

/** Dives back into the MacBook, onto the page as it was left. */
async function goBack() {
  if (state !== "room" || !ready) return;
  const room = await ready;
  state = "moving";
  if (frame) {
    frame.inert = true;
    frame.blur();
  }
  // the window may have been resized, or the phone turned, while in the room
  measure();
  const el = stage();
  room.cadre({ ...size, sombre: isDark(), photo: pagePhoto(size.w) });
  root().dataset.tinyWorld = "moving";
  // a game or a screen is open over the room: fade, and start afresh next time
  const busy = room.occupe();
  if (busy || reducedMotion()) {
    el.style.transform = "matrix(1,0,0,1,0,0)";
    el.style.opacity = el.style.borderRadius = "";
    fadeStage(1, () => {
      if (busy) unload();
      enterSite();
    });
    return;
  }
  el.style.opacity = "0";
  room.rentrer(track, enterSite);
}

/** Browser back and forward buttons. */
export function listenToHistory() {
  const onPop = () => {
    if (atRoomUrl()) void openTinyWorld();
    else void goBack();
  };
  window.addEventListener("popstate", onPop);
  return () => window.removeEventListener("popstate", onPop);
}
