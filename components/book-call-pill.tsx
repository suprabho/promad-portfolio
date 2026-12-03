"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { CalendarPlus } from "@phosphor-icons/react"
import { BOOK_A_CALL_URL } from "@/lib/contact"

/**
 * Floating "Book a call" pill for phones. It appears once the first screen has
 * scrolled away and hides again while the Get in touch section or the footer is
 * on screen, so it never sits on top of the real contact options.
 */
export function BookCallPill() {
  const [pastHero, setPastHero] = useState(false)
  const [nearContact, setNearContact] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    const targets = [document.getElementById("contact"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el !== null
    )
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
      })
      setNearContact(visible.size > 0)
    })
    targets.forEach((el) => observer.observe(el))

    return () => {
      window.removeEventListener("scroll", onScroll)
      observer.disconnect()
    }
  }, [])

  const show = pastHero && !nearContact

  return (
    // The wrapper centres the pill; framer-motion owns the pill's own transform.
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center md:hidden">
      <AnimatePresence>
        {show && (
          <motion.a
            key="book-call-pill"
            href={BOOK_A_CALL_URL}
            target="_blank"
            rel="noopener noreferrer"
            initial={reduceMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: 24, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 font-medium text-[#FAFF00] shadow-2xl ring-1 ring-[#FAFF00]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFF00]"
          >
            <CalendarPlus className="h-5 w-5" weight="bold" />
            Book a call
          </motion.a>
        )}
      </AnimatePresence>
    </div>
  )
}
