import type { Metadata } from 'next';

import Figure from '@/components/Figure';
import PhotoPile from '@/components/PhotoPile';
import HOME_PHOTOS from '@/content/home-photos.json';
import { COPY, IMAGES } from '@/content/site';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'About',
  alternates: { canonical: '/about/' },
  description:
    "Katie O'Connor lives in Avondale, Chicago, with two cats and a guinea pig, and builds AI-native side projects.",
};

/* The page that was Home's hero: the heading flips in, the headshot is tossed
   onto the table and the photo pile deals on top of it, once per full load
   (motion.ts enterPage). */
export default function AboutPage() {
  return (
    <section className={styles.about} data-enter-once="about">
      {/* The pile first in source order, so it stacks above the text once
          the columns collapse. Its prints come from home-images/ via
          `npm run home-photos`. */}
      <PhotoPile photos={HOME_PHOTOS}>
        <Figure src={IMAGES.headshot.src} alt={IMAGES.headshot.alt} variant="portrait" priority toss />
      </PhotoPile>

      <div className={styles.right}>
        {/* The flip turns each child in on its own cue: one word, one span. */}
        <h1 className={styles.heading} data-flip-heading="">
          <span className={styles.word}>About</span>
        </h1>
        <p className={styles.body}>{COPY.about.body}</p>
        <p className={styles.caption}>{COPY.about.caption}</p>
      </div>
    </section>
  );
}
