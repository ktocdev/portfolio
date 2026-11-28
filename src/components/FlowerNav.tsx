'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

import type { Project } from '@/content/projects';
import { COPY } from '@/content/site';
import { shimmer } from '@/lib/motion';
import styles from './FlowerNav.module.css';

/*
 * The projects flower (HANDOFF-flower-projects-nav.md): a quarter of an indigo
 * flower hangs from the header's rule in the left corner. Hover sprouts its
 * petals; a click turns the whole flower 135°, and the four petals that were
 * hidden above the rule come down past it. Each rides round to 4 o'clock in
 * full view, then peels off, swirls onto the page and reshapes into its
 * project card. Closing plays it backwards.
 *
 * Everything is placed against one origin C, the flower's centre, which is
 * the top-left corner of the clipping layer. Each petal or card hangs from an
 * "arm" pinned at C that only rotates (and scales for the hover pop); the
 * child carries the translate, its own turn and its non-uniform scale. Turning
 * the arm while the child translates is what traces the swirl, so the two
 * transforms must stay separate. The whole choreography is per-property
 * transitions switched by state, the delays making the sequence.
 */

/* The card box. Every petal is this box scaled down, so one element and one
   polygon path serve both the petal and the card. */
const W = 340;
const H = 96;

const CENTRE_R = 235;
const DISK_R = 185;
/* The centre's scale at rest; hovered, focused or open it is 1. */
const REST = 0.88;
/* Petals start this far out from C, under the centre's edge. */
const BASE = 135;
const FRONT = { len: 240, wid: 98 };
const BACK = { len: 200, wid: 84 };
/* At rest the petals shrink back under the centre. */
const TUCK = { dist: CENTRE_R * 0.62, sx: 0.2, sy: 0.3 };

/* The turn that brings the hidden petals down onto the page: six slots, so
   the ring settles looking as it started, and far enough that even the
   highest project petal reaches PEEL_AT before the turn ends. */
const SPIN = 135;
/* Where a project petal peels off the ring: the second front slot below the
   rule, 33.75° (0° points right along it, angles growing clockwise), a little
   past 4 o'clock. */
const PEEL_AT = 33.75;
const RING = Array.from({ length: 16 }, (_, k) => 11.25 + 22.5 * k);
/* The four slots in the hidden top-right quarter, highest first: the highest
   petal becomes the top card, so the cards fill in line without crossing. */
const PROJECT_ANGLES = [281.25, 303.75, 326.25, 348.75];

/* Open, on a wide screen: each card's left edge and vertical centre, from C. */
const WIDE_AT: [number, number][] = [
  [384, 57],
  [281, 188],
  [213, 319],
  [11, 450],
];

/* Below this width the cards stack in a column under the flower. Keep in
   step with the --flower-kw steps in globals.css. */
const COMPACT_QUERY = '(max-width: 47.49rem)';
const GUTTER = 16;

const RING_EASE: [number, number, number, number] = [0.45, 0, 0.55, 1];
const RING_CURVE = `cubic-bezier(${RING_EASE.join(',')})`;
const SPRING = 'cubic-bezier(.3,1.4,.5,1)';
const SPROUT = 'cubic-bezier(.3,1.45,.5,1)';
const RETRACT = 'cubic-bezier(.5,0,.75,0)';
const OPEN_MS = 1800;
/* Each step of the open, as [start after the petal peels, duration]: the
   swirl as a petal, the reshape into the leaf, the recolour, the content. */
const STEP = {
  swirl: [0, 900],
  shape: [520, 620],
  colour: [1080, 320],
  content: [1300, 280],
} as const;
/* The close is the open played backwards, this much faster. */
const CLOSE_PACE = 0.65;
/* Crossing from the centre onto a petal leaves one and enters the other. */
const LEAVE_MS = 60;

/* The centre's call to action: the home button's glint, first once the page
   has settled, then every so often, a few times at most. It stops for good
   once the flower has been hovered, focused or opened. */
const GLINT_FIRST_MS = 2500;
const GLINT_EVERY_MS = 10000;
const GLINT_TIMES = 3;

/* --- Shapes --------------------------------------------------------------- */
/* Petal and card are both 68-point polygons, clockwise from the right-middle
   (index 34 the left-middle on both), so clip-path interpolates between them. */

type Pt = [number, number];

