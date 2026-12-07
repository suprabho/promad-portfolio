import type { CaseStudy } from "./types"
import { maxitc } from "./content/maxitc"
import { compass } from "./content/compass"
import { tracker } from "./content/tracker"
import { topgreen } from "./content/topgreen"

export { CaseStudyPage } from "./case-study-page"
export type { CaseStudy } from "./types"

// Projects with a bespoke case study page, keyed by the slug lib/portfolio
// derives from data/companies.json. These replace the generic project layout.
export const bespokeCaseStudies: Record<string, CaseStudy> = {
  "cleartax-maxitc": maxitc,
  "merkle-science-compass": compass,
  "merkle-science-tracker": tracker,
  "turing-topgreen-planner-and-intel-tools": topgreen,
}
