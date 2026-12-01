'use client';

import { useEffect, useRef, useState } from 'react';

import styles from './CopyText.module.css';

const RESET_MS = 2000;

type CopyTextProps = {
  text: string;
  /** Styles the text itself, to match the links beside it. */
  className?: string;
};

/**
 * Text that copies itself: clicking the text or the copy icon beside it puts
 * it on the clipboard, and "Copied" shows (and is announced) for two seconds.
 */
export default function CopyText({ text, className }: CopyTextProps) {
  const [status, setStatus] = useState<'' | 'Copied' | 'Copy failed'>('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    timer.current = window.setTimeout(() => setStatus(''), RESET_MS);
  }

  return (
    <span className={styles.wrap}>
      <button type="button" className={`buttonReset ${styles.text} ${className ?? ''}`} onClick={copy}>
        {text}
      </button>
      <button
        type="button"
        className={`buttonReset ${styles.icon}`}
        aria-label={`Copy ${text}`}
        title="Copy"
        data-copied={status === 'Copied' || undefined}
        onClick={copy}
      >
        {/* griddy-icons:copy (Iconify), as on the blog's code blocks. */}
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.25 18h12.5c.69 0 1.25-.56 1.25-1.25V4.25C21 3.56 20.44 3 19.75 3H7.25C6.56 3 6 3.56 6 4.25v12.5c0 .69.56 1.25 1.25 1.25m12.25-1.5h-12v-12h12zM5.75 21H18v-1.5H5.75c-.69 0-1.25-.56-1.25-1.25V6H3v12.25A2.755 2.755 0 0 0 5.75 21"
          />
        </svg>
      </button>
      {/* Always rendered, so screen readers announce it as a live region. */}
      <span className={styles.status} aria-live="polite">
        {status}
      </span>
    </span>
  );
}
