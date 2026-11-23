'use client'
import { motion } from "motion/react"
import { ease } from "@/app/lib/motion"
import LinkButton from "./LinkButton"
import HeroBackground from "./HeroBackground"
import Navbar from "./Navbar"

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.5 } },
}

const item = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease } },
}

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[linear-gradient(to_bottom,#fafafa_0%,#fafafa_50%,#0a0a0a_100%)]">
      <HeroBackground src="/hero1.png" />
      <Navbar />
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-3xl px-6 pt-40 text-center md:pt-48"
      >
        <motion.h1
          variants={item}
          className="font-manrope text-5xl  leading-[0.98] tracking-[-0.04em] text-neutral-950 sm:text-6xl md:text-7xl"
        >
          watch less.
          <br />
          understand more.
        </motion.h1>
        <motion.p
          variants={item}
          className="mx-auto mt-6 max-w-md font-manrope text-base leading-7 text-neutral-900 [text-shadow:0_1px_14px_rgba(255,255,255,0.7)]"
        >
          Paste a YouTube link and ask it anything. Every answer comes from what's said in the video.
        </motion.p>
        <motion.div variants={item} className="mt-8 flex items-center justify-center gap-2.5">
          <LinkButton href="/register">get started</LinkButton>
          <LinkButton href="#how-it-works" variant="glass">see how it works</LinkButton>
        </motion.div>
      </motion.div>
    </section>
  )
}