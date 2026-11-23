'use client'
import { useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react"
import { ease } from "@/app/lib/motion"
import { PRODUCT_NAME } from "@/app/lib/brand"
import LinkButton from "./LinkButton"

const spring = { type: "spring", stiffness: 500, damping: 35, mass: 0.6 } as const
const shrink = { type: "spring", stiffness: 300, damping: 32, mass: 0.8 } as const

const links = [
  { href: "#how-it-works", label: "how it works", desktopOnly: true },
  { href: "#demo", label: "demo", desktopOnly: true },
  { href: "/login", label: "log in", desktopOnly: false },
]

export default function Navbar() {
  const [hovered, setHovered] = useState<string | null>(null)
  const [compact, setCompact] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, "change", (y) => {
    if (!compact && y > 48) setCompact(true)
    else if (compact && y < 16) setCompact(false)
  })

  return (
    <motion.nav
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: compact ? 0 : 8 }}
      transition={{ layout: shrink, y: shrink, opacity: { duration: 0.4, ease, delay: 0.2 } }}
      style={{ borderRadius: 16 }}
      className={`fixed inset-x-0 top-4 z-50 mx-auto flex items-center bg-neutral-900/90 p-1.5 pl-4 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_16px_40px_-16px_rgba(0,0,0,0.5)] ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150 ${
        compact ? "w-fit gap-4" : "w-[min(56rem,calc(100%-2rem))] justify-between gap-4"
      }`}
    >
      <motion.div layout="position" transition={{ layout: shrink }}>
        <Link href="/" className="font-manrope text-[15px] font-medium tracking-[-0.01em] text-white">
          {PRODUCT_NAME}
        </Link>
      </motion.div>

      <motion.div layout="position" transition={{ layout: shrink }} className="flex items-center gap-1">
        <div className="flex items-center" onMouseLeave={() => setHovered(null)}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onMouseEnter={() => setHovered(l.href)}
              className={`relative rounded-xl px-3 py-1.5 font-manrope text-sm ${l.desktopOnly ? "hidden sm:block" : ""}`}
            >
              <AnimatePresence>
                {hovered === l.href && (
                  <motion.span
                    layoutId="nav-hover"
                    className="absolute inset-0 rounded-xl bg-white/10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ ...spring, opacity: { duration: 0.15, ease } }}
                  />
                )}
              </AnimatePresence>
              <motion.span
                className="relative"
                initial={false}
                animate={{ color: hovered === l.href ? "#ffffff" : "#a3a3a3" }}
                transition={{ duration: 0.15, ease }}
              >
                {l.label}
              </motion.span>
            </Link>
          ))}
        </div>
        <LinkButton href="/register" size="sm">
          sign up
        </LinkButton>
      </motion.div>
    </motion.nav>
  )
}