import { ArrowUpRight, LinkedinLogo } from "@phosphor-icons/react/dist/ssr"
import Link from "next/link"
import { LogoText } from "@/components/logo-text"
import { BOOK_A_CALL_URL, CONTACT_EMAIL } from "@/lib/contact"

const linkClass =
  "inline-flex items-center gap-1 py-1 text-muted-foreground hover:text-primary transition-colors"

const exploreLinks = [
  { label: "Our work", href: "/companies" },
  { label: "Skills & Expertise", href: "/#skills" },
  { label: "AI Playbook", href: "/ai-playbook" },
  { label: "Motion", href: "/motion" },
  { label: "Pro Timeline", href: "/pro-timeline" },
]

// A static page outside the app router, so it needs a full page load rather than next/link
const yearInReview = { label: "2026, a year in code", href: "/2026" }

export function Footer() {
  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand and Description */}
          <div className="col-span-2">
            <h3 className="text-2xl font-bold mb-4">
              <LogoText size="h3" />
            </h3>
            <p className="text-muted-foreground">
              A remote-first, global Product Studio specializing in UX design,
              front-end development, branding and motion design.
            </p>
          </div>

          <nav aria-label="Explore">
            <h4 className="font-semibold mb-3">Explore</h4>
            <ul className="space-y-1">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={yearInReview.href} className={linkClass}>
                  {yearInReview.label}
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <h4 className="font-semibold mb-3">Get in touch</h4>
            <ul className="space-y-1">
              <li>
                <a href={BOOK_A_CALL_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Book a call
                  <ArrowUpRight className="w-3.5 h-3.5" weight="bold" />
                </a>
              </li>
              <li>
                <Link href="/#contact" className={linkClass}>
                  Share your requirements
                </Link>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/shuprobho"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <LinkedinLogo weight="fill" className="w-4 h-4" />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} <LogoText size="p" ></LogoText>. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
