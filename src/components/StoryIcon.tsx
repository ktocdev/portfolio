/**
 * Line icons for the case study's cards, drawn on a 24px grid in the stroke
 * style of the site's other inline icons. Decorative: the card's title and
 * figure say what it is.
 */

const PATHS = {
  /* A page with a check: the proposal that was picked. */
  proposal: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
      <path d="M9 14l2 2 4-4" />
    </>
  ),
  /* A layer laid over another: the themed layer teams moved onto. */
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 12.5l9 5 9-5" />
      <path d="M3 17l9 5 9-5" />
    </>
  ),
  /* Sliders: the live theme editor. */
  sliders: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="9" cy="6" r="2" fill="var(--paper)" />
      <circle cx="15" cy="12" r="2" fill="var(--paper)" />
      <circle cx="7" cy="18" r="2" fill="var(--paper)" />
    </>
  ),
  /* A nav bar over panels: a component library, MegaMenu first. */
  components: (
    <>
      <rect x="3" y="3.5" width="18" height="5" rx="1" />
      <rect x="3" y="11.5" width="7.5" height="9" rx="1" />
      <rect x="13.5" y="11.5" width="7.5" height="9" rx="1" />
    </>
  ),
  /* Sparkles: the Claude skills. */
  sparkle: (
    <>
      <path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z" />
      <path d="M18.5 15l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" />
    </>
  ),
  /* A person and a check: a human reviewing the AI's work. */
  review: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <path d="M15.5 11l2 2 4-4" />
    </>
  ),
  /* A screen with a play button: the onboarding video. */
  video: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </>
  ),
  /* A pulse line: production monitoring. */
  pulse: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />,
  /* Two people: the product teams. */
  team: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19.5c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.1c2.9.3 5 2.4 5 5.4" />
    </>
  ),
  /* A package: the published workspace packages. */
  package: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
  /* A figure with arms out in a circle: accessibility. */
  access: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="7.5" r="1.25" />
      <path d="M7.5 10.5l4.5 1 4.5-1M12 11.5v3M9.5 18l2.5-3.5 2.5 3.5" />
    </>
  ),
  /* A terminal prompt: the slash commands. */
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3M12.5 15H17" />
    </>
  ),

  /* --- Beside the paragraphs of an opened card ---------------------------- */

  /* A columned building: architecting. */
  architect: (
    <>
      <path d="M3 9h18l-9-5z" />
      <path d="M6 11.5v6M10 11.5v6M14 11.5v6M18 11.5v6M3 20h18" />
    </>
  ),
  /* A winding road from a start point to a flag: a roadmap. */
  roadmap: (
    <>
      <circle cx="4.5" cy="18" r="1.5" />
      <path d="M6 18h8a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h4.5" />
      <path d="M17 10V3h4l-1.25 1.75L21 6.5h-4" />
    </>
  ),
  /* A pencil over a line: writing, authoring. */
  pen: (
    <>
      <path d="M4 20l1-4L15.5 5.5l3 3L8 19z" />
      <path d="M13.5 7.5l3 3M13 20h7" />
    </>
  ),
  /* One box carried over to another: a migration or port. */
  migrate: (
    <>
      <rect x="3" y="3.5" width="7" height="7" rx="1" />
      <rect x="14" y="13" width="7" height="7" rx="1" />
      <path d="M6.5 10.5v4a2 2 0 0 0 2 2H13M11 14.5l2 2-2 2" />
    </>
  ),
  /* A plug: integrating into the platform. */
  plug: (
    <>
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
      <path d="M12 17v4" />
    </>
  ),
  /* An open book: documentation. */
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" />
      <path d="M12 6.5v14" />
    </>
  ),
  /* A paint palette: theming. */
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.9 0-1.1-1-1.5-1-2.6 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" />
      <circle cx="10" cy="7" r="1" fill="currentColor" />
      <circle cx="15" cy="7.5" r="1" fill="currentColor" />
    </>
  ),
  /* A shield with a check: quality, shipped safely. */
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  /* List rows and a chevron: a drill-down list. */
  drilldown: (
    <>
      <path d="M4 6h9M4 12h9M4 18h9" />
      <path d="M17 8l4 4-4 4" />
    </>
  ),
  /* A tab bar over its panel, the first tab selected. */
  tabs: (
    <>
      <rect x="3" y="9" width="18" height="11" rx="1" />
      <path d="M4 9V5.5h6V9M11 9V5.5h6V9" />
      <path d="M5.5 13h4" strokeWidth={2.5} />
    </>
  ),
  /* A dashed box to drop something in: a slot. */
  slot: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" strokeDasharray="3 2.6" />
      <path d="M12 8.5v7M8.5 12h7" />
    </>
  ),
  /* Chain links: links, and elements tied together. */
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  /* A box inside its container's corners: container queries. */
  resize: (
    <>
      <path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5" />
      <rect x="8" y="8" width="8" height="8" rx="1" />
    </>
  ),
  /* Angle brackets: markup, the native element. */
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  /* A parent with two children: a nested hierarchy. */
  tree: (
    <>
      <rect x="3" y="3" width="7" height="5" rx="1" />
      <rect x="11" y="10.5" width="9" height="3.5" rx="1" />
      <rect x="11" y="16.75" width="9" height="3.5" rx="1" />
      <path d="M6.5 8v10.5H11M6.5 12.25H11" />
    </>
  ),
  /* Three steps in a row: an end-to-end pipeline. */
  pipeline: (
    <>
      <circle cx="5" cy="12" r="2.5" />
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="19" cy="12" r="2.5" />
      <path d="M7.5 12h2M14.5 12h2" />
    </>
  ),
  /* A branching path: choosing an approach. */
  branch: (
    <>
      <circle cx="6" cy="5" r="2" />
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="7" r="2" />
      <path d="M6 7v10M18 9c0 4.5-4.5 6-10.5 8.5" />
    </>
  ),
  /* A tag: a release. */
  tag: (
    <>
      <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  /* A globe: localization. */
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z" />
    </>
  ),
  /* A form: labels over fields. */
  form: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M7.5 6.5h5M7.5 13h5" />
      <rect x="7.5" y="8.5" width="9" height="2.5" rx=".5" />
      <rect x="7.5" y="15" width="9" height="2.5" rx=".5" />
    </>
  ),
  /* Two speech bubbles: office hours, advising. */
  chat: (
    <>
      <path d="M4 4h10a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H8.5L5 16v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
      <path d="M18 9h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v3l-3.5-3H11a1 1 0 0 1-1-1v-1" />
    </>
  ),
  /* A dashboard: a sidebar and a panel with a check. */
  dashboard: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M8.5 9v11M12 14.5l1.75 1.75L17 13" />
    </>
  ),
  /* Curly braces: a data contract. */
  braces: (
    <>
      <path d="M8 4c-2 0-3 1-3 3v2.5C5 11 4 12 3 12c1 0 2 1 2 2.5V17c0 2 1 3 3 3" />
      <path d="M16 4c2 0 3 1 3 3v2.5c0 1.5 1 2.5 2 2.5-1 0-2 1-2 2.5V17c0 2-1 3-3 3" />
      <path d="M10 12h.01M14 12h.01" strokeWidth={2.5} />
    </>
  ),
  /* A gauge: performance. */
  gauge: (
    <>
      <path d="M3.8 17a9 9 0 1 1 16.4 0" />
      <path d="M12 15l4-5" />
      <circle cx="12" cy="15" r="1.25" fill="currentColor" />
    </>
  ),
  /* Two arrows round a circle: sprints. */
  sprint: (
    <>
      <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3" />
      <path d="M18.5 3v4h-4M5.5 21v-4h4" />
    </>
  ),
  /* A magnifier with a check: an audit. */
  audit: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21M7.75 10.5l2 2 3.25-3.25" />
    </>
  ),
  /* A clipboard of checked items: triage. */
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <rect x="9" y="2.5" width="6" height="3" rx="1" />
      <path d="M8 10.5l1.25 1.25L11.5 9.5M13.5 10.5H16M8 16l1.25 1.25L11.5 15M13.5 16H16" />
    </>
  ),
  /* A speaker: testing with screen readers. */
  speaker: (
    <>
      <path d="M4 9h3l5-4v14l-5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  /* A flag: feature flags. */
  flag: <path d="M5 21V4h12l-2.5 4L17 12H5" />,
} as const;

export type StoryIconName = keyof typeof PATHS;

export default function StoryIcon({ name, className }: { name: StoryIconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
