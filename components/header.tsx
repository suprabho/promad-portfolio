"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogoRive } from "./logo-rive"
import { ThemeToggle } from "./theme-toggle"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip"

export default function Header() {
  const pathname = usePathname()
  const isHome = pathname === "/"

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 max-w-screen-2xl justify-between items-center mx-auto">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/"
                aria-label="Promad — go to home page"
                aria-current={isHome ? "page" : undefined}
                className="md:ml-4 h-full w-40 RiveContainer block cursor-pointer rounded-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span aria-hidden="true" className="block h-full w-full">
                  <LogoRive />
                </span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {isHome ? "You're on the home page" : "Back to home"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <ThemeToggle />
      </div>
    </header>
  )
}
