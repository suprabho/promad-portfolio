import type { CSSProperties } from "react"
import Image from "next/image"
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr"
import type { EvolutionChapter, EvolutionSequence, EvolutionStudy } from "./evolution-types"

const container = "mx-auto box-border max-w-[1280px] px-[5%]"

/** One period: its story, then its screens in a row that scrolls sideways on small screens. */
function Chapter({ chapter }: { chapter: EvolutionChapter }) {
  const headingId = `chapter-${chapter.period}`
  return (
    <section aria-labelledby={headingId} className="border-t border-white/15 py-20 md:py-24">
      <div className={`${container} grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
        <div>
          <p className="font-serif text-[clamp(3.5rem,8vw,6rem)] font-semibold leading-none text-[var(--cs-accent)]">
            {chapter.period}
          </p>
          <h2 id={headingId} className="mt-5 max-w-[16ch] text-balance font-serif text-[clamp(1.9rem,3.2vw,2.75rem)] font-semibold leading-[1.1]">
            {chapter.title}
          </h2>
        </div>
        <div className="max-w-[42rem] space-y-5 text-lg leading-[1.6] text-[#c3c6d1]">
          {chapter.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>

      <div
        role="region"
        aria-label={`Screens from ${chapter.period}`}
        tabIndex={0}
        className="mt-14 snap-x snap-mandatory scroll-px-[5%] overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cs-accent)] md:overflow-visible"
      >
        <div className="mx-auto flex w-max max-w-none items-center gap-5 px-[5vw] md:w-full md:max-w-[1280px] md:items-start md:px-[5%]">
          {chapter.screens.map((s) => {
            const wide = s.width > s.height
            return (
              // Sharing the row by aspect ratio gives every screen the same height
              <figure
                key={s.src}
                style={{ "--ratio": s.width / s.height } as CSSProperties}
                className={`m-0 shrink-0 snap-start md:w-0 md:min-w-0 md:shrink md:[flex-grow:var(--ratio)] ${wide ? "w-[82vw]" : "w-[58vw] max-w-[280px] md:max-w-none"}`}
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  width={s.width}
                  height={s.height}
                  sizes={wide ? "(min-width: 768px) 45vw, 82vw" : "(min-width: 768px) 20vw, 58vw"}
                  className="h-auto w-full rounded-2xl"
                />
                <figcaption className="mt-3 text-[0.9rem] leading-[1.45] text-[#a9adbb]">{s.caption}</figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Sequence({ item }: { item: EvolutionSequence }) {
  return (
    <li className="grid gap-x-10 gap-y-3 border-t border-white/15 py-6 md:grid-cols-[180px_minmax(0,1fr)]">
      <div>
        <h3 className="text-lg font-semibold leading-[1.3]">{item.version}</h3>
        {item.note && <p className="text-[0.95rem] text-[#a9adbb]">{item.note}</p>}
      </div>
      <ol className="flex flex-wrap gap-2">
        {item.steps.map((step) => (
          <li
            key={step}
            className={`rounded-full px-4 py-2 text-[0.95rem] leading-[1.3] ${
              step === item.highlight
                ? "bg-[var(--cs-accent)] font-semibold text-[#14161a]"
                : "border border-white/25 text-[#c3c6d1]"
            }`}
          >
            {step}
          </li>
        ))}
      </ol>
    </li>
  )
}

export function EvolutionPage({ study }: { study: EvolutionStudy }) {
  return (
    <div className="bg-[#0a0b14] font-sans text-white" style={{ "--cs-accent": study.accent } as CSSProperties}>
      {/* Hero */}
      <header className="overflow-hidden bg-[var(--cs-accent)] pt-24 text-[#14161a]">
        <div className={container}>
          <p className="m-0 text-base font-semibold">Product design for {study.client}</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,9vw,7.5rem)] font-semibold italic leading-[0.95]">
            {study.name}
          </h1>
          <p className="mt-8 max-w-[46rem] text-[clamp(1.2rem,1.9vw,1.6rem)] font-medium leading-[1.35]">{study.intro}</p>

          <ol className="mt-16 grid grid-cols-4 gap-3 md:gap-8">
            {study.lineup.map((s) => (
              <li key={s.src}>
                <p className="mb-3 font-serif text-xl font-semibold leading-none md:text-3xl">{s.label}</p>
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-xl shadow-[0_-8px_36px_rgba(0,0,0,0.18)] md:rounded-t-3xl">
                  <Image
                    src={s.src}
                    alt={s.alt}
                    fill
                    priority
                    sizes="(min-width: 1280px) 264px, 22vw"
                    className="object-cover object-top"
                  />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </header>

      {/* The question the flow kept answering */}
      <section className={`${container} py-24`}>
        <h2 className="max-w-[18ch] text-balance font-serif text-[clamp(2.25rem,5.5vw,4.5rem)] font-semibold leading-[1.05]">
          {study.question.text}
        </h2>
        <div className="mt-8 max-w-[44rem] space-y-5 text-lg leading-[1.6] text-[#c3c6d1]">
          {study.question.context.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {study.chapters.map((c) => (
        <Chapter key={c.period} chapter={c} />
      ))}

      {/* Every version's steps, side by side */}
      <section className="border-t border-white/15 py-24">
        <div className={container}>
          <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.1]">
            {study.sequences.heading}
          </h2>
          <p className="mt-5 max-w-[44rem] text-lg leading-[1.6] text-[#c3c6d1]">{study.sequences.intro}</p>
          <ol className="mt-12 border-b border-white/15">
            {study.sequences.items.map((item) => (
              <Sequence key={item.version} item={item} />
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-x-14 gap-y-8">
            <p className="max-w-[40rem] text-[0.95rem] leading-[1.55] text-[#a9adbb]">{study.note}</p>
            <a
              href={study.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--cs-accent)] px-[26px] py-3.5 text-base font-semibold text-[#14161a] no-underline transition-opacity hover:opacity-85"
            >
              {study.link.label}
              <ArrowUpRight weight="bold" className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