const poly = (pts: Pt[]) =>
  `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(', ')})`;

const bez = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const m = 1 - t;
  return [
    m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0],
    m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1],
  ];
};

/* Half a petal, tip to base: it swells from the centre, then pinches into a
   flared, pointed tip. u runs 0 (base) to 1 (tip), y is the half-width. */
const PETAL_HALF: Pt[] = (() => {
  const A: [Pt, Pt, Pt, Pt] = [[1, 0], [0.92, 0.03], [0.85, 0.32], [0.7, 0.4]];
  const B: [Pt, Pt, Pt, Pt] = [[0.7, 0.4], [0.56, 0.5], [0.22, 0.46], [0, 0]];
  const out: Pt[] = [];
  for (let k = 0; k < 17; k++) out.push(bez(...A, k / 17));
  for (let k = 0; k < 17; k++) out.push(bez(...B, k / 17));
  out.push([0, 0]);
  return out;
})();

const petalPts = (u0: number, u1: number, ys: number): Pt[] => {
  const half = PETAL_HALF.map(([u, y]): Pt => [u0 + (u1 - u0) * u, y * ys]);
  const pts = half.slice();
  for (let k = 33; k >= 1; k--) pts.push([half[k][0], -half[k][1]]);
  return pts.map(([u, y]): Pt => [u * W, (0.5 + y) * H]);
};

/* The card: a leaf, big rounded top-left and bottom-right corners and small
   top-right and bottom-left ones. Points pack into the corners and thin out
   on the straight edges, so the curves render smooth. */
const leaf = (w: number, h: number, off: number, R: number, r: number): Pt[] => {
  const pts: Pt[] = [];
  const line = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let k = 0; k < n; k++) pts.push([x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]);
  };
  const arc = (cx: number, cy: number, rr: number, a0: number, a1: number, n: number) => {
    for (let k = 0; k < n; k++) {
      const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
  };
  line(w, h / 2, w, h - R, 2);
  arc(w - R, h - R, R, 0, 90, 16);
  line(w - R, h, r, h, 6);
  arc(r, h - r, r, 90, 180, 8);
  line(0, h - r, 0, h / 2, 2);
  line(0, h / 2, 0, R, 2);
  arc(R, R, R, 180, 270, 16);
  line(R, 0, w - r, 0, 6);
  arc(w - r, r, r, 270, 360, 8);
  line(w, r, w, h / 2, 2);
  return pts.map(([x, y]): Pt => [x + off, y + off]);
};

const PETAL_OUTER = poly(petalPts(0, 1, 1));
const PETAL_INNER = poly(petalPts(0.1, 0.84, 0.72));
const CARD_OUTER = poly(leaf(W, H, 0, 48, 8));
/* Inset 1px: the outer layer showing round it is the card's hairline border. */
const CARD_INNER = poly(leaf(W - 2, H - 2, 1, 47, 7));

/* --- Timing --------------------------------------------------------------- */

/** When (0..1 of the duration) a cubic-bezier easing reaches a given progress. */
function timeAt(progress: number, [x1, y1, x2, y2]: [number, number, number, number]) {
  const curve = (t: number, a: number, b: number) =>
    3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2;
    if (curve(mid, y1, y2) < progress) lo = mid;
    else hi = mid;
  }
  return curve((lo + hi) / 2, x1, x2);
}

/* Each project petal peels off when the spin carries it round to PEEL_AT,
   having crossed the rule and ridden a sixth of a turn in full view. */
const SWIRL_DELAY = PROJECT_ANGLES.map((a0) => {
  const peel = Math.min(1, Math.max(0, (PEEL_AT + 360 - a0) / SPIN));
  return Math.round(OPEN_MS * timeAt(peel, RING_EASE));
});

/* When the open's last step ends: the top card's content fading in. */
const OPEN_END = Math.max(...SWIRL_DELAY) + STEP.content[0] + STEP.content[1];

/** Where an open step that runs from `start` for `ms` falls in the close: the
 * open run backwards and sped up, so what happened last now happens first. */
const backwards = (start: number, ms: number) => ({
  delay: Math.max(0, Math.round((OPEN_END - start - ms) * CLOSE_PACE)),
  ms: Math.round(ms * CLOSE_PACE),
});

