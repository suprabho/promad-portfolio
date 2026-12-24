import type { MetadataRoute } from 'next'
import { getCompanies, getProjects } from '@/lib/portfolio'

const SITE_URL = 'https://promad.design'

// Public pages. Private routes (/proposals, /api) are left out on purpose.
const STATIC_ROUTES = [
  '',
  '/companies',
  '/projects',
  '/career',
  '/ai-playbook',
  '/motion',
  '/pro-timeline',
  '/future-of-saas',
  '/timeline',
  '/2026',
]

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === '' ? ('weekly' as const) : ('monthly' as const),
    priority: route === '' ? 1 : 0.8,
  }))

  const companyPages = getCompanies().map((company) => ({
    url: `${SITE_URL}/companies/${company.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  const projectPages = getProjects().map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...companyPages, ...projectPages]
}
