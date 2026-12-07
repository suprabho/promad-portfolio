"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import { ArrowUpRight } from "@phosphor-icons/react"

const IMG = "/images/projects/clear/maxitc"

// The brand accent drives the header, outcome band and rules. Swap it here.
const ACCENT = "#FFB224"

const stats = [
  { value: "₹9,000 Cr+", label: "of tax credit unblocked, as reported by ClearTax" },
  { value: "3,000+", label: "businesses ClearTax says it has unblocked credit for" },
  { value: "7%", label: "profit growth ClearTax says its customers see" },
]

const deck = [
  {
    src: `${IMG}/vendor-view.jpg`,
    alt: "MaxITC vendor view with tax difference and matching status by supplier",
  },
  {
    src: `${IMG}/document-details.jpg`,
    alt: "MaxITC document details table comparing GSTR-2A and purchase register values",
  },
  {
    src: `${IMG}/reconciliation-summary.jpg`,
    alt: "MaxITC reconciliation summary grouped by match type",
  },
]

// Where each card sits relative to the front of the stack.
const poses = [
  { transform: "translateY(0px) scale(1)", opacity: 1, zIndex: 3 },
  { transform: "translateY(-40px) scale(0.94)", opacity: 0.9, zIndex: 2 },
  { transform: "translateY(-76px) scale(0.88)", opacity: 0.75, zIndex: 1 },
]

const challenges = [
  {
    title: "AI-based, PAN-level matching of GST data with the purchase register",
    problem:
      "Each invoice is recorded twice: in the company's purchase register and in the government's GSTR-2A. Unclaimed credit sits wherever the two records differ, across millions of rows.",
    solution:
      "MaxITC matches the two records automatically with AI-based, configurable PAN-level matching, and can run reconciliations on a schedule synced with the ERP. Every table then shows both values side by side, with a colour-coded match status on each row.",
    src: `${IMG}/document-details.jpg`,
    alt: "Close-up of the MaxITC document table with paired 2A and PR columns and match status chips",
    focus: "18% 55%",
    zoom: 1.35,
  },
  {
    title: "A separate starting point for tax and accounts payable teams",
    problem:
      "Indirect tax teams need to claim credit. Accounts payable teams need to know which vendors to pay. A single reconciliation table does not tell either team what to do first.",
    solution:
      "Each team gets its own launchpad showing the reconciliation summary, the amount of ITC still to claim and three recommended next steps.",
    src: `${IMG}/launchpad.jpg`,
    alt: "Close-up of the MaxITC launchpad with the reconciliation summary bar and recommendation cards",
    focus: "0% 45%",
    zoom: 1.12,
  },
  {
    title: "Recovering blocked credit from vendors",
    problem:
      "A missing or mismatched invoice becomes claimable only after the vendor corrects their GST filing.",
    solution:
      "The product recommends which vendor payments to hold, in full or for the GST amount only, and sends the vendor a reconciliation report by email from the same screen.",
    src: `${IMG}/payment-actions.jpg`,
    alt: "Close-up of the payment action summary showing recommended holds by match type",
    focus: "8% 60%",
    zoom: 1.12,
  },
]

const outcomes = [
  "One product covers the full ITC workflow: data import, reconciliation, claims, payment holds and vendor follow-up.",
  "ClearTax positions MaxITC as India's first end-to-end solution for maximising input tax credit.",
  "Later versions added a second data ingestion flow and a redesigned launchpad.",
]

const moreScreens = [
  {
    src: `${IMG}/reconciliation-summary.jpg`,
    alt: "Reconciliation summary table grouped by match type",
    caption:
      "Reconciliation summary. Suggested matches are flagged as credit unlocked by AI-based reconciliation.",
  },
  {
    src: `${IMG}/vendor-email.jpg`,
    alt: "Send email screen with an attached report and a templated message",
    caption:
      "Vendor follow-up email, with the filtered report attached and the vendor's details filled in automatically.",
  },
]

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
function ScreenDeck() {
  const reduce = usePrefersReducedMotion()
  const [front, setFront] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setFront((f) => (f + 1) % deck.length), 3200)
    return () => clearInterval(id)
  }, [reduce])

  return (
    <div className="relative mt-28 aspect-[16/8]">
      {deck.map((card, i) => {
        const pose = poses[(i - front + deck.length) % deck.length]
        return (
          <div
            key={card.src}
            className="absolute inset-0 origin-top overflow-hidden rounded-t-3xl bg-white shadow-[0_-12px_48px_rgba(0,0,0,0.26)] transition-[transform,opacity] duration-[900ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)]"
            style={pose}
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
        )
      })}
    </div>
  )
}

