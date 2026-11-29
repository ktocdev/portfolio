import type { StoryIconName } from '@/components/StoryIcon';

/**
 * The homepage's pitch: what Katie offers an employer or client, one section
 * per offer. Every claim here is drawn from the project write-ups in
 * projects.ts, so keep the two in step when either changes.
 */

export type PitchStat = { value: string; label: string };
export type PitchProof = { icon: StoryIconName; text: string };

export type PitchSection = {
  /** The in-page anchor, for the hero's index. */
  id: string;
  heading: string;
  /** The index's short name for the section. */
  short: string;
  pitch: string;
  stats: PitchStat[];
  proof: PitchProof[];
  link: { label: string; href: string };
};

export const PITCH_HERO = {
  eyebrow: "Katie O'Connor · Senior software engineer · Chicago",
  heading: 'Senior engineering for teams building with AI.',
  lead: "I architected three generations of a component library behind products used by 45M students, and now I build AI-native products end to end. Here's what I can bring to your team.",
} as const;

export const PITCH: PitchSection[] = [
  {
    id: 'agent-friendly',
    heading: "Let's make your brand agent-friendly.",
    short: 'Agent-friendly',
    pitch:
      'I make design systems and codebases that AI agents can work in safely: documented, predictable, and wired into skills that do real work, with a person reviewing every step.',
    stats: [
      { value: '1–2 days', label: 'of hands-on work saved per component by Claude skills' },
      { value: '9 repos', label: 'a localization skill was refined against, then used in production' },
    ],
    proof: [
      {
        icon: 'sparkle',
        text: 'Custom Claude skills automate end-to-end component delivery (build, docs page, release), with human review at each step.',
      },
      {
        icon: 'form',
        text: 'A form-building skill turns plain-language prompts into valid design-system forms, with their required fields, helper text and error states.',
      },
      {
        icon: 'chat',
        text: "Co-hosted the company's AI Office Hours, helping engineers adopt AI-assisted development.",
      },
    ],
    link: { label: 'The AI tooling at Discovery Education', href: '/projects/#discovery-education-design-systems' },
  },
  {
    id: 'human-led-design',
    heading: 'Iterate creative, human-led design at the speed of AI.',
    short: 'Human-led design',
    pitch:
      "AI lets me explore more ideas in less time, but the taste and the final calls stay human. I prototype quickly, put real screens in front of the people who'll use them, and keep what works.",
    stats: [
      { value: '3 themes', label: 'in a live theme editor, editable down to each token' },
      { value: 'Every release', label: 'of OnTrack is tested by the operations manager who uses it' },
    ],
    proof: [
      {
        icon: 'palette',
        text: "Designed GPS3's playful visual language in Claude Design, then turned it into the token-based design system the game is styled from.",
      },
      {
        icon: 'dashboard',
        text: 'Built a human-in-the-loop review dashboard for checking AI output: made the UX calls a partial design left open, and tested it with real users.',
      },
      {
        icon: 'drilldown',
        text: "Designed MegaMenu's responsive collapsed view: a drill-down list that lets people tap into a category and back out.",
      },
    ],
    link: { label: 'GPS3, designed in Claude Design', href: '/projects/#gps3' },
  },
  {
    id: 'full-stack-security',
    heading: 'Full-stack capabilities, guarding precious data with expert security analysis.',
    short: 'Full-stack security',
    pitch:
      'I build the whole product, from the database to the interface, and treat the data inside it as the most valuable thing there: access rules live in the database, and privileged code checks every caller.',
    stats: [
      { value: '4 roles', label: 'enforced by Postgres row-level security in OnTrack' },
      { value: '2FA', label: 'before a session can read any data at all' },
    ],
    proof: [
      {
        icon: 'shield',
        text: 'Database-enforced access control: role, rights and deactivation changes apply on the next request, not when a token expires.',
      },
      {
        icon: 'audit',
        text: "Privileged Edge Functions verify each caller's token and role server-side, and roles stay out of client-writable metadata.",
      },
      {
        icon: 'book',
        text: 'Main Character keeps a personal journal on your own machine, with local embeddings and a local vector store.',
      },
    ],
    link: { label: 'OnTrack, a full-stack PWA', href: '/projects/#ontrack' },
  },
  {
    id: 'architecture',
    heading: 'Sophisticated product architecture you can rely on.',
    short: 'Architecture',
    pitch:
      'I design for change: systems that can take a new theme, a new framework or a new team without a rebuild, and that ship safely to everyone who depends on them.',
    stats: [
      { value: '3', label: 'generations of the component library: Comet, Nebula, nebula-nuxt' },
      { value: '124', label: 'components and utilities managed across Nebula and nebula-nuxt' },
      { value: '12', label: 'product teams consuming the systems' },
    ],
    proof: [
      {
        icon: 'architect',
        text: 'Architected nebula-nuxt so the organization can change its visual language with a theme change alone, with no component rebuilds.',
      },
      {
        icon: 'package',
        text: 'Owned the platform end to end: component APIs, semantic design tokens, and versioned workspace packages that tree-shake.',
      },
      {
        icon: 'shield',
        text: 'Backed changes with Vitest and Playwright, so they shipped safely to every consumer.',
      },
    ],
    link: { label: 'The Discovery Education design systems', href: '/projects/#discovery-education-design-systems' },
  },
];

export const PITCH_CLOSE = {
  heading: "Let's build something together.",
  lead: 'Based in Chicago. Open to senior and staff roles, design-system architecture, and conversations about AI-augmented engineering.',
  contact: 'Get in touch',
  projects: 'See the projects',
} as const;
