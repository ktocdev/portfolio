'use client';

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';

import Carousel from './Carousel';
import FactsGrid from './FactsGrid';
import ProjectsNav from './ProjectsNav';
import PhotoTable from './PhotoTable';
import type { LeadShot, Note, Project, SpecGroup } from '@/content/projects';
import { flipHeading } from '@/lib/flipHeading';
import { PANE_ENTER, prefersReducedMotion, staggerZones, zonesOf } from '@/lib/motion';
import styles from './ProjectsBrowser.module.css';

type ProjectsBrowserProps = {
  projects: Project[];
};

const LINKS_TITLE = 'Links';
const SPECS_TITLE = 'Tech Stack';
const ABOUT_TITLE = 'About';

export default function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  /* Selection is local UI state mirrored into the URL hash (/projects/#gps3),
     so a project can be linked to directly and back/forward restore it. The
     case study is open by default, and prerendered that way. */
  const [selected, setSelected] = useState(0);
  const detail = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  /* Set by a user-driven switch (click, keys, back/forward). The hash read on
     mount leaves it false: the page-level enter already covers first paint. */
  const animateSwitch = useRef(false);
  const project = projects[selected];
  const paras = project.paras ?? [project.description];
  /* A logo stands in for the company's name at the start of the title. */
  const logo = project.logo && project.name.startsWith(project.logo.alt) ? project.logo : undefined;
  const titleWords = (logo ? project.name.slice(logo.alt.length) : project.name)
    .split(' ')
    .filter(Boolean);

  const prose =
    paras.length || project.notes?.length ? (
      <div className={styles.prose} data-zones="">
        {paras.length ? (
          <div className={styles.paras}>
            {paras.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        ) : null}

        {project.notes?.length ? (
          <ul role="list" aria-label="Case study notes" className={styles.notes}>
            {project.notes.map((note, i) => (
              <NoteItem key={`${note.kind}-${i}`} note={note} />
            ))}
          </ul>
        ) : null}
      </div>
    ) : null;

  const linksList = project.links.length ? (
    <div className={styles.links}>
      {project.links.map((link, i) => {
        /* describedby, not link text: a badge in the link text would be
           underlined and clickable, and screen readers strip links from
           their surrounding context (e.g. tabbing, links list). */
        const badgeId = link.badge ? `${project.slug}-link-${i}-badge` : undefined;

        return (
          <span key={link.href} className={styles.linkItem}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener"
              aria-describedby={badgeId}
              className={styles.link}
            >
              {link.label} <span aria-hidden="true">↗</span>
              <span className="visuallyHidden"> (opens in a new tab)</span>
            </a>
            {link.badge ? (
              <span id={badgeId} className={styles.linkBadge}>
                {link.badge}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  ) : null;

  /* Projects with specs are laid out in titled parts (specs, about, links)
     rather than links and story straight under the carousel. With several
     parts, links down to each so the later ones aren't lost. Scripted, not
     plain #fragments: the hash names the selected project, and a fragment
     would switch it. */
  const parted = Boolean(project.specs?.length);
  const linksId = `${project.slug}-links`;
  const specsId = `${project.slug}-specs`;
  const aboutId = `${project.slug}-about`;
  const jumpTargets = [
    ...(parted
      ? [
          { id: specsId, title: SPECS_TITLE },
          ...(prose ? [{ id: aboutId, title: ABOUT_TITLE }] : []),
          ...(project.links.length ? [{ id: linksId, title: LINKS_TITLE }] : []),
        ]
      : []),
    ...(project.sections ?? []).map((section, s) => ({
      id: `${project.slug}-section-${s}`,
      title: section.title,
    })),
  ];
  const jump =
    jumpTargets.length > 1 ? (
      <nav aria-label={project.jumpLabel ?? 'On this page'} className={styles.jump}>
        {project.jumpLabel ? (
          <span aria-hidden="true" className={styles.jumpLabel}>
            {project.jumpLabel}
          </span>
        ) : null}
        {jumpTargets.map((target) => (
          <a
            key={target.id}
            href={`#${project.slug}`}
            className={styles.jumpLink}
            onClick={(event) => {
              event.preventDefault();
              const heading = document.getElementById(target.id);
              heading?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
              heading?.focus({ preventScroll: true });
            }}
          >
            {target.title} <span aria-hidden="true">↓</span>
          </a>
        ))}
      </nav>
    ) : null;

  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      const index = projects.findIndex((item) => item.slug === slug);
      setSelected(index === -1 ? 0 : index);
    };
    const onPopState = () => {
      animateSwitch.current = true;
      fromHash();
    };
    fromHash();
    /* Back/forward between hashes fires popstate, not hashchange, once
       pushState is involved. */
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [projects]);

  /* Switching projects flips the new name in, as the home heading enters,
     while the rest of the column rises — faster than the page's rise, since
     it answers a click. */
  useLayoutEffect(() => {
    if (!animateSwitch.current) return;
    animateSwitch.current = false;
    const heading = title.current;
    if (!detail.current || !heading || prefersReducedMotion()) return;
    const cancelFlip = flipHeading(heading, () => {});
    const cancelRise = staggerZones(
      zonesOf(detail.current).filter((zone) => zone !== heading),
      PANE_ENTER,
    );
    return () => {
      cancelFlip();
      cancelRise();
    };
  }, [project.slug]);

  /* Section headings flip in the first time each scrolls into view. GSAP
     loads with the first one, as the page's own entrance loads it. */
  useEffect(() => {
    const root = detail.current;
    if (!root || prefersReducedMotion()) return;
    const cancels: (() => void)[] = [];
    let live = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          import('@/lib/flipHeading').then(({ flipHeading }) => {
            if (live) cancels.push(flipHeading(entry.target as HTMLElement, () => {}));
          });
        }
      },
      /* Starts just as the heading's top edge comes up into the view. */
      { rootMargin: '0px 0px -8% 0px' },
    );
    root.querySelectorAll('[data-flip-on-view]').forEach((heading) => observer.observe(heading));
    return () => {
      live = false;
      observer.disconnect();
      cancels.forEach((cancel) => cancel());
    };
  }, [project.slug]);

  /* No element carries the bare slug as its id (the panel is prefixed),
     so the browser never scroll-jumps on the hash. */
  function select(index: number) {
    if (index !== selected) animateSwitch.current = true;
    setSelected(index);
    const hash = `#${projects[index].slug}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  }

  /* Picking a card (the menu closes itself) starts the new project from
     its top, with focus on it. */
  function pick(index: number) {
    select(index);
    detail.current?.focus({ preventScroll: true });
    const top = detail.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  return (
    /* data-enter-stagger: the page's entrance flips the title while the
       detail's zones (data-zones, below) rise one after another. */
    <section className={styles.projects} data-enter-stagger="">
      {/* The project list: a circle in the top-left corner, hanging from the
          header's rule. Its cards link to each project's hash. */}
      <ProjectsNav projects={projects} selected={selected} onPick={pick} />

      {/* The page's heading for screen readers; on screen the project's own
          title leads. */}
      <h1 className="visuallyHidden">Projects</h1>

      {/* Named by its own title. Picking a project moves focus here. No live
          region: announcing the swap would read the carousel, the prose, the
          facts and the notes. */}
      <article
        ref={detail}
        id={`panel-${project.slug}`}
        aria-labelledby={`title-${project.slug}`}
        tabIndex={-1}
        className={styles.detail}
        data-zones=""
      >
        {/* Words in their own boxes for the flip; see flipHeading.ts. */}
        <h2
          ref={title}
          id={`title-${project.slug}`}
          className={styles.title}
          data-flip-heading=""
          data-logo={logo ? '' : undefined}
          data-logo-only={logo && titleWords.length === 0 ? '' : undefined}
        >
          {logo ? (
            /* Both themes' artwork, one hidden by CSS, so the right one shows
               on first paint with no script. Its alt text reads as the words
               it stands in for. */
            <span className={`${styles.word} ${styles.logo}`}>
              {(['light', 'dark'] as const).map((theme) => (
                <img
                  key={theme}
                  src={logo[theme]}
                  alt={theme === 'light' ? logo.alt : ''}
                  width={logo.width}
                  height={logo.height}
                  data-theme-art={theme}
                />
              ))}
            </span>
          ) : null}
          {titleWords.map((word, i) => (
            <Fragment key={`${word}-${i}`}>
              {i > 0 || logo ? ' ' : null}
              <span className={styles.word}>{word}</span>
            </Fragment>
          ))}
        </h2>

        {project.role ? <p className={styles.role}>{project.role}</p> : null}

        {project.slides?.length ? (
          /* Keyed so switching projects remounts: index resets, videos unmount. */
          <Carousel key={project.slug} slides={project.slides} projectName={project.name} />
        ) : null}

        {project.status ? <p className={styles.status}>{project.status}</p> : null}

        {parted ? (
          <>
            {jump}
            <Part key={specsId} id={specsId} title={SPECS_TITLE}>
              {/* The same shaded panel as a case-study part's specs. */}
              <div className={styles.sectionSpecs}>
                <SpecList specs={project.specs ?? []} />
              </div>
            </Part>
            {prose ? (
              <Part key={aboutId} id={aboutId} title={ABOUT_TITLE} ruled={Boolean(linksList)}>
                {prose}
              </Part>
            ) : null}
            {linksList ? (
              <Part key={linksId} id={linksId} title={LINKS_TITLE}>
                {linksList}
              </Part>
            ) : null}
          </>
        ) : (
          <>
            {linksList}
            {prose}
            {jump}
          </>
        )}

        {/* A case study's parts, each under its own heading: its screenshot
            and facts side by side, then its cards. Each part's children rise
            in turn on entry (data-zones). */}
        {project.sections?.map((section, s) => (
          <Part key={`${project.slug}-${section.title}`} id={`${project.slug}-section-${s}`} title={section.title}>
            {section.intro ? <p className={styles.sectionIntro}>{section.intro}</p> : null}
            {section.leadShot || section.facts?.length ? (
              <div className={styles.lead} data-zones="">
                {section.leadShot ? <LeadShotFigure shot={section.leadShot} /> : null}
                {section.facts?.length ? <FactsGrid facts={section.facts} /> : null}
              </div>
            ) : null}
            <PhotoTable
              stories={section.stories}
              intros={section.groupIntros}
              note={section.note}
            />
            {section.specs?.length ? (
              <div className={styles.sectionSpecs}>
                <h4 className={styles.specsSubtitle}>{SPECS_TITLE}</h4>
                <SpecList specs={section.specs} />
              </div>
            ) : null}
          </Part>
        ))}
      </article>
    </section>
  );
}

/** One titled part of the page. Its heading flips in like the title as it
 * scrolls into view (words in their own boxes for the flip), and is where a
 * jump link lands. */
function Part({
  id,
  title,
  ruled,
  children,
}: {
  id: string;
  title: string;
  /** Closes with a rule, setting the part after it apart. */
  ruled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={ruled ? `${styles.caseSection} ${styles.ruled}` : styles.caseSection}
      aria-labelledby={id}
      data-zones=""
    >
      <h3 id={id} className={styles.sectionTitle} tabIndex={-1} data-flip-on-view="">
        {title.split(' ').map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? ' ' : null}
            <span className={styles.word}>{word}</span>
          </Fragment>
        ))}
      </h3>
      {children}
    </section>
  );
}

/** What the work was built with: one row per layer, its label beside its items. */
function SpecList({ specs }: { specs: SpecGroup[] }) {
  return (
    <dl className={styles.specs}>
      {specs.map((group) => (
        <div key={group.label} className={styles.specGroup}>
          <dt className={styles.specLabel}>{group.label}</dt>
          <dd>
            <ul role="list" className={styles.specItems}>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A screenshot of the work, with its phone view overlapping the corner. */
function LeadShotFigure({ shot }: { shot: LeadShot }) {
  return (
    <figure className={styles.shot} data-rise="photo">
      <span className={styles.shotFrame}>
        <img
          className={styles.shotMain}
          src={shot.main.src}
          alt={shot.main.alt}
          width={shot.main.width}
          height={shot.main.height}
        />
        {shot.inset ? (
          <img
            className={styles.shotInset}
            src={shot.inset.src}
            alt={shot.inset.alt}
            width={shot.inset.width}
            height={shot.inset.height}
          />
        ) : null}
      </span>
      <figcaption className={styles.shotCaption}>{shot.caption}</figcaption>
    </figure>
  );
}

/**
 * Five item types share one list. Everything except `text` hangs back to the
 * left margin and drops its marker, so headings and `para` read as structure
 * or prose rather than as bullets.
 */
function NoteItem({ note }: { note: Note }) {
  if (note.kind === 'heading') {
    return <li className={styles.noteHeading}>{note.text}</li>;
  }

  if (note.kind === 'subheading') {
    return <li className={styles.noteSubheading}>{note.text}</li>;
  }

  if (note.kind === 'disclosure') {
    return <li className={styles.noteDisclosure}>{note.text}</li>;
  }

  if (note.kind === 'para') {
    return <li className={styles.notePara}>{note.text}</li>;
  }

  return (
    <li className={styles.noteText}>
      {note.text}
      {note.link ? (
        <>
          {' '}
          <a href={note.link.href} target="_blank" rel="noopener" className={styles.noteLink}>
            {note.link.label}
            {' '}
            <span aria-hidden="true">↗</span>
            <span className="visuallyHidden"> (opens in a new tab)</span>
          </a>
        </>
      ) : null}
      {note.subs?.length ? (
        <ul className={styles.noteSubs}>
          {note.subs.map((sub) => (
            <li key={sub}>{sub}</li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
