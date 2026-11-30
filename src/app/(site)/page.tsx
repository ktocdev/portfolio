import type { Metadata } from 'next';
import Link from 'next/link';

import ButtonLink from '@/components/ButtonLink';
import StoryIcon from '@/components/StoryIcon';
import { PITCH, PITCH_CLOSE, PITCH_HERO } from '@/content/pitch';
import styles from './page.module.css';

/* Title and description come from the root layout's defaults. */
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/*
 * The pitch: a hero with an index, then one section per offer, then a close.
 * The page scrolls: each offer's heading holds in place beside its proof
 * while that section passes, and the proof rises in as it comes into view
 * (CSS scroll-driven animations, where supported and motion is allowed).
 *
 * The hero comes first: PageTransition enters a page's first element, so the
 * hero rises on arrival and the sections below wait for the scroll.
 */
export default function HomePage() {
  return (
    <>
      <section className={styles.hero} data-scroll-page="">
        <h1 className={styles.heading}>{PITCH_HERO.heading}</h1>
        <p className={styles.lead}>{PITCH_HERO.lead}</p>
        {/* The index of offers is hidden for now; restore it to bring it back.
        <nav aria-label="What I offer">
          <ol className={styles.index}>
            {PITCH.map((section, i) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className={styles.indexLink}>
                  <span className={styles.number}>{String(i + 1).padStart(2, '0')}</span>
                  {section.short}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        */}
      </section>

      {PITCH.map((section, i) => (
        <section key={section.id} id={section.id} className={styles.offer} aria-labelledby={`${section.id}-heading`}>
          <div className={styles.intro}>
            <p className={styles.number} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 id={`${section.id}-heading`} className={styles.offerHeading}>
              {section.heading}
            </h2>
            <p className={styles.pitch}>{section.pitch}</p>
            <Link href={section.link.href} className={styles.more}>
              {section.link.label}&nbsp;<span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className={styles.detail}>
            <dl className={styles.stats}>
              {section.stats.map((stat) => (
                <div key={stat.value} className={`${styles.stat} ${styles.reveal}`}>
                  <dt className={styles.statLabel}>{stat.label}</dt>
                  <dd className={styles.statValue}>{stat.value}</dd>
                </div>
              ))}
            </dl>
            <ul className={styles.proof}>
              {section.proof.map((point) => (
                <li key={point.text} className={styles.reveal}>
                  <StoryIcon name={point.icon} className={styles.proofIcon} />
                  <span>{point.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className={styles.close} aria-labelledby="close-heading">
        <h2 id="close-heading" className={styles.closeHeading}>
          {PITCH_CLOSE.heading}
        </h2>
        <p className={styles.lead}>{PITCH_CLOSE.lead}</p>
        <div className={styles.actions}>
          <ButtonLink href="/contact" glyph="→">
            {PITCH_CLOSE.contact}
          </ButtonLink>
          <Link href="/projects" className={styles.more}>
            {PITCH_CLOSE.projects}&nbsp;<span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
