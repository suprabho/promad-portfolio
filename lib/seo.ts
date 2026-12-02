import type { Metadata } from "next"

export const SITE_NAME = "Promad Design Studio"
export const SITE_URL = "https://promad.design"
export const DEFAULT_OG_IMAGE = "/images/hero-bg.webp"

type PageMetaInput = {
  /** Page title without the brand suffix; the root layout's template adds it. */
  title: string
  description: string
  /** Path from the site root, e.g. "/career". */
  path: string
  image?: string
  imageAlt?: string
}

/**
 * Title, description, Open Graph and Twitter tags for one page.
 * Next.js replaces (not merges) openGraph and twitter per segment, so each
 * page needs its own copy or it falls back to the homepage's share preview.
 */
export function pageMetadata({ title, description, path, image, imageAlt }: PageMetaInput): Metadata {
  const shareTitle = `${title} | ${SITE_NAME}`
  const images = [{ url: image ?? DEFAULT_OG_IMAGE, alt: imageAlt ?? shareTitle }]

  return {
    title,
    description,
    openGraph: {
      title: shareTitle,
      description,
      url: `${SITE_URL}${path}`,
      siteName: SITE_NAME,
      images,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: images.map((i) => i.url),
      creator: "@suprabho",
    },
  }
}