/** A cubic-bezier played backwards. */
const reverse = ([x1, y1, x2, y2]: readonly number[]) =>
  `cubic-bezier(${1 - x2},${1 - y2},${1 - x1},${1 - y1})`;

const SWIRL_EASE = [0.35, 0.1, 0.25, 1] as const;
const SHAPE_EASE = [0.45, 0, 0.25, 1] as const;
const COLOUR_EASE = [0.25, 0.1, 0.25, 1] as const;
const curve = (e: readonly number[]) => `cubic-bezier(${e.join(',')})`;

/* The close's whole length: until then its timings apply, the flower stays
   in bloom, and hover waits to go back to its quick spring. */
const CLOSING_MS = Math.round(OPEN_END * CLOSE_PACE) + 100;
const RING_BACK = backwards(0, OPEN_MS);
const SCRIM_BACK = backwards(0, 350);

const rad = (deg: number) => (deg * Math.PI) / 180;

/* --- Layout --------------------------------------------------------------- */

/* k: the flower's scale on this screen, --flower-k from globals.css. */
type View = { width: number; height: number; top: number; k: number };
type Landing = { x: number; y: number; scale: number };

/** Where each card's centre lands, in page px from C, and its scale. */
function landings(count: number, view: View, compact: boolean): Landing[] {
  /* Room below C, keeping a gutter off the bottom of the screen. */
  const room = view.height - view.top - GUTTER;

  if (!compact) {
    const at = WIDE_AT.slice(0, count);
    const first = at[0][1];
    const last = at[at.length - 1][1];
    /* A short window draws the cards closer together, never overlapping. */
    const squeeze =
      last + H / 2 > room && last > first
        ? Math.max((H + 8) / ((last - first) / (count - 1)), (room - H / 2 - first) / (last - first))
        : 1;
    return at.map(([x, y]) => ({ x: x + W / 2, y: first + (y - first) * Math.min(1, squeeze), scale: 1 }));
  }

  /* A column under the flower, scaled down only where 340px won't fit. */
  const scale = Math.min(1, (view.width - 2 * GUTTER) / W);
  const step = (H + 10) * scale;
  let y0 = CENTRE_R * view.k + 12 + (H * scale) / 2;
  const bottom = y0 + (count - 1) * step + (H * scale) / 2;
  if (bottom > room) y0 = Math.max((H * scale) / 2 + 8, y0 - (bottom - room));
  return Array.from({ length: count }, (_, i) => ({
    x: GUTTER + (W * scale) / 2,
    y: y0 + i * step,
    scale,
  }));
}

function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/* --- Component ------------------------------------------------------------ */

type FlowerNavProps = {
  projects: Project[];
  selected: number;
  /** A card was chosen. The menu closes itself. */
  onPick: (index: number) => void;
};

