import type { Metadata, Viewport } from 'next';
import { Young_Serif, Atkinson_Hyperlegible_Next, Atkinson_Hyperlegible_Mono } from 'next/font/google';
import localFont from 'next/font/local';

import CookieConsent from '@/components/CookieConsent';
import { IMAGES, SITE } from '@/content/site';

import './globals.css';

/* Fonts are downloaded and self-hosted at build time — no runtime request to
   Google, and no flash of fallback text. */
const display = Young_Serif({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-young-serif',
});

/* The build warns "Failed to find font override values" for both Atkinson
   faces: next/font has no metrics table for them, so it skips the synthetic
   size-matched fallback. Harmless — the plain fallback stack in globals.css
   applies — and there is no option that silences it. */
const body = Atkinson_Hyperlegible_Next({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-atkinson',
});

const mono = Atkinson_Hyperlegible_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-atkinson-mono',
});

/* The feature face, for the logo and the big headings: Baltime, a brush
   script by Khurasan Studio, free for personal and commercial use
   (src/fonts/baltime-license.txt). */
const baltime = localFont({
  src: '../fonts/baltime.ttf',
  weight: '400',
  display: 'swap',
  variable: '--font-baltime',
});

const DESCRIPTION =
  'Senior software engineer and design-systems architect in Chicago. Eleven years at Discovery Education across three generations of a component library.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    /* Kept under ~60 characters so search results don't truncate it; the
       full specialties list lives in the share card title below. */
    default: `${SITE.name} - ${SITE.role}`,
    template: `%s - ${SITE.name}`,
  },
  description: DESCRIPTION,
  openGraph: {
    title: `${SITE.name} - ${SITE.role} / ${SITE.specialties.join(' / ')}`,
    description: DESCRIPTION,
    url: SITE.url,
    siteName: SITE.name,
    type: 'website',
    /* Resolved against metadataBase. */
    images: [
      {
        url: IMAGES.share.src,
        width: IMAGES.share.width,
        height: IMAGES.share.height,
        alt: IMAGES.share.alt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/favicon-180.png', sizes: '180x180', type: 'image/png' }],
  },
  verification: {
    google: 'giXBu7gpbXpPEdL9sqlXLMFicfkB9AvoJqlt_eYToow',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F6FB' },
    { media: '(prefers-color-scheme: dark)', color: '#151824' },
  ],
};

/**
 * Applies the stored theme before first paint. Without this the page renders
 * in the system scheme and then snaps to the saved one. Deliberately tiny and
 * synchronous; `system` intentionally writes nothing so the CSS media query
 * stays in charge.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

/**
 * Clears the server-rendered page loader on first load as soon as fonts and
 * the page's visible images are in, by flagging <html>. On a slow connection
 * the app's own script can arrive long after the page is ready, and the
 * loader would sit over a finished page until it did. Mirrors whenReady()
 * in PageTransition, which takes over for route changes; a 15s cap as there.
 *
 * It also sets the hold that keeps a flipping heading's section hidden until
 * the app can play its entrance. The hold lifts 2s after the loader, so a slow
 * app bundle costs the animation rather than leaving the page blank. Script
 * off, it is never set.
 *
 * And it notes on <html> (data-was-hidden) if the tab is hidden at any point,
 * from the first byte on, so a page whose entrance plays only once
 * (enterPage() in motion.ts) can tell it was missed while loading and show
 * its final state instead.
 */
const firstLoadScript = `(function(){var d=document,h=d.documentElement,hid=function(){if(d.visibilityState==='hidden')h.setAttribute('data-was-hidden','')};hid();d.addEventListener('visibilitychange',hid);var done=function(){h.setAttribute('data-first-ready','');setTimeout(function(){h.removeAttribute('data-entrance-hold')},2000)};h.setAttribute('data-entrance-hold','');setTimeout(done,15000);function check(){var w=[].slice.call(d.querySelectorAll('main img')).filter(function(i){if(i.complete)return false;var r=i.getClientRects();if(!r.length)return false;return!(i.loading==='lazy'&&r[0].top>innerHeight*1.5)}).map(function(i){return new Promise(function(res){i.addEventListener('load',res,{once:true});i.addEventListener('error',res,{once:true})})});if(d.fonts)w.push(d.fonts.ready);Promise.all(w).then(done,done)}if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',check);else check()})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${baltime.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: firstLoadScript }} />
        {/* The page loader is server-rendered and cleared by script; without
            script it would never clear. */}
        <noscript
          dangerouslySetInnerHTML={{ __html: '<style>[data-page-loader]{display:none}</style>' }}
        />
      </head>
      <body>
        {/* Header and footer come from SiteShell via the (site) group's layout,
            so a page outside that group can go full-bleed. */}
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
