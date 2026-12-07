import { getCompanies, getCompanyBySlug } from '@/lib/portfolio'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/header'
import { Footer } from '@/components/footer'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr'
import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return getCompanies().map((company) => ({ slug: company.slug }))
}

// Generate metadata for each company page
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const company = getCompanyBySlug(slug)

  if (!company) {
    return {
      title: 'Company Not Found',
    }
  }

  return pageMetadata({
    title: `${company.name} Case Studies`,
    description: company.description
      ? `${company.description.replace(/\.$/, "")}. Case studies from Promad Design Studio's work with ${company.name}.`
      : `Case studies from Promad Design Studio's work with ${company.name}.`,
    path: `/companies/${slug}`,
    image: company.thumbnail,
    imageAlt: company.name,
  })
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const company = getCompanyBySlug(slug)

  if (!company) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="relative h-[40vh] min-h-[300px] w-full overflow-hidden">
          {company.thumbnail && (
            <Image
              src={company.thumbnail}
              alt={`${company.name} banner`}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 flex items-end">
            <div className="container mx-auto px-4 pb-8">
              <Link href="/companies">
                <Button variant="ghost" size="sm" className="mb-4 -ml-2">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Companies
                </Button>
              </Link>
              <div className="flex items-center gap-6">
                {(company.logo?.dark || company.logo?.light) && (
                  <div className="bg-background/90 backdrop-blur rounded-xl p-3 shadow-lg">
                    <Image
                      src={company.logo?.dark || company.logo?.light || ''}
                      alt={`${company.name} logo`}
                      width={80}
                      height={80}
                      className="object-contain"
                    />
                  </div>
                )}
                <div>
                  <h1 className="text-4xl md:text-5xl font-bold mb-2">{company.name}</h1>
                  {company.period && (
                    <p className="font-mono text-lg text-muted-foreground">
                      {company.period}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {company.description && (
          <div className="container mx-auto px-4 py-12">
            <p className="text-xl text-muted-foreground max-w-3xl">
              {company.description}
            </p>
          </div>
        )}

        {/* Projects Section */}
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-8">
            Projects ({company.projects.length})
          </h2>

          {company.projects.length === 0 ? (
            <p className="text-muted-foreground">No projects available yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {company.projects.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group"
                >
                  <Card className="overflow-hidden h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                    <div className="relative h-48 w-full overflow-hidden bg-muted">
                      {project.thumbnail && (
                        <Image
                          src={project.thumbnail}
                          alt={`${project.name} thumbnail`}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/10 to-black/60" />
                    </div>
                    <div className="p-6">
                      <h3 className="font-serif italic text-2xl font-semibold mb-2 group-hover:text-primary transition-colors">
                        {project.name}
                      </h3>
                      <p className="font-mono text-sm text-primary/80 mb-3">
                        @ {company.name}
                      </p>
                      {project.description && (
                        <p className="text-muted-foreground line-clamp-2 mb-4">
                          {project.description}
                        </p>
                      )}
                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {project.tags.slice(0, 3).map((tag, tagIndex) => (
                            <Badge key={tagIndex} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {project.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{project.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                      <span className="text-primary font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        View Project →
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
