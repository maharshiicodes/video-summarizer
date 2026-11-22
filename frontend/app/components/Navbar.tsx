'use client'
import { useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "motion/react"
import { ease } from "@/app/lib/motion"
import { PRODUCT_NAME } from "@/app/lib/brand"
import LinkButton from "./LinkButton"

const spring = { type: "spring", stiffness: 500, damping: 35, mass: 0.6 } as const

const links = [
  { href: "#how-it-works", label: "how it works", desktopOnly: true },
  { href: "#demo", label: "demo", desktopOnly: true },
  { href: "/login", label: "log in", desktopOnly: false },
]

export default function Navbar() {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <motion.nav
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: 0.2 }}
      className="fixed inset-x-0 top-4 z-50 mx-auto flex w-fit items-center rounded-2xl bg-neutral-900/90 p-1.5 pl-4 shadow-[0_1px_2px_rgba(0,0,0,0.2),0_16px_40px_-16px_rgba(0,0,0,0.5)] ring-1 ring-white/10 backdrop-blur-xl backdrop-saturate-150"
    >
      <Link href="/" className="mr-4 font-manrope text-[15px] font-medium tracking-[-0.01em] text-white">
        {PRODUCT_NAME}
      </Link>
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
      <LinkButton href="/register" size="sm" className="ml-1">
        sign up
      </LinkButton>
    </motion.nav>
  )
}