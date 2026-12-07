import type { ComponentType } from "react"
import { MaxItcCaseStudy } from "./maxitc-case-study"

// Projects with a bespoke case study page, keyed by the slug lib/portfolio
// derives from data/companies.json. These replace the generic project layout.
export const bespokeCaseStudies: Record<string, ComponentType> = {
  "cleartax-maxitc": MaxItcCaseStudy,
}
