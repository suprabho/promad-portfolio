import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Suprabho Dhenki: The Evolution of a Designer",
  description:
    "From UX and motion to product management, code and founding Promad: Suprabho Dhenki's career across IIT Guwahati, 1mg, ClearTax, Merkle Science and Microsoft.",
  path: "/career",
})

// Server layout so this client-rendered page can export its own metadata
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
