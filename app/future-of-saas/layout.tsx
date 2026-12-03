import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "Beyond SaaS: The Autonomous Work Layer",
  description:
    "A Promad thesis for blockchain intelligence teams: an agentic work layer that turns an analyst's question into a court-ready answer in seconds, not days.",
  path: "/future-of-saas",
})

// Server layout so this client-rendered page can export its own metadata
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
