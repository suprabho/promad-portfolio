import { CompaniesTimeline } from "@/components/companies-timeline"
import { getCompanies } from "@/lib/portfolio"
import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Career Timeline",
  description:
    "A chronological look at the companies and projects behind Promad Design Studio, from goStops and 1mg to ClearTax, Merkle Science, Microsoft and Kidzovo.",
  path: "/timeline",
})

export default function TimelinePage() {
  const companies = getCompanies()

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-8 pb-4 container">
        <h1 className="text-4xl font-bold">Career Timeline</h1>
        <p className="text-muted-foreground mt-2">A chronological journey through my professional experience</p>
      </div>
      <CompaniesTimeline companies={companies} />
    </div>
  )
}