/** A screenshot that zooms into its detail while it is in view. */
function ZoomShot({ src, alt, focus, zoom }: { src: string; alt: string; focus: string; zoom: number }) {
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

  const imgStyle: CSSProperties = {
    objectPosition: focus,
    transformOrigin: focus,
    transform: seen ? `scale(${zoom})` : "scale(1)",
  }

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
        className="object-cover transition-transform duration-[1600ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)]"
        style={imgStyle}
      />
    </div>
  )
}

const container = "mx-auto box-border max-w-[1280px] px-[5%]"

export function MaxItcCaseStudy() {
  return (
    <div
      className="bg-[#0a0b14] font-sans text-white"
      style={{ "--maxitc-accent": ACCENT } as CSSProperties}
    >
      {/* Hero */}
      <header className="overflow-hidden bg-[var(--maxitc-accent)] pt-24 text-[#14161a]">
        <div className={container}>
          <p className="m-0 text-base font-semibold">Product design for ClearTax</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,9vw,7.5rem)] font-semibold italic leading-[0.95]">
            MaxITC
          </h1>
          <p className="mt-8 max-w-[42rem] text-[clamp(1.25rem,2.2vw,1.875rem)] font-medium leading-[1.3]">
            MaxITC is ClearTax&apos;s input tax credit (ITC) reconciliation platform for GST. Finance
            teams use it to match GSTR-2A against their purchase register, claim the credit they are
            owed and recover the rest from vendors.
          </p>

          <dl className="mt-14 flex max-w-[56rem] flex-wrap gap-x-12 gap-y-6 border-t border-[rgba(20,22,26,0.25)] pt-6">
            {stats.map((s) => (
              <div key={s.value} className="min-w-0 flex-[1_1_180px]">
                <dt className="font-serif text-5xl font-semibold leading-none">{s.value}</dt>
                <dd className="m-0 mt-2.5 max-w-[22ch] text-base leading-[1.35]">{s.label}</dd>
              </div>
            ))}
          </dl>

          <ScreenDeck />
        </div>
      </header>

      {/* Challenges and solutions */}
      <section className={`${container} py-24`}>
        <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.1]">
          Design challenges and solutions
        </h2>
        <div className="mt-[72px] flex flex-col gap-28">
          {challenges.map((c, i) => (
            <div
              key={c.title}
              className={`flex flex-wrap items-center gap-x-14 gap-y-10 ${i % 2 === 1 ? "flex-row-reverse" : "flex-row"}`}
            >
              <div className="min-w-0 flex-[1_1_360px]">
                <h3 className="font-serif text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-[1.1]">
                  {c.title}
                </h3>
                <p className="mt-5 text-lg leading-[1.6] text-[#a9adbb]">{c.problem}</p>
                <div className="mt-7 h-1 w-12 bg-[var(--maxitc-accent)]" aria-hidden />
                <p className="mt-4 text-lg leading-[1.6]">{c.solution}</p>
              </div>
              <ZoomShot src={c.src} alt={c.alt} focus={c.focus} zoom={c.zoom} />
            </div>
          ))}
        </div>
      </section>

      {/* Outcomes */}
      <section className="bg-[var(--maxitc-accent)] text-[#14161a]">
        <div className={`${container} flex flex-wrap gap-x-14 gap-y-10 py-24`}>
          <h2 className="flex-[1_1_280px] font-serif text-[clamp(2.25rem,4vw,3rem)] font-semibold leading-[1.1]">
            Outcomes
          </h2>
          <div className="min-w-0 flex-[2_1_520px]">
            <ul className="border-b border-[rgba(20,22,26,0.25)]">
              {outcomes.map((o) => (
                <li
                  key={o}
                  className="border-t border-[rgba(20,22,26,0.25)] py-5 text-[clamp(1.15rem,1.8vw,1.5rem)] font-medium leading-[1.35]"
                >
                  {o}
                </li>
              ))}
            </ul>
            <a
              href="https://cleartax.in/s/max-itc"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#14161a] px-[26px] py-3.5 text-base font-semibold text-[var(--maxitc-accent)] no-underline transition-opacity hover:opacity-85"
            >
              Learn about Max ITC
              <ArrowUpRight weight="bold" className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>

      {/* More screens */}
      <section className={`${container} py-24`}>
        <h2 className="font-serif text-[clamp(1.75rem,3vw,2.25rem)] font-semibold">More screens</h2>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-8">
          {moreScreens.map((s) => (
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
    </div>
  )
}
