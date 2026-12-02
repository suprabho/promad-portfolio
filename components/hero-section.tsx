"use client"

import Image from "next/image"
import { useEffect, useRef } from "react"
import { ArrowDown, CalendarPlus } from "@phosphor-icons/react"
import { LogoText } from "@/components/logo-text"

// Same Google Calendar booking page the Get in touch section embeds.
const BOOK_A_CALL_URL =
  "https://calendar.google.com/calendar/appointments/AcZssZ2qCBIleZaAspRQAI7wGxjegaDvn87d46Bd950=?gv=true"

export function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let splineApp: any = null

    const loadSpline = async () => {
      if (!canvasRef.current) return

      try {
        const { Application } = await import('@splinetool/runtime')
        splineApp = new Application(canvasRef.current)
        await splineApp.load('/spline/scene.splinecode')
      } catch (error) {
        console.error('Failed to load Spline scene:', error)
      }
    }

    loadSpline()

    return () => {
      if (splineApp) {
        splineApp.dispose?.()
      }
    }
  }, [])

  return (
    <section className="relative min-h-screen mt-[-100px]">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-bg.webp"
          alt="Hero background"
          fill
          className="object-cover"
          priority
          quality={100}
          unoptimized={true}
        />
        {/* Overlay */}
        <div className="absolute inset-0" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex min-h-screen items-center">
        <div className="container mx-auto px-4 mt-32 w-full">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Text Content */}
            <div className="flex flex-col w-full lg:w-[60%] h-fit bg-[#FAFF00] rounded-tl-[48px] rounded-br-[48px] border-tr-0 border-bl-0 p-8 md:p-12 shadow-2xl">
              <p className="font-bold tracking-tight">
                <LogoText textColor="text-black" size="h5" />
              </p>
              <h1 className="mt-4 text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] text-black">
                We design and build products, brands and web experiences.
              </h1>
              <p className="mt-5 text-lg md:text-2xl text-black/70 leading-relaxed">
                A remote-first, global creative collective that solves problems and makes everyday experiences a little more delightful.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <a
                  href={BOOK_A_CALL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-black px-6 py-3.5 font-medium text-[#FAFF00] transition-all hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFF00]"
                >
                  <CalendarPlus className="h-5 w-5" weight="bold" />
                  Book a call
                </a>
                <a
                  href="#work"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-black px-6 py-3 font-medium text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFF00]"
                >
                  See our work
                  <ArrowDown className="h-5 w-5" weight="bold" />
                </a>
              </div>
            </div>
            {/* Spline Scene */}
            <div className="flex w-full lg:w-[40%] max-w-2xl mx-auto" style={{ aspectRatio: '1/1' }}>
              <canvas ref={canvasRef} className="w-full h-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
