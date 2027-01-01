import type { CaseStudyShot } from "./types"

export interface EvolutionScreen extends CaseStudyShot {
  caption: string
  /** Pixel size of the image, which sets how much of the row it takes. */
  width: number
  height: number
}

/** One period in the product's history. Adding or removing an entry is enough to add or remove its section. */
export interface EvolutionChapter {
  period: string
  title: string
  paragraphs: string[]
  screens: EvolutionScreen[]
}

/** A version's steps in order, with the one the study follows marked. */
export interface EvolutionSequence {
  version: string
  steps: string[]
  /** Which of the steps to highlight. Left out when the version doesn't have it. */
  highlight?: string
  note?: string
}

/** A case study told as a history: how one flow changed from version to version. */
export interface EvolutionStudy {
  /** Used for the page's <title>. */
  metaTitle: string
  client: string
  name: string
  intro: string
  accent: string
  /** Shown when the page is shared. */
  cover: CaseStudyShot
  /** Tall screens standing along the bottom of the header, oldest first. */
  lineup: (CaseStudyShot & { label: string })[]
  question: { text: string; context: string[] }
  chapters: EvolutionChapter[]
  sequences: { heading: string; intro: string; items: EvolutionSequence[] }
  note: string
  link: { href: string; label: string }
}
