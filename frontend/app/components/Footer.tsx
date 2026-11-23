'use client'
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import { ease } from "@/app/lib/motion"
import { PRODUCT_NAME } from "@/app/lib/brand"
import LinkButton from "./LinkButton"

const MotionLink = motion.create(Link)

const spring = { type: "spring", stiffness: 260, damping: 32, mass: 0.8 } as const

const dither = "repeating-conic-gradient(rgba(0,0,0,0.09) 0% 25%, transparent 0% 50%)"

const columns = [
  {
    title: "product",
    links: [
      { label: "get started", href: "/register", external: false },
      { label: "log in", href: "/login", external: false },
    ],
  },
  {
    title: "maker",
    links: [
      { label: "portfolio", href: "https://www.maharshicodes.in", external: true },
      { label: "github", href: "https://github.com/maharshiicodes", external: true },
      { label: "x", href: "https://x.com/maharshi_l1311", external: true },
    ],
  },
]

const hover = {
  initial: false,
  whileHover: { color: "#fafafa" },
  transition: { type: "spring", stiffness: 500, damping: 30 },
  style: { color: "#a3a3a3" },
} as const

function FooterLink({ label, href, external }: { label: string; href: string; external: boolean }) {
  const className = "inline-block font-manrope text-sm"
  if (external) {
    return (
      <motion.a href={href} target="_blank" rel="noopener noreferrer" {...hover} className={className}>
        {label}
      </motion.a>
    )
  }
  return (
    <MotionLink href={href} {...hover} className={className}>
      {label}
    </MotionLink>
  )
}

export default function Footer() {
  return (
    <footer className="bg-neutral-950 px-4 pb-10 pt-24 md:px-6">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={spring}
        className="mx-auto max-w-6xl rounded-[22px] bg-neutral-900 p-1.5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
      >
        <div className="relative isolate flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl p-8 md:min-h-[460px] md:p-10">
          <Image
            src="/footer.png"
            alt=""
            fill
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="-z-20 object-cover"
            style={{ objectPosition: "50% 35%" }}
          />
          <div className="absolute inset-0 -z-10" style={{ backgroundImage: dither, backgroundSize: "4px 4px" }} />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

          <span className="font-manrope text-lg font-medium tracking-[-0.02em] text-white">{PRODUCT_NAME}</span>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ ...spring, delay: 0.15 }}
            className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
          >
            <h2 className="max-w-lg font-manrope text-4xl font-medium leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl md:text-6xl">
              ready to watch less?
            </h2>
            <div className="flex gap-2.5">
              <LinkButton href="/register">get started</LinkButton>
              <LinkButton href="/login" variant="glass">log in</LinkButton>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <div className="mx-auto mt-20 grid max-w-6xl gap-12 px-2 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <span className="font-manrope text-lg font-medium tracking-[-0.02em] text-neutral-50">{PRODUCT_NAME}</span>
          <p className="mt-3 max-w-xs font-manrope text-sm leading-6 text-neutral-400">
            Chat with any YouTube video. Answers come only from what's said in it.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="font-manrope text-sm font-medium text-neutral-100">{col.title}</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <FooterLink {...l} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-16 flex max-w-6xl justify-between border-t border-white/5 px-2 pt-6 font-manrope text-xs text-neutral-500">
        <span>© 2026 {PRODUCT_NAME}</span>
        <span>built by Maharshi</span>
      </div>
    </footer>
  )
}