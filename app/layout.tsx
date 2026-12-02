import type { Metadata } from 'next'
import './globals.css'
import { Manrope, Playfair_Display, Space_Mono } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { GoogleAnalytics } from '@/components/google-analytics'
import { SiteLoader } from '@/components/site-loader'
import { StructuredData } from '@/components/structured-data'

const manrope = Manrope({ 
  subsets: ['latin'],
  variable: '--font-manrope',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-space-mono',
  weight: ['400', '700'],
})

const siteTitle = 'Promad Design Studio | Product, Brand & Web Design in Gurugram'
const siteDescription =
  'Promad is a remote-first design and development studio in Gurugram, India. We design and build SaaS products, brands, websites, motion and data stories.'

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: '%s | Promad Design Studio',
  },
  description: siteDescription,
  metadataBase: new URL('https://promad.design'),
  // './' resolves against each page's own path, so every page gets a
  // self-referencing canonical on the apex domain. Pages can override it.
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: 'https://promad.design',
    siteName: 'Promad Design Studio',
    images: [
      {
        url: '/images/hero-bg.webp',
        alt: 'Promad Design Studio',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/images/hero-bg.webp'],
    creator: '@suprabho',
  },
  icons: {
    icon: [
      { url: "/images/icons/favicon.ico", sizes: "any" },
      { url: "/images/icons/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      { url: "/images/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${manrope.variable} ${playfair.variable} ${spaceMono.variable}`}>
      <body>
        <StructuredData />
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID ?? ""} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          {/* After next-themes' script, so the loader paints in the right theme */}
          <SiteLoader />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
