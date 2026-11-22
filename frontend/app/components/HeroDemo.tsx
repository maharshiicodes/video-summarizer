'use client'
import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ease } from "@/app/lib/motion"
import PixelLoader from "./PixelGrid"
import ThinkingText from "./ThinkingText"

const DEMO = {
  title: "a long talk about shipping",
  question: "what's the main point of this talk?",
  answer:
    "Finishing one small, well-packaged project does more for your career than waiting for a big opportunity.",
}

const timings = [3200, 1600, 1400, 2000, 4200]

export default function HeroDemo() {
  const reduce = useReducedMotion()
  const [stage, setStage] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setStage((s) => (s + 1) % timings.length), timings[stage])
    return () => clearTimeout(id)
  }, [stage, reduce])

  const current = reduce ? 4 : stage
  const ready = current >= 1

  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-5xl rounded-3xl bg-neutral-950/85 p-1.5 text-left shadow-2xl shadow-black/40 ring-1 ring-white/10 backdrop-blur-xl"
    >
      <div className="rounded-[1.25rem] bg-neutral-900/80 ring-1 ring-inset ring-white/5">
        <div className="flex items-center gap-1.5 px-5 pb-1 pt-3.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <div className="grid gap-6 p-5 md:min-h-[26rem] md:grid-cols-[1.05fr_1fr]">
          <div className="self-start rounded-2xl bg-neutral-900 p-2 ring-1 ring-inset ring-white/5">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-800">
              <div className="absolute inset-0 bg-linear-to-br from-sky-300 via-blue-600 to-indigo-950" />
              <div className="absolute left-[18%] top-[22%] size-10 rounded-full bg-white/70 blur-[1px]" />
              <AnimatePresence>
                {!ready && (
                  <motion.div
                    key="pixels"
                    className="absolute inset-0"
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <PixelLoader />
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
            </div>
            <p className="px-1.5 pb-1 pt-3 font-manrope text-sm font-medium text-neutral-100">
              {DEMO.title}
            </p>
          </div>

          <div className="flex min-h-64 flex-col justify-end gap-4">
            <AnimatePresence initial={false}>
              {current >= 2 && (
                <motion.p
                  key="question"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease }}
                  className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-neutral-800 px-4 py-2.5 font-manrope text-sm text-neutral-100"
                >
                  {DEMO.question}
                </motion.p>
              )}
              {current === 3 && <ThinkingText key="thinking" />}
              {current >= 4 && (
                <motion.p
                  key="answer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="font-manrope text-sm leading-7 text-neutral-300"
                >
                  {DEMO.answer}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="flex items-center justify-between rounded-2xl bg-neutral-950 py-2 pl-4 pr-2 ring-1 ring-white/10">
              <span className="font-manrope text-sm text-neutral-500">ask about this video</span>
              <span className="size-8 rounded-lg bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}