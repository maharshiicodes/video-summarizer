'use client'
import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ease } from "@/app/lib/motion"

const words = [
  "watching the video",
  "sleuthing",
  "fathoming",
  "skimming the transcript",
  "connecting the dots",
  "digging through it",
  "piecing it together",
  "pondering",
  "cross-referencing",
  "untangling",
]

const shimmer =
  "linear-gradient(90deg, #737373 0%, #737373 35%, #f5f5f5 50%, #737373 65%, #737373 100%)"

export default function ThinkingText() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(() => Math.floor(Math.random() * words.length))

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), 2200)
    return () => clearInterval(id)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={{ duration: 0.2, ease }}
      className="mt-6 flex h-6 items-center"
    >
      <span role="status" className="sr-only">thinking</span>
      <span aria-hidden className="inline-flex">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={index}
            initial={reduce ? false : { opacity: 0, y: 4, filter: "blur(2px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(2px)" }}
            transition={{ duration: 0.2, ease }}
            className="font-manrope text-sm"
          >
            <motion.span
              className={reduce ? "text-neutral-400" : "bg-clip-text text-transparent"}
              style={reduce ? undefined : { backgroundImage: shimmer, backgroundSize: "250% 100%" }}
              animate={reduce ? undefined : { backgroundPosition: ["100% 0%", "0% 0%"] }}
              transition={reduce ? undefined : { duration: 1.8, ease: "linear", repeat: Infinity }}
            >
              {words[index]}
            </motion.span>
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.div>
  )
}