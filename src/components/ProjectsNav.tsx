'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

import type { Project } from '@/content/projects';
import { COPY } from '@/content/site';
import { shimmer } from '@/lib/motion';
import styles from './ProjectsNav.module.css';

/*
 * The projects menu: a quarter of an indigo circle hangs from the header's
 * rule in the left corner. Hovering it (or clicking, for touch and keyboard)
 * reveals the project cards beside it, each fading in as it wipes open from
 * the top, one after another. Leaving the circle and the cards closes them.
 *
 * Everything is placed against one origin C, the circle's centre, which is
 * the top-left corner of the fixed layer.
 */

/* The card box, at full size. */
const W = 340;
const H = 96;

const CENTRE_R = 235;
const DISK_R = 185;
/* The circle's scale at rest; hovered, focused or open it is 1. */
const REST = 0.88;

/* Open, on a wide screen: each card's left edge and vertical centre, from C. */
const WIDE_AT: [number, number][] = [
  [384, 57],
  [281, 188],
  [213, 319],
  [11, 450],
];

/* Below this width the cards stack in a column under the circle. Keep in
   step with the --flower-kw steps in globals.css. */
const COMPACT_QUERY = '(max-width: 47.49rem)';
const GUTTER = 16;

const SPRING = 'cubic-bezier(.3,1.4,.5,1)';
const EASE_OUT = 'cubic-bezier(.2,.6,.2,1)';
/* The reveal: each card wipes open over this long, the next starting this
   much after it. The close is one quick fade. */
const REVEAL_MS = 360;
const REVEAL_STEP_MS = 160;
const HIDE_MS = 180;
/* Time to cross from the circle to a card (or between cards) before a
   hover-open menu closes. */
const LEAVE_MS = 720;

/* The circle's call to action: the home button's glint, first once the page
   has settled, then every so often, a few times at most. It stops for good
   once the circle has been hovered, focused or opened. */
const GLINT_FIRST_MS = 2500;
const GLINT_EVERY_MS = 10000;
const GLINT_TIMES = 3;

/* The wipe: clipped to nothing below the card's top edge, then to the whole
   card. The 6px of slack keeps the focus ring visible once it is open. */
const WIPE_SHUT = 'inset(-6px -6px 100% -6px)';
const WIPE_OPEN = 'inset(-6px -6px -6px -6px)';

/* --- Layout --------------------------------------------------------------- */

/* k: the circle's scale on this screen, --flower-k from globals.css. */
type View = { width: number; height: number; top: number; k: number };
type Landing = { left: number; top: number; scale: number };

/** Where each card's top-left corner sits, in page px from C, and its scale. */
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
    return at.map(([x, y]) => ({
      left: x,
      top: first + (y - first) * Math.min(1, squeeze) - H / 2,
      scale: 1,
    }));
  }

  /* A column under the circle, scaled down only where 340px won't fit. */
  const scale = Math.min(1, (view.width - 2 * GUTTER) / W);
  const step = (H + 10) * scale;
  let top0 = CENTRE_R * view.k + 12;
  const bottom = top0 + (count - 1) * step + H * scale;
  if (bottom > room) top0 = Math.max(8, top0 - (bottom - room));
  return Array.from({ length: count }, (_, i) => ({ left: GUTTER, top: top0 + i * step, scale }));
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

type ProjectsNavProps = {
  projects: Project[];
  selected: number;
  /** A card was chosen. The menu closes itself. */
  onPick: (index: number) => void;
};

