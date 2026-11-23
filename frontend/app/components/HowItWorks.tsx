'use client'
import { useRef } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

const steps = [
  {
    title: "Paste a link.",
    body: "Drop in any YouTube video with English captions and give it a name.",
  },
  {
    title: "We read every word.",
    body: "Brook pulls the transcript, splits it into passages and indexes them. It usually takes a minute or two.",
  },
  {
    title: "Ask anything.",
    body: "Answers come only from what's said in the video. If it isn't in there, Brook tells you.",
  },
]

function Step({
  index,
  total,
  progress,
}: {
  index: number
  total: number
  progress: MotionValue<number>
}) {
  const start = index / total
  const end = (index + 1) / total
  const fade = 0.06
  const first = index === 0
  const last = index === total - 1

  const input = [
    first ? 0 : start - fade,
    first ? 0.0001 : start,
    last ? 0.9999 : end - fade,
    last ? 1 : end,
  ]

  const color = useTransform(progress, input, ["#404040", "#fafafa", "#fafafa", "#404040"].map((c, i) =>
    (first && i < 2) || (last && i > 1) ? "#fafafa" : c
  ))
  const bodyOpacity = useTransform(progress, input, [first ? 1 : 0, 1, 1, last ? 1 : 0])
  const bodyY = useTransform(progress, input, [first ? 0 : 8, 0, 0, last ? 0 : -8])

  return (
    <div>
      <motion.h3
        style={{ color }}
        className="font-manrope text-4xl font-medium leading-[1.05] tracking-[-0.04em] sm:text-5xl md:text-6xl"
      >
        {steps[index].title}
      </motion.h3>
      <motion.p
        style={{ opacity: bodyOpacity, y: bodyY }}
        className="mt-3 max-w-md font-manrope text-base leading-7 text-neutral-400"
      >
        {steps[index].body}
      </motion.p>
    </div>
  )
}

export default function HowItWorks() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })

  if (reduce) {
    return (
      <section id="how-it-works" className="bg-neutral-950 px-6 py-32">
        <div className="mx-auto flex max-w-5xl flex-col gap-12">
          <p className="font-manrope text-sm text-neutral-500">how it works</p>
          {steps.map((s) => (
            <div key={s.title}>
              <h3 className="font-manrope text-4xl font-medium tracking-[-0.04em] text-neutral-50 md:text-6xl">{s.title}</h3>
              <p className="mt-3 max-w-md font-manrope text-base leading-7 text-neutral-400">{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="how-it-works" ref={ref} className="relative h-[300vh] bg-neutral-950">
      <div className="sticky top-0 flex h-svh items-center">
        <div className="mx-auto flex w-full max-w-5xl gap-8 px-6 md:gap-14">
          <div className="relative w-px shrink-0 self-stretch bg-neutral-800">
            <motion.div
              style={{ scaleY: progress }}
              className="absolute inset-0 origin-top bg-linear-to-b from-[#5b8fff] to-[#2f6bf0]"
            />
          </div>
          <div className="flex flex-col gap-10 py-2 md:gap-14">
            <p className="font-manrope text-sm text-neutral-500">how it works</p>
            {steps.map((_, i) => (
              <Step key={i} index={i} total={steps.length} progress={progress} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}