export default function FlowerNav({ projects, selected, onPick }: FlowerNavProps) {
  const [open, setOpen] = useState(false);
  /* True while the close's timings apply (see CLOSING_MS). */
  const [closing, setClosing] = useState(false);
  /* Hover or focus on the flower while closed. */
  const [flowerHot, setFlowerHot] = useState(false);
  /* The card under the pointer or focus, while open. */
  const [hot, setHot] = useState(-1);
  const [view, setView] = useState<View>({ width: 1200, height: 800, top: 0, k: 1 });
  const compact = useMedia(COMPACT_QUERY);
  const still = useMedia('(prefers-reduced-motion: reduce)');

  const layer = useRef<HTMLDivElement>(null);
  const centre = useRef<HTMLButtonElement>(null);
  const glint = useRef<HTMLSpanElement>(null);
  /* Set once the flower has been hovered, focused or opened: no more glints. */
  const found = useRef(false);
  const closingTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);

  /* The flower hangs from the header's rule and rises into the screen's corner
     as the header scrolls away: --flower-top is the rule's distance from the
     top of the view, never less than zero. */
  useLayoutEffect(() => {
    const el = layer.current;
    const header = document.querySelector('header');
    if (!el || !header) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const top = Math.round(Math.max(0, header.getBoundingClientRect().bottom));
      el.style.setProperty('--flower-top', `${top}px`);
      const k = parseFloat(getComputedStyle(el).getPropertyValue('--flower-k')) || 1;
      setView((prev) =>
        prev.top === top && prev.k === k && prev.width === window.innerWidth && prev.height === window.innerHeight
          ? prev
          : { width: window.innerWidth, height: window.innerHeight, top, k },
      );
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(closingTimer.current);
      window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (flowerHot || open) found.current = true;
  }, [flowerHot, open]);

  /* A hidden tab doesn't spend a glint: the next one waits for it to show. */
  useEffect(() => {
    if (still) return;
    let left = GLINT_TIMES;
    let timer = 0;
    let sweep: Animation | undefined;
    const next = (ms: number) => {
      timer = window.setTimeout(play, ms);
    };
    const play = () => {
      if (found.current || !glint.current) return;
      if (document.hidden) {
        document.addEventListener('visibilitychange', () => next(GLINT_FIRST_MS), { once: true });
        return;
      }
      sweep = shimmer(glint.current);
      if (--left > 0) next(GLINT_EVERY_MS);
    };
    next(GLINT_FIRST_MS);
    return () => {
      window.clearTimeout(timer);
      sweep?.cancel();
    };
  }, [still]);

  function setMenu(next: boolean) {
    window.clearTimeout(closingTimer.current);
    setOpen(next);
    setClosing(!next);
    setHot(-1);
    if (!next) closingTimer.current = window.setTimeout(() => setClosing(false), CLOSING_MS);
  }

  /* Escape closes from anywhere and hands focus back to the centre. */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenu(false);
      centre.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function flowerEnter() {
    window.clearTimeout(leaveTimer.current);
    setFlowerHot(true);
  }

  function flowerLeave() {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setFlowerHot(false), LEAVE_MS);
  }

  const mouse = (event: React.PointerEvent) => event.pointerType === 'mouse';
  const hoverHandlers = {
    onPointerEnter: (event: React.PointerEvent) => mouse(event) && flowerEnter(),
    onPointerLeave: (event: React.PointerEvent) => mouse(event) && flowerLeave(),
  };

  /* Reduced motion: every duration and delay 0, so open, close and hover are
     instant state swaps and nothing waits at opacity 0. */
  const tr = (prop: string, ms: number, ease: string, delay = 0) =>
    still ? 'none' : `${prop} ${ms}ms ${ease} ${delay}ms`;
  const join = (...parts: string[]) => (still ? 'none' : parts.join(', '));

  /* In bloom while open, through a close until it ends, and on hover. */
  const grown = open || closing || flowerHot;
  const flowerScale = grown ? 1 : REST;
  /* The bloom's own scale (CSS --flower-k): the cards' landings are in page
     px, so they are divided back out of it. */
  const k = view.k;

  const armTransition = open
    ? tr('transform', OPEN_MS, RING_CURVE)
    : closing
      ? tr('transform', RING_BACK.ms, RING_CURVE, RING_BACK.delay)
      : tr('transform', 320, SPRING);
  const arm = (theta: number, scale: number): CSSProperties => ({
    transform: `rotate(${theta}deg) scale(${scale})`,
    transition: armTransition,
  });

  /* Decorative petals: a slimmer, darker back ring between the front petals
     keeps the corner full once the project petals leave. The front petals the
     turn would bring into view (landing in the visible quarter) fold away as
     the flower opens, while they are still hidden above the rule, so the open
     flower shows only its back ring there. They sprout again only once a
     close has finished, if still hovered. */
  const decoAngles = RING.filter((a) => !PROJECT_ANGLES.includes(a));
  const decos = [
    ...RING.map((a, i) => ({ theta: a + 11.25, size: BACK, back: true, i })),
    ...decoAngles.map((a, i) => ({
      theta: a,
      size: FRONT,
      back: false,
      i: i + 1,
      landsInView: (a + SPIN) % 360 < 90,
    })),
  ];
  const petalPlace = (size: { len: number; wid: number }, out = grown) => {
    const sx = size.len / W;
    const sy = size.wid / H;
    return out
      ? { dist: BASE + size.len / 2, sx, sy }
      : { dist: TUCK.dist, sx: sx * TUCK.sx, sy: sy * TUCK.sy };
  };

  const landing = landings(projects.length, view, compact);
  const lit = open || flowerHot;

  return (
    <>
      {/* Clicking outside the cards closes the menu. */}
      <div
        aria-hidden="true"
        className={styles.scrim}
        data-open={open || undefined}
        style={{
          transition: open
            ? join(tr('opacity', 350, 'ease'), tr('visibility', 0, 'linear'))
            : join(
                tr('opacity', SCRIM_BACK.ms, 'ease', SCRIM_BACK.delay),
                tr('visibility', 0, 'linear', SCRIM_BACK.delay + SCRIM_BACK.ms),
              ),
        }}
        onClick={() => setMenu(false)}
      />

      <div ref={layer} className={styles.layer}>
        <div
          className={styles.bloom}
          onBlur={(event) => {
            /* Tabbing on past the last card, or back past the centre, closes it. */
            const next = event.relatedTarget as Node | null;
            if (open && next && !layer.current?.contains(next)) setMenu(false);
          }}
        >
          {/* First in the tab order, so the cards follow it; painted on top
              of the petals and cards by its z-index. */}
          <button
            ref={centre}
            type="button"
            className={styles.centre}
            aria-label="Projects menu"
            aria-expanded={open}
            aria-controls="projects-menu"
            data-hot={flowerHot || undefined}
            style={{
              width: CENTRE_R * 2,
              height: CENTRE_R * 2,
              left: -CENTRE_R,
              top: -CENTRE_R,
              transform: `scale(${flowerScale})`,
              transition: join(tr('transform', 320, SPRING), tr('background', 220, 'ease')),
            }}
            onClick={() => setMenu(!open)}
            onFocus={flowerEnter}
            onBlur={flowerLeave}
            {...hoverHandlers}
          >
            <span
              aria-hidden="true"
              className={styles.disk}
              style={{
                left: CENTRE_R - DISK_R,
                top: CENTRE_R - DISK_R,
                width: DISK_R * 2,
                height: DISK_R * 2,
                transition: tr('background', 220, 'ease'),
              }}
            />
            {/* The glint's band crosses the quarter that shows, under the label. */}
            <span
              ref={glint}
              aria-hidden="true"
              className={styles.glint}
              style={{ left: CENTRE_R, top: CENTRE_R, width: CENTRE_R, height: CENTRE_R }}
            />
            <span
              className={styles.label}
              style={{
                left: CENTRE_R + 22,
                top: CENTRE_R + 56,
                color: lit ? 'var(--flower-label)' : 'var(--flower-label-rest)',
                transform: `rotate(${lit ? -5 : 0}deg)`,
                transition: join(tr('transform', 320, SPRING), tr('color', 220, 'ease')),
              }}
            >
              Projects
            </span>
          </button>

          {decos.map((d) => {
            const out = 'landsInView' in d && d.landsInView ? grown && !open && !closing : grown;
            const place = petalPlace(d.size, out);
            const sprout = out
              ? tr('transform', 520, SPROUT, open ? 0 : (d.i % 8) * 22)
              : tr('transform', open ? 420 : 260, RETRACT);
            return (
              <div
                key={`${d.back ? 'b' : 'f'}${d.theta}`}
                aria-hidden="true"
                className={styles.arm}
                style={arm(open ? d.theta + SPIN : d.theta, open ? 1 : flowerScale)}
              >
                <div
                  className={styles.box}
                  style={{
                    transform: `translate(${place.dist}px, 0px) rotate(0deg) scale(${place.sx}, ${place.sy})`,
                    transition: sprout,
                  }}
                >
                  <span
                    className={styles.petalHit}
                    style={{
                      clipPath: PETAL_OUTER,
                      background: d.back ? 'var(--flower-petal-back)' : 'var(--flower-petal)',
                    }}
                    onClick={() => setMenu(!open)}
                    {...hoverHandlers}
                  />
                  <span
                    className={styles.fill}
                    style={{
                      clipPath: PETAL_INNER,
                      background: d.back ? 'var(--flower-petal-back-inner)' : 'var(--flower-petal-inner)',
                    }}
                  />
                </div>
              </div>
            );
          })}

          <nav
            id="projects-menu"
            aria-label="Projects"
            aria-describedby="projects-menu-intro"
            /* Closed, the cards are tucked above the rule: out of the tab order
               and the a11y tree. */
            inert={!open}
          >
            {/* No room for it on screen; read with the list. */}
            <p id="projects-menu-intro" className="visuallyHidden">
              {COPY.projects.intro}
            </p>
            {projects.map((project, i) => {
              const a0 = PROJECT_ANGLES[i] ?? PROJECT_ANGLES[PROJECT_ANGLES.length - 1];
              const swirl = SWIRL_DELAY[i] ?? 0;
              const turned = a0 + SPIN;
              /* The card's centre in the arm's frame at the end of the spin,
                 and the turn that cancels the arm's so the card lands level. */
              const { x, y, scale } = landing[i];
              const vx = x / k;
              const vy = y / k;
              const tx = vx * Math.cos(rad(turned)) + vy * Math.sin(rad(turned));
              const ty = -vx * Math.sin(rad(turned)) + vy * Math.cos(rad(turned));
              let psi = -(turned % 360);
              if (psi <= -180) psi += 360;
              const place = petalPlace(FRONT);
              const isHot = open && hot === i;
              const settled = hot >= 0;

              const transform = open
                ? `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${psi.toFixed(2)}deg) scale(${(scale / k).toFixed(4)}, ${(scale / k).toFixed(4)})`
                : `translate(${place.dist}px, 0px) rotate(0deg) scale(${place.sx}, ${place.sy})`;
              /* Open: swirl as a petal, then reshape into the leaf, then
                 recolour, then show the content, each step readable on its
                 own. Close: the same steps backwards, so each petal rejoins
                 the ring just as the turning flower brings its slot round. */
              const step = (
                prop: string,
                [at, ms]: readonly [number, number],
                ease: readonly number[] | 'ease',
                now = false,
              ) => {
                const forward = ease === 'ease' ? 'ease' : curve(ease);
                if (open) return tr(prop, ms, forward, now ? 0 : swirl + at);
                const back = backwards(swirl + at, ms);
                const backEase = reverse(ease === 'ease' ? COLOUR_EASE : ease);
                return tr(prop, back.ms, backEase, closing ? back.delay : 0);
              };
              const swirlTransition = step('transform', STEP.swirl, SWIRL_EASE);
              const shapeTransition = join(
                step('background', STEP.colour, 'ease', settled),
                step('clip-path', STEP.shape, SHAPE_EASE),
              );
              const contentTransition = step('opacity', STEP.content, 'ease', settled);
              const content: CSSProperties = { opacity: open ? 1 : 0, transition: contentTransition };
              const current = i === selected;

              return (
                <div
                  key={project.slug}
                  className={styles.arm}
                  style={arm(open ? turned : a0, open ? 1 : flowerScale)}
                >
                  <a
                    href={`/projects/#${project.slug}`}
                    className={styles.card}
                    aria-current={current ? 'page' : undefined}
                    style={{ transform, transition: swirlTransition }}
                    onClick={(event) => {
                      /* New-tab and other modified clicks keep the link's own behaviour. */
                      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                        return;
                      }
                      event.preventDefault();
                      setMenu(false);
                      onPick(i);
                    }}
                    onPointerEnter={() => open && setHot(i)}
                    onPointerLeave={() => open && setHot(-1)}
                    onFocus={() => open && setHot(i)}
                    onBlur={() => setHot(-1)}
                  >
                    <span
                      aria-hidden="true"
                      className={styles.fill}
                      style={{
                        clipPath: open ? CARD_OUTER : PETAL_OUTER,
                        background: open ? (isHot ? 'var(--accent)' : 'var(--border)') : 'var(--flower-petal)',
                        transition: shapeTransition,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className={styles.fill}
                      style={{
                        clipPath: open ? CARD_INNER : PETAL_INNER,
                        background: open
                          ? isHot
                            ? 'var(--surface-strong)'
                            : 'var(--surface)'
                          : 'var(--flower-petal-inner)',
                        transition: shapeTransition,
                      }}
                    />
                    {/* Decorative: the title carries the name. */}
                    <span aria-hidden="true" className={styles.mark} style={content}>
                      {project.mark && 'src' in project.mark ? (
                        <img src={project.mark.src} alt="" width={32} height={32} />
                      ) : project.mark ? (
                        <span className={styles.emoji}>{project.mark.emoji}</span>
                      ) : null}
                    </span>
                    <span className={styles.text} style={content}>
                      <span className={styles.name}>{project.name}</span>
                      <span className={styles.tagline}>{project.tagline}</span>
                    </span>
                  </a>
                </div>
              );
            })}
          </nav>

        </div>
      </div>
    </>
  );
}
