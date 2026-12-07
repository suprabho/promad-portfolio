export interface CaseStudyShot {
  src: string
  alt: string
}

export interface CaseStudyChallenge {
  title: string
  /** The problem, shown muted above the accent rule. */
  problem: string
  /** What the design did about it, shown below the rule. */
  solution: string
  shot: CaseStudyShot & {
    /** CSS position the screenshot is framed on and zooms into, e.g. "18% 55%". */
    focus: string
    /** Scale reached once the screenshot is in view. */
    zoom: number
  }
}

export interface CaseStudy {
  /** Used for the page's <title>. */
  metaTitle: string
  client: string
  name: string
  intro: string
  /** Header and outcome band colour. */
  accent: string
  /** Whether text on the accent colour is dark or light. */
  onAccent: "dark" | "light"
  stats: { value: string; label: string }[]
  /** Exactly three screenshots, cycled in the header. */
  deck: [CaseStudyShot, CaseStudyShot, CaseStudyShot]
  challenges: {
    heading: string
    intro?: string
    /** Numbered stages listed above the rows; each row then gets a "Stage n of N" label. */
    stages?: string[]
    items: CaseStudyChallenge[]
  }
  outcomes: string[]
  link: { href: string; label: string }
  moreScreens?: (CaseStudyShot & { caption: string })[]
}
