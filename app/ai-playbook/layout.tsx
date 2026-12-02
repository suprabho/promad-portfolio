import { pageMetadata } from "@/lib/seo"

export const metadata = pageMetadata({
  title: "AI in My Creative & Dev Workflow",
  description:
    "How Promad uses AI as creative infrastructure: Figma plugins, design system pipelines, generated visuals and tools that speed up design, video and front-end.",
  path: "/ai-playbook",
})

// Server layout so this client-rendered page can export its own metadata
export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
