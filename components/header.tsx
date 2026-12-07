"use client"

import Link from "next/link"
import { LogoRive } from "./logo-rive"
import { ThemeToggle } from "./theme-toggle"

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 max-w-screen-2xl justify-between items-center mx-auto">
        <Link
          href="/"
          aria-label="Go to home page"
          className="md:ml-4 h-full w-40 RiveContainer block cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogoRive />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  )
} 