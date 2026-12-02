"use client"

import { useRef, useState, type MouseEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useTheme } from "next-themes"
import { Card} from "@/components/ui/card"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ProjectDisplay } from "@/components/project-display"
import { ArrowRightIcon, XIcon } from "@phosphor-icons/react/dist/ssr"
import { sendAnalyticsEvent } from "@/lib/analytics"
import type { Company } from "@/lib/portfolio"

interface CompaniesGridProps {
  companies: Company[]
}

export function CompaniesGrid({ companies }: CompaniesGridProps) {
  // Each card is a real link to /companies/[slug], so crawlers and new-tab
  // clicks reach the company page; a plain click opens the sheet instead.
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const cardLinks = useRef<Record<string, HTMLAnchorElement | null>>({})
  const { resolvedTheme } = useTheme()
  const logoFor = (logo: Company['logo']) => {
    if (!logo) return null
    const preferred = resolvedTheme === 'dark' ? logo.dark : logo.light
    return preferred || logo.dark || logo.light || null
  }

  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Companies We've Worked With</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Explore our work experience and contributions
          </p>
        </div>
        
        <div className="mt-10 sm:mt-16">
          <div className="grid grid-cols-2 md:grid-cols-12 gap-3 md:gap-4 md:auto-rows-[100px]">
            {companies.map((company, index) => {
              let gridClass = '';
              
              switch(index) {
                // Column 1
                case 0:
                  gridClass = 'lg:col-span-4 lg:row-span-6 lg:col-start-1 lg:row-start-1 md:col-span-6 md:row-span-6 md:col-start-1 md:row-start-1 col-span-2 aspect-[3/2]'; // Large card
                  break;
                case 1:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-1 lg:row-start-7 md:col-span-3 md:row-span-3 md:col-start-1 md:row-start-7 col-span-1 aspect-[2/3]'; // Small card
                  break;
                case 2:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-3 lg:row-start-7 md:col-span-3 md:row-span-3 md:col-start-4 md:row-start-7 col-span-1 aspect-[2/3]'; // Small card
                  break;

                // Column 2
                case 3:
                  gridClass = 'lg:col-span-4 lg:row-span-3 lg:col-start-5 lg:row-start-1 md:col-span-6 md:row-span-3 md:col-start-7 md:row-start-1 col-span-1 aspect-[2/3]'; // Wide card top
                  break;
                case 4:
                  gridClass = 'lg:col-span-4 lg:row-span-3 lg:col-start-5 lg:row-start-4 md:col-span-6 md:row-span-3 md:col-start-7 md:row-start-4 col-span-1 aspect-[2/3]'; // Wide card middle
                  break;
                case 5:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-5 lg:row-start-7 md:col-span-3 md:row-span-3 md:col-start-7 md:row-start-7 col-span-1 aspect-[2/3]'; // Small card bottom left
                  break;
                case 6:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-7 lg:row-start-7 md:col-span-3 md:row-span-3 md:col-start-10 md:row-start-7 col-span-1 aspect-[2/3]'; // Small card top left
                  break;
                // Column 3
                case 7:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-9 lg:row-start-1 md:col-span-6 md:row-span-3 md:col-start-1 md:row-start-10 col-span-1 aspect-[2/3]'; // Small card top left
                  break;
                case 8:
                  gridClass = 'lg:col-span-2 lg:row-span-2 lg:col-start-11 lg:row-start-1 md:col-span-6 md:row-span-3 md:col-start-1 md:row-start-14 col-span-1 aspect-[2/3]'; // Small card top right
                  break;
                case 9:
                  gridClass = 'lg:col-span-4 lg:row-span-6 lg:col-start-9 lg:row-start-3 md:col-span-6 md:row-span-6 md:col-start-7 md:row-start-10 col-span-2 aspect-[3/2]'; // Large card bottom
                  break;

                default:
                  gridClass = 'lg:col-span-2 lg:row-span-2 md:col-span-6 md:row-span-4 col-span-1 aspect-[2/3]'; // Default small
              }

              const cardStyles = `
                group cursor-pointer transform transition-all duration-300
                hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]
                relative overflow-hidden bg-card rounded-tr-0 rounded-br-3xl rounded-tl-3xl rounded-tl-0
                h-full w-full
              `;

              const targetCompanies = new Set(['Microsoft', '1mg', 'goStops', 'The Manufacturing Project', 'myAIcademy', 'Proffy'])
              const isTargetCompany = targetCompanies.has(company.name)

              const objectTopRightIndices = new Set([1, 2, 3, 4, 7, 8])
              const imagePositionClass = objectTopRightIndices.has(index) ? 'object-cover object-right-top' : 'object-cover'

              const openSheet = (event: MouseEvent<HTMLAnchorElement>) => {
                const opensElsewhere = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
                if (opensElsewhere) return
                event.preventDefault()
                sendAnalyticsEvent('company_card_click', {
                  company_name: company.name,
                  company_index: index
                })
                setOpenSlug(company.slug)
              }

              return (
                <Sheet
                  key={company.slug}
                  open={openSlug === company.slug}
                  onOpenChange={(open) => setOpenSlug(open ? company.slug : null)}
                >
                  <Link
                    href={`/companies/${company.slug}`}
                    onClick={openSheet}
                    ref={(el) => { cardLinks.current[company.slug] = el }}
                    aria-haspopup="dialog"
                    className={`block rounded-tl-3xl rounded-br-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:aspect-auto ${gridClass}`}
                  >
                    <Card className={cardStyles}>
                      <div className={isTargetCompany ? "absolute inset-0 bg-muted overflow-hidden" : "relative w-full h-full bg-muted overflow-hidden"}>
                        {company.thumbnail && (
                          <Image
                            src={company.thumbnail}
                            alt={`${company.name} thumbnail`}
                            fill
                            // Rendered width per breakpoint, with headroom for object-cover cropping tall cards
                            sizes={gridClass.includes('lg:col-span-4')
                              ? '(min-width: 1024px) 40vw, (min-width: 768px) 60vw, 100vw'
                              : '(min-width: 1024px) 25vw, 50vw'}
                            className={`${imagePositionClass} transition-transform duration-300 group-hover:scale-110`}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/20 to-black/80" />
                        <div className={`absolute inset-0 ${isTargetCompany ? 'p-3 md:p-6' : 'p-6'} flex flex-col justify-end`}>
                          <div>
                            <h3 className={`font-serif italic ${isTargetCompany ? 'text-lg md:text-2xl' : 'text-2xl'} font-semibold text-white`}>{company.name}</h3>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                  <SheetContent
                    className="overflow-y-auto w-[95vw] sm:w-[90vw] max-w-[1200px] sm:max-w-[1200px] p-0"
                    onCloseAutoFocus={(event) => {
                      event.preventDefault()
                      cardLinks.current[company.slug]?.focus()
                    }}
                  >
                    <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
                      <SheetHeader className="p-6 flex items-center gap-2">
                        {logoFor(company.logo) && (
                          <Image
                            src={logoFor(company.logo) || ""}
                            alt={`${company.name} logo`}
                            width={60}
                            height={60}
                            className="object-contain"
                          />
                        )}
                        <div>
                          <SheetTitle className="flex gap-2">
                            {company.name}
                          </SheetTitle>
                          <SheetDescription>{company.description}</SheetDescription>
                          <Link
                            href={`/companies/${company.slug}`}
                            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                          >
                            View the full case study
                            <ArrowRightIcon className="h-4 w-4" />
                          </Link>
                          <SheetClose 
                            className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary"
                          >
                            <XIcon className="h-4 w-4" />
                            <span className="sr-only">Close</span>
                          </SheetClose>
                        </div> 
                      </SheetHeader>
                    </div>
                    <div className="p-6 mt-2 space-y-8">
                      {company.projects.map((project, projectIndex) => (
                        <div key={projectIndex}>
                          <ProjectDisplay project={project} index={projectIndex} />
                        </div>
                      ))}
                    </div>
                  </SheetContent>
                </Sheet>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-base font-medium transition-colors hover:bg-foreground hover:text-background"
          >
            See all work
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
