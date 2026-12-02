"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import type { Application } from "@splinetool/runtime"
import { LogoText } from "@/components/logo-text"

const SCENE_URL = "/spline/scene.splinecode"
const POSTER_URL = "/spline/scene-poster.webp"
// The 3D scene only runs where it sits beside the text (lg and up) and the
// visitor hasn't asked for reduced motion. Everyone else gets the poster,
// animated with a CSS copy of the scene's loop unless they reduce motion.
const SCENE_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"

export function HeroSection() {
  const sceneRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    const container = sceneRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const media = window.matchMedia(SCENE_QUERY)
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

    let app: Application | null = null
    let disposed = false
    let loadRequested = false
    let inView = false
    let idleHandle: number | null = null
    let timeoutHandle: number | null = null

    // Render only while the scene is on screen, the tab is visible and the
    // viewport is still large enough to show it.
    const sync = () => {
      if (!app) return
      const shouldRun = inView && media.matches && document.visibilityState === "visible"
      if (shouldRun && app.isStopped) app.play()
      else if (!shouldRun && !app.isStopped) app.stop()
    }

    const loadScene = async () => {
      try {
        const { Application: SplineApplication } = await import("@splinetool/runtime")
        if (disposed) return
        const instance = new SplineApplication(canvas)
        await instance.load(SCENE_URL)
        if (disposed) {
          instance.dispose()
          return
        }
        app = instance
        setSceneReady(true)
        sync()
      } catch (error) {
        console.error("Failed to load Spline scene:", error)
      }
    }

    // Wait for the page to finish loading and the main thread to go idle, so
    // the runtime never competes with first paint or the page loader.
    const requestLoad = () => {
      if (loadRequested || saveData || !media.matches || !inView) return
      loadRequested = true
      const start = () => {
        if (disposed) return
        if (typeof window.requestIdleCallback === "function") {
          idleHandle = window.requestIdleCallback(() => loadScene(), { timeout: 2000 })
        } else {
          timeoutHandle = window.setTimeout(loadScene, 200)
        }
      }
      if (document.readyState === "complete") start()
      else window.addEventListener("load", start, { once: true })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        if (inView) requestLoad()
        sync()
      },
      { rootMargin: "200px" }
    )
    observer.observe(container)

    const onMediaChange = () => {
      requestLoad()
      sync()
    }
    media.addEventListener("change", onMediaChange)
    document.addEventListener("visibilitychange", sync)

    return () => {
      disposed = true
      observer.disconnect()
      media.removeEventListener("change", onMediaChange)
      document.removeEventListener("visibilitychange", sync)
      if (idleHandle !== null) window.cancelIdleCallback?.(idleHandle)
      if (timeoutHandle !== null) window.clearTimeout(timeoutHandle)
      app?.dispose()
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
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                <LogoText textColor="text-black" />
              </h1>
              <p className="mt-6 text-xl md:text-2xl text-black leading-relaxed">
                A remote-first, global creative collective. We love to solve problems and make everyone's life a little delightful with great experiences. We primarily specialize in strategizing and crafting excepectional products, brands and web experiences.
              </p>
            </div>
            {/* Spline Scene */}
            <div ref={sceneRef} className="relative flex w-full lg:w-[40%] max-w-2xl mx-auto" style={{ aspectRatio: '1/1' }}>
              <Image
                src={POSTER_URL}
                alt=""
                aria-hidden="true"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className={`origin-[83.5%_20.8%] object-contain transition-opacity duration-700 ${sceneReady ? "lg:opacity-0" : "motion-safe:animate-hero-mark-breathe"}`}
              />
              <canvas
                ref={canvasRef}
                className={`absolute inset-0 hidden h-full w-full transition-opacity duration-700 lg:block ${sceneReady ? "opacity-100" : "opacity-0"}`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
