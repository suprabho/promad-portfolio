import { getCompanies, getFeaturedProjects, getProjectBySlug, type PortfolioProject } from '@/lib/portfolio'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, BookOpenText } from '@phosphor-icons/react/dist/ssr'
import Header from '@/components/header'
import { Footer } from '@/components/footer'
import { CompanyProjectTabs } from '@/components/company-project-tabs'
import { bespokeCaseStudies } from '@/components/case-studies'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Projects and Case Studies',
  description:
    'Product design, branding, motion and web case studies from Promad Design Studio, across fintech, crypto compliance, healthcare, IoT, edtech and SaaS.',
  path: '/projects',
})

interface FeaturedCard {
  project: PortfolioProject
  summary: string
  tags: string[]
  caseStudy: boolean
}

// Featured: the curated list in data/featured-work.json, then any project with a
// bespoke case study page that the list leaves out, so none of those go unlinked.
function getFeaturedCards(): FeaturedCard[] {
  const cards: FeaturedCard[] = getFeaturedProjects().map(({ project, outcome, tags }) => ({
    project,
    summary: outcome,
    tags,
    caseStudy: project.slug in bespokeCaseStudies,
  }))
  for (const slug of Object.keys(bespokeCaseStudies)) {
    if (cards.some((card) => card.project.slug === slug)) continue
    const project = getProjectBySlug(slug)
    if (!project) continue
    cards.push({
      project,
      summary: bespokeCaseStudies[slug].intro || project.description,
      tags: project.tags.slice(0, 2),
      caseStudy: true,
    })
  }
  return cards
}

function SectionHeading({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-8 md:mb-10">
      <h2 id={id} className="mb-2 text-3xl font-bold md:text-4xl">
        {title}
      </h2>
      <p className="max-w-2xl text-lg text-muted-foreground">{children}</p>
    </div>
  )
}

function CaseStudyBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
      <BookOpenText className="h-3.5 w-3.5" weight="bold" />
      Case study
    </span>
  )
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground"
        >
          {tag}
        </span>
      ))}
    </div>
  )
}

function ArrowChip() {
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background"
    >
      <ArrowUpRight className="h-4 w-4" weight="bold" />
    </span>
  )
}

const cardLink =
  'group overflow-hidden rounded-br-[32px] rounded-tl-[32px] border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1'

// The first featured project gets a wide card with room for its full summary
function LeadCard({ card }: { card: FeaturedCard }) {
  const { project, summary, tags, caseStudy } = card
  return (
    <Link href={`/projects/${project.slug}`} className={`${cardLink} grid md:grid-cols-5`}>
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-muted md:col-span-3 md:aspect-auto md:min-h-[360px]">
        {project.thumbnail && (
          <Image
            src={project.thumbnail}
            alt={`${project.name} for ${project.company.name}`}
            fill
            priority
            sizes="(min-width: 768px) 60vw, 100vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        )}
        {caseStudy && (
          <div className="absolute left-4 top-4">
            <CaseStudyBadge />
          </div>
        )}
      </div>
      <div className="flex flex-col p-6 md:col-span-2 md:p-8">
        <p className="mb-3 font-mono text-sm text-primary/80">@ {project.company.name}</p>
        <h3 className="mb-3 font-serif text-3xl font-semibold italic leading-tight md:text-4xl">
          {project.name}
        </h3>
        <p className="mb-6 text-lg text-muted-foreground">{summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3">
          <Tags tags={tags} />
          <ArrowChip />
        </div>
      </div>
    </Link>
  )
}

function FeaturedProjectCard({ card }: { card: FeaturedCard }) {
  const { project, summary, tags, caseStudy } = card
  return (
    <Link href={`/projects/${project.slug}`} className={`${cardLink} flex h-full flex-col`}>
      <div className="relative aspect-[2/1] w-full overflow-hidden bg-muted">
        {project.thumbnail && (
          <Image
            src={project.thumbnail}
            alt={`${project.name} for ${project.company.name}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        )}
        {caseStudy && (
          <div className="absolute left-3 top-3">
            <CaseStudyBadge />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="mb-2 font-mono text-sm text-primary/80">@ {project.company.name}</p>
        <h3 className="mb-2 font-serif text-2xl font-semibold italic leading-tight">{project.name}</h3>
        <p className="mb-5 text-muted-foreground">{summary}</p>
        <div className="mt-auto flex items-end justify-between gap-3">
          <Tags tags={tags} />
          <ArrowChip />
        </div>
      </div>
    </Link>
  )
}

// Tab order for the company-wise section. Set here, not in data/companies.json,
// because that file's order places the homepage grid. Companies not listed
// follow in the file's order.
const COMPANY_TAB_ORDER = [
  'kidzovo',
  'merkle-science',
  'cleartax',
  '1mg',
  'microsoft',
  'turing',
  'gostops',
  'proffy',
  'myaicademy',
]

function tabRank(slug: string) {
  const index = COMPANY_TAB_ORDER.indexOf(slug)
  return index === -1 ? COMPANY_TAB_ORDER.length : index
}

export default function ProjectsPage() {
  const [lead, ...featured] = getFeaturedCards()
  const companies = getCompanies()
    .filter((company) => company.projects.length > 0)
    .sort((a, b) => tabRank(a.slug) - tabRank(b.slug))

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">All Projects</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover our complete portfolio of design and development work
            </p>
          </div>

          {lead && (
            <section aria-labelledby="featured-heading" className="mb-20 md:mb-28">
              <SectionHeading id="featured-heading" title="Featured">
                In-depth work with the full story behind it
              </SectionHeading>
              <div className="space-y-6">
                <LeadCard card={lead} />
                <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featured.map((card) => (
                    <li key={card.project.slug}>
                      <FeaturedProjectCard card={card} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {companies.length > 0 && (
            <section aria-labelledby="companies-heading">
              <SectionHeading id="companies-heading" title="Company wise">
                Every project at a glance, grouped by the teams we built it with
              </SectionHeading>
              <CompanyProjectTabs companies={companies} />
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
