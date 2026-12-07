"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Pause, Play } from "@phosphor-icons/react"
import type { Company } from "@/lib/portfolio"

// How long each company stays on screen before the tabs move on
const ROTATE_MS = 8000

interface CompanyProjectTabsProps {
  companies: Company[]
}

export function CompanyProjectTabs({ companies }: CompanyProjectTabsProps) {
  const [active, setActive] = useState(0)
  // Paused by the visitor's own button: stays until they press play again
  const [stopped, setStopped] = useState(false)
  // Paused while the visitor is pointing at or tabbing through the section
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inView, setInView] = useState(false)
  const reduceMotion = useReducedMotion()

  const sectionRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const rotating = !reduceMotion && !stopped
  const paused = !rotating || hovering || focused || !inView

  // Rotation only runs while the section is on screen
  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Keep the active tab visible in the scrollable row without scrolling the page
  useEffect(() => {
    const list = listRef.current
    const tab = tabRefs.current[active]
    if (!list || !tab) return
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2
    list.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" })
  }, [active, reduceMotion])

  const next = useCallback(() => setActive((i) => (i + 1) % companies.length), [companies.length])

  const select = (index: number, focus = false) => {
    setActive(index)
    if (focus) tabRefs.current[index]?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = companies.length - 1
    const keys: Record<string, number> = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }
    if (event.key in keys) {
      event.preventDefault()
      select(keys[event.key], true)
    }
  }

  const company = companies[active]
  if (!company) return null

  return (
    <div
      ref={sectionRef}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false)
      }}
    >
      <div className="mb-6 flex items-start gap-3 md:mb-8">
        <div
          ref={listRef}
          role="tablist"
          aria-label="Companies"
          onKeyDown={onKeyDown}
          className="-mx-4 flex flex-1 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {companies.map((c, index) => {
            const selected = index === active
            const light = c.logo?.light || c.logo?.dark
            const dark = c.logo?.dark || c.logo?.light
            return (
              <button
                key={c.slug}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                id={`company-tab-${c.slug}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`company-panel-${c.slug}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(index)}
                className={`relative flex shrink-0 items-center gap-2 overflow-hidden rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selected
                    ? "border-foreground bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {light && (
                  <span
                    className={`relative h-5 w-5 shrink-0 transition ${
                      selected ? "" : "opacity-70 grayscale"
                    }`}
                  >
                    <Image src={light} alt="" fill sizes="20px" className="object-contain dark:hidden" />
                    <Image src={dark!} alt="" fill sizes="20px" className="hidden object-contain dark:block" />
                  </span>
                )}
                <span className="whitespace-nowrap">{c.name}</span>
                {selected && rotating && (
                  <span
                    // Remount per tab so the bar restarts from empty
                    key={`${c.slug}-${active}`}
                    aria-hidden="true"
                    onAnimationEnd={next}
                    style={
                      {
                        "--tab-duration": `${ROTATE_MS}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      } as React.CSSProperties
                    }
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-tab-progress bg-foreground"
                  />
                )}
              </button>
            )
          })}
        </div>

        {!reduceMotion && (
          <button
            type="button"
            onClick={() => setStopped((s) => !s)}
            aria-label={stopped ? "Resume rotating companies" : "Pause rotating companies"}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex"
          >
            {stopped ? <Play className="h-4 w-4" weight="fill" /> : <Pause className="h-4 w-4" weight="fill" />}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={company.slug}
          id={`company-panel-${company.slug}`}
          role="tabpanel"
          aria-labelledby={`company-tab-${company.slug}`}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <div className="mb-6 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
            <p className="max-w-2xl text-muted-foreground">{company.description}</p>
            {company.period && (
              <p className="shrink-0 font-mono text-xs text-muted-foreground/80">{company.period}</p>
            )}
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {company.projects.map((project) => (
              <li key={project.slug} className="flex flex-col overflow-hidden rounded-xl border bg-card">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                  {project.thumbnail && (
                    <Image
                      src={project.thumbnail}
                      alt={`${project.name} for ${company.name}`}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="mb-1 font-semibold leading-snug">{project.name.trim()}</h3>
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