export default function ProjectsNav({ projects, selected, onPick }: ProjectsNavProps) {
  const [open, setOpen] = useState(false);
  /* Hover or focus on the circle. */
  const [centreHot, setCentreHot] = useState(false);
  /* The card under the pointer or focus, while open. */
  const [hot, setHot] = useState(-1);
  const [view, setView] = useState<View>({ width: 1200, height: 800, top: 0, k: 1 });
  const compact = useMedia(COMPACT_QUERY);
  const still = useMedia('(prefers-reduced-motion: reduce)');

  const layer = useRef<HTMLDivElement>(null);
  const centre = useRef<HTMLButtonElement>(null);
  const glint = useRef<HTMLSpanElement>(null);
  /* Set once the circle has been hovered, focused or opened: no more glints. */
  const found = useRef(false);
  /* The mouse is over the circle or a card. */
  const pointerIn = useRef(false);
  const leaveTimer = useRef<number | undefined>(undefined);

  /* The circle hangs from the header's rule and rises into the screen's corner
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

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  useEffect(() => {
    if (centreHot || open) found.current = true;
  }, [centreHot, open]);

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
    window.clearTimeout(leaveTimer.current);
    setOpen(next);
    setHot(-1);
  }

  /* Escape closes from anywhere and hands focus back to the circle. */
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

  /* The mouse opens the menu on entering the circle or a card, and closes it
     a moment after leaving them all, unless keyboard focus is inside. */
  const mouse = (event: React.PointerEvent) => event.pointerType === 'mouse';
  function pointerEnter(event: React.PointerEvent) {
    if (!mouse(event)) return;
    pointerIn.current = true;
    window.clearTimeout(leaveTimer.current);
    setOpen(true);
  }
  function pointerLeave(event: React.PointerEvent) {
    if (!mouse(event)) return;
    pointerIn.current = false;
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => {
      if (!layer.current?.contains(document.activeElement) || document.activeElement === centre.current) {
        setMenu(false);
      }
    }, LEAVE_MS);
  }
  const hoverHandlers = { onPointerEnter: pointerEnter, onPointerLeave: pointerLeave };

  const tr = (prop: string, ms: number, ease: string, delay = 0) =>
    still ? 'none' : `${prop} ${ms}ms ${ease} ${delay}ms`;
  const join = (...parts: string[]) => (still ? 'none' : parts.join(', '));

  const lit = open || centreHot;
  const landing = landings(projects.length, view, compact);

  return (
    <>
      {/* Clicking outside the cards closes the menu. */}
      <div
        aria-hidden="true"
        className={styles.scrim}
        data-open={open || undefined}
        style={{
          transition: open
            ? join(tr('opacity', 280, 'ease'), tr('visibility', 0, 'linear'))
            : join(tr('opacity', HIDE_MS, 'ease'), tr('visibility', 0, 'linear', HIDE_MS)),
        }}
        onClick={() => setMenu(false)}
      />

      <div
        ref={layer}
        className={styles.layer}
        onBlur={(event) => {
          /* Tabbing on past the last card, or back past the circle, closes it. */
          const next = event.relatedTarget as Node | null;
          if (open && next && !layer.current?.contains(next)) setMenu(false);
        }}
      >
        <div className={styles.corner}>
          {/* First in the tab order, so the cards follow it. */}
          <button
            ref={centre}
            type="button"
            className={styles.centre}
            aria-label="Projects menu"
            aria-expanded={open}
            aria-controls="projects-menu"
            data-hot={lit || undefined}
            style={{
              width: CENTRE_R * 2,
              height: CENTRE_R * 2,
              left: -CENTRE_R,
              top: -CENTRE_R,
              transform: `scale(${lit ? 1 : REST})`,
              transition: join(tr('transform', 320, SPRING), tr('background', 220, 'ease')),
            }}
            /* A mouse already opened it on the way in; a click there keeps it
               open. Touch and keyboard toggle. */
            onClick={() => setMenu(pointerIn.current ? true : !open)}
            onFocus={() => setCentreHot(true)}
            onBlur={() => setCentreHot(false)}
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
        </div>

        <nav
          id="projects-menu"
          aria-label="Projects"
          aria-describedby="projects-menu-intro"
          /* Closed, the cards are hidden: out of the tab order and the a11y tree. */
          inert={!open}
        >
          {/* No room for it on screen; read with the list. */}
          <p id="projects-menu-intro" className="visuallyHidden">
            {COPY.projects.intro}
          </p>
          {projects.map((project, i) => {
            const { left, top, scale } = landing[i];
            const current = i === selected;
            /* Top card first on the way in; all together on the way out. */
            const style: CSSProperties = {
              left,
              top,
              transform: `scale(${scale})`,
              opacity: open ? 1 : 0,
              clipPath: open ? WIPE_OPEN : WIPE_SHUT,
              visibility: open ? 'visible' : 'hidden',
              transition: open
                ? join(
                    tr('opacity', REVEAL_MS, 'ease', i * REVEAL_STEP_MS),
                    tr('clip-path', REVEAL_MS, EASE_OUT, i * REVEAL_STEP_MS),
                    tr('visibility', 0, 'linear'),
                  )
                : join(
                    tr('opacity', HIDE_MS, 'ease'),
                    tr('clip-path', HIDE_MS, 'ease'),
                    tr('visibility', 0, 'linear', HIDE_MS),
                  ),
            };

            return (
              <a
                key={project.slug}
                href={`/projects/#${project.slug}`}
                className={styles.card}
                aria-current={current ? 'page' : undefined}
                data-hot={(open && hot === i) || undefined}
                style={style}
                onClick={(event) => {
                  /* New-tab and other modified clicks keep the link's own behaviour. */
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                    return;
                  }
                  event.preventDefault();
                  setMenu(false);
                  onPick(i);
                }}
                onPointerEnter={(event) => {
                  pointerEnter(event);
                  setHot(i);
                }}
                onPointerLeave={(event) => {
                  pointerLeave(event);
                  setHot(-1);
                }}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(-1)}
              >
                {/* Decorative: the title carries the name. */}
                <span aria-hidden="true" className={styles.mark}>
                  {project.mark && 'src' in project.mark ? (
                    <img src={project.mark.src} alt="" width={32} height={32} />
                  ) : project.mark ? (
                    <span className={styles.emoji}>{project.mark.emoji}</span>
                  ) : null}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{project.name}</span>
                  <span className={styles.tagline}>{project.tagline}</span>
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </>
  );
}
