'use client'
import { useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ease } from "@/app/lib/motion"

// Snappy, consistent timings. Opening slightly slower than closing feels responsive.
const OPEN = 0.28
const CLOSE = 0.2

const faqs = [
  {
    q: "Which videos work?",
    a: "Any YouTube video with English captions. If a video has no captions, Brook can't read it yet and the card shows that it couldn't be processed.",
  },
  {
    q: "Is Brook free?",
    a: "Yes, Brook is free while it's in beta. Usage limits may come later as more people join.",
  },
  {
    q: "Can it make things up?",
    a: "Brook answers only from what's said in the video. If the answer isn't in there, it tells you instead of guessing. For anything important, it's still worth checking the video itself.",
  },
  {
    q: "How long does a video take to process?",
    a: "Usually under a minute. Longer videos take a little more, and the card updates by itself when it's ready.",
  },
  {
    q: "Who can see my videos and chats?",
    a: "Only you. Your library and every chat are tied to your account.",
  },
  {
    q: "Does it work with playlists or other sites?",
    a: "Not yet. Brook works with one YouTube video at a time.",
  },
]

const iconMotion = {
  initial: { opacity: 0, rotate: -90, scale: 0.6, filter: "blur(2px)" },
  animate: { opacity: 1, rotate: 0, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, rotate: 90, scale: 0.6, filter: "blur(2px)" },
  transition: { duration: 0.22, ease },
}

/** Two separate SVGs (plus / minus) that cross-morph with a rotate + scale + blur swap. */
function PlusMinus({ open }: { open: boolean }) {
  return (
    <span
      className={`relative grid size-5 shrink-0 place-items-center transition-colors duration-150 ${
        open ? "text-neutral-50" : "text-neutral-400 group-hover:text-neutral-50"
      }`}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.svg key="minus" {...iconMotion} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden className="col-start-1 row-start-1">
            <path d="M3 8h10" />
          </motion.svg>
        ) : (
          <motion.svg key="plus" {...iconMotion} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden className="col-start-1 row-start-1">
            <path d="M8 3v10M3 8h10" />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  )
}

function Item({
  index,
  q,
  a,
  open,
  onToggle,
  reduce,
}: {
  index: number
  q: string
  a: string
  open: boolean
  onToggle: () => void
  reduce: boolean
}) {
  const id = `faq-${index}`
  return (
    <div className="border-b border-white/[0.07]">
      <h3>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={`${id}-a`}
          onClick={onToggle}
          className="group flex w-full cursor-pointer items-center gap-5 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5b8fff]"
        >
          <span
            className={`flex-1 font-manrope text-[17px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
              open ? "text-neutral-50" : "text-neutral-300 group-hover:text-neutral-50"
            }`}
          >
            {q}
          </span>
          <PlusMinus open={open} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="a"
            id={`${id}-a`}
            role="region"
            aria-labelledby={`${id}-q`}
            initial={{ height: 0 }}
            animate={{ height: "auto", transition: { duration: reduce ? 0 : OPEN, ease } }}
            exit={{ height: 0, transition: { duration: reduce ? 0 : CLOSE, ease } }}
            className="overflow-hidden"
          >
            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : -6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease, delay: 0.04 } }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="max-w-xl pb-6 pr-12 font-manrope text-[15px] leading-7 text-neutral-400"
            >
              {a}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  const reduce = useReducedMotion() ?? false

  return (
    <section id="faq" className="bg-neutral-950 px-6 py-24 md:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.5, ease }}
          className="md:sticky md:top-28 md:self-start"
        >
          <h2 className="font-manrope text-4xl font-medium tracking-[-0.04em] text-neutral-50 md:text-5xl">
            Questions, answered.
          </h2>
          <p className="mt-4 max-w-xs font-manrope text-base text-neutral-400">
            The short version of what Brook does and doesn&apos;t do.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
          className="border-t border-white/[0.07]"
        >
          {faqs.map((f, i) => (
            <motion.div
              key={f.q}
              variants={{
                hidden: { opacity: 0, y: 8 },
                show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
              }}
            >
              <Item
                index={i}
                q={f.q}
                a={f.a}
                open={open === i}
                reduce={reduce}
                onToggle={() => setOpen((cur) => (cur === i ? null : i))}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
