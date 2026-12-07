"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import { ArrowUpRight } from "@phosphor-icons/react"
import type { CaseStudy, CaseStudyShot } from "./types"

// Where each card sits relative to the front of the header stack.
const poses = [
  { transform: "translateY(0px) scale(1)", opacity: 1, zIndex: 3 },
  { transform: "translateY(-40px) scale(0.94)", opacity: 0.9, zIndex: 2 },
  { transform: "translateY(-76px) scale(0.88)", opacity: 0.75, zIndex: 1 },
]

const ease = "[transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)]"
const container = "mx-auto box-border max-w-[1280px] px-[5%]"

// Text, hairline and button colours that sit on the accent band.
const onAccentTheme = {
  dark: { text: "#14161a", rule: "rgba(20,22,26,0.25)", buttonBg: "#14161a" },
  light: { text: "#ffffff", rule: "rgba(255,255,255,0.35)", buttonBg: "#ffffff" },
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduce(mq.matches)
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return reduce
}

/** Cycles the stacked screenshots in the header. */
function ScreenDeck({ deck }: { deck: CaseStudyShot[] }) {
  const reduce = usePrefersReducedMotion()
  const [front, setFront] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setFront((f) => (f + 1) % deck.length), 3200)
    return () => clearInterval(id)
  }, [reduce, deck.length])

  return (
    <div className="relative mt-28 aspect-[16/8]">
      {deck.map((card, i) => (
        <div
          key={card.src}
          className={`absolute inset-0 origin-top overflow-hidden rounded-t-3xl bg-white shadow-[0_-12px_48px_rgba(0,0,0,0.26)] transition-[transform,opacity] [transition-duration:900ms] ${ease}`}
          style={poses[(i - front + deck.length) % deck.length]}
        >
          <Image
            src={card.src}
            alt={card.alt}
            fill
            priority={i === 0}
            sizes="(min-width: 1280px) 1152px, 90vw"
            className="object-cover object-top"
          />
        </div>
      ))}
    </div>
  )
}

/** A screenshot that zooms into its detail while it is in view. */
function ZoomShot({ src, alt, focus, zoom }: CaseStudyShot & { focus: string; zoom: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce || !("IntersectionObserver" in window)) {
      const t = setTimeout(() => setSeen(true), 700)
      return () => clearTimeout(t)
    }
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.55 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="relative aspect-[16/11] min-w-0 flex-[1.4_1_460px] overflow-hidden rounded-2xl bg-white"
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1280px) 680px, 90vw"
        className={`object-cover transition-transform [transition-duration:1600ms] ${ease}`}
        style={{
          objectPosition: focus,
          transformOrigin: focus,
          transform: seen ? `scale(${zoom})` : "scale(1)",
        }}
      />
    </div>
  )
}

export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const theme = onAccentTheme[study.onAccent]
  const { stages } = study.challenges
  const vars = {
    "--cs-accent": study.accent,
    "--cs-on-accent": theme.text,
    "--cs-rule": theme.rule,
    "--cs-button-bg": theme.buttonBg,
  } as CSSProperties

  return (
    <div className="bg-[#0a0b14] font-sans text-white" style={vars}>
      {/* Hero */}
      <header className="overflow-hidden bg-[var(--cs-accent)] pt-24 text-[var(--cs-on-accent)]">
        <div className={container}>
          <p className="m-0 text-base font-semibold">Product design for {study.client}</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,9vw,7.5rem)] font-semibold italic leading-[0.95]">
            {study.name}
          </h1>
          <p className="mt-8 max-w-[42rem] text-[clamp(1.25rem,2.2vw,1.875rem)] font-medium leading-[1.3]">
            {study.intro}
          </p>

          <dl className="mt-14 flex max-w-[56rem] flex-wrap gap-x-12 gap-y-6 border-t border-[var(--cs-rule)] pt-6">
            {study.stats.map((s) => (
              <div key={s.value} className="min-w-0 flex-[1_1_180px]">
                <dt className="font-serif text-5xl font-semibold leading-none">{s.value}</dt>
                <dd className="m-0 mt-2.5 max-w-[22ch] text-base leading-[1.35]">{s.label}</dd>
              </div>
            ))}
          </dl>

          <ScreenDeck deck={study.deck} />
        </div>
      </header>

      {/* Challenges and solutions */}
      <section className={`${container} py-24`}>
        <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.1]">
          {study.challenges.heading}
        </h2>
        {study.challenges.intro && (
          <p className="mt-5 max-w-[44rem] text-lg leading-[1.6] text-[#a9adbb]">{study.challenges.intro}</p>
        )}
        {stages && (
          <ol className="mt-14 flex flex-wrap gap-6">
            {stages.map((stage, i) => (
              <li key={stage} className="min-w-0 flex-[1_1_200px] border-t-2 border-[var(--cs-accent)] pt-5">
                <p className="font-serif text-[2rem] font-semibold leading-none">{i + 1}</p>
                <p className="mt-3.5 text-lg font-semibold leading-[1.3]">{stage}</p>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-[72px] flex flex-col gap-28">
          {study.challenges.items.map((c, i) => (
            <div
              key={c.title}
              className={`flex flex-wrap items-center gap-x-14 gap-y-10 ${i % 2 === 1 ? "flex-row-reverse" : "flex-row"}`}
            >
              <div className="min-w-0 flex-[1_1_360px]">
                {stages && (
                  <p className="mb-3.5 text-base font-semibold text-[#a9adbb]">
                    Stage {i + 1} of {stages.length}
                  </p>
                )}
                <h3 className="font-serif text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-[1.1]">
                  {c.title}
                </h3>
                <p className="mt-5 text-lg leading-[1.6] text-[#a9adbb]">{c.problem}</p>
                <div className="mt-7 h-1 w-12 bg-[var(--cs-accent)]" aria-hidden />
                <p className="mt-4 text-lg leading-[1.6]">{c.solution}</p>
              </div>
              <ZoomShot {...c.shot} />
            </div>
          ))}
        </div>
      </section>

      {/* Outcomes */}
      <section className="bg-[var(--cs-accent)] text-[var(--cs-on-accent)]">
        <div className={`${container} flex flex-wrap gap-x-14 gap-y-10 py-24`}>
          <h2 className="flex-[1_1_280px] font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.1]">
            Outcomes
          </h2>
          <div className="min-w-0 flex-[2_1_520px]">
            <ul className="border-b border-[var(--cs-rule)]">
              {study.outcomes.map((o) => (
                <li
                  key={o}
                  className="border-t border-[var(--cs-rule)] py-5 text-[clamp(1.15rem,1.8vw,1.5rem)] font-medium leading-[1.35]"
                >
                  {o}
                </li>
              ))}
            </ul>
            <a
              href={study.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--cs-button-bg)] px-[26px] py-3.5 text-base font-semibold text-[var(--cs-accent)] no-underline transition-opacity hover:opacity-85"
            >
              {study.link.label}
              <ArrowUpRight weight="bold" className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* More screens */}
      {study.moreScreens && study.moreScreens.length > 0 && (
        <section className={`${container} py-24`}>
          <h2 className="font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-semibold">More screens</h2>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-8">
            {study.moreScreens.map((s) => (
              <figure key={s.src} className="m-0 min-w-0 flex-[1_1_420px]">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-white">
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    sizes="(min-width: 1280px) 564px, 90vw"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="mt-3 text-[0.9rem] leading-[1.55] text-[#a9adbb]">{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
