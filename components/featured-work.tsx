"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react"
import { sendAnalyticsEvent } from "@/lib/analytics"
import type { Company, FeaturedProject } from "@/lib/portfolio"

interface FeaturedWorkProps {
  featured: FeaturedProject[]
  companies: Company[]
}

export function FeaturedWork({ featured, companies }: FeaturedWorkProps) {
  return (
    <section id="work" className="scroll-mt-20 bg-muted/30 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center md:mb-14">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Selected Work</h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground md:text-xl">
            Products, brands and platforms we have designed, and what came of them
          </p>
        </div>

        {/* Swipeable row on phones (next card peeks), grid from tablet up */}
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {featured.map(({ project, outcome, tags }, index) => (
            <li key={project.slug} className="w-[85%] shrink-0 snap-start sm:w-[60%] md:w-auto">
              <Link
                href={`/projects/${project.slug}`}
                onClick={() =>
                  sendAnalyticsEvent("featured_project_click", {
                    project_slug: project.slug,
                    project_index: index,
                  })
                }
                className="group flex h-full flex-col overflow-hidden rounded-br-[32px] rounded-tl-[32px] border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-1"
              >
                <div className="relative aspect-[2/1] w-full overflow-hidden bg-muted">
                  {project.thumbnail && (
                    <Image
                      src={project.thumbnail}
                      alt={`${project.name} for ${project.company.name}`}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 85vw"
                      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <p className="mb-2 font-mono text-sm text-primary/80">@ {project.company.name}</p>
                  <h3 className="mb-2 font-serif text-2xl font-semibold italic leading-tight">
                    {project.name}
                  </h3>
                  <p className="mb-5 text-muted-foreground">{outcome}</p>
                  <div className="mt-auto flex items-end justify-between gap-3">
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
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background"
                    >
                      <ArrowUpRight className="h-4 w-4" weight="bold" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 text-center md:mt-10">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            See all work
            <ArrowRight className="h-4 w-4" weight="bold" />
          </Link>
        </div>

        {/* Client logos: a compact monochrome strip, two rows on phones */}
        <div className="mt-14 md:mt-20">
          <div className="mb-6 flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Companies we&apos;ve worked with
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <ul className="grid grid-cols-5 gap-x-2 gap-y-5 md:grid-cols-10 md:gap-x-4">
            {companies.map((company) => {
              const light = company.logo?.light || company.logo?.dark
              const dark = company.logo?.dark || company.logo?.light
              return (
                <li key={company.slug}>
                  <Link
                    href={`/companies/${company.slug}`}
                    onClick={() =>
                      sendAnalyticsEvent("client_logo_click", { company_name: company.name })
                    }
                    className="group flex flex-col items-center gap-2 rounded-lg p-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="relative h-9 w-9 opacity-60 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0 md:h-11 md:w-11">
                      {light && (
                        <Image src={light} alt="" fill sizes="44px" className="object-contain dark:hidden" />
                      )}
                      {dark && (
                        <Image src={dark} alt="" fill sizes="44px" className="hidden object-contain dark:block" />
                      )}
                    </span>
                    <span className="line-clamp-2 text-[10px] leading-tight text-muted-foreground transition-colors group-hover:text-foreground md:text-xs">
                      {company.name}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
