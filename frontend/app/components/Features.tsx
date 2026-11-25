'use client'
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react"

const HERO_SRC = "/hero1.png"
const BLUE = "#5b8fff"
const travel = [0.45, 0, 0.1, 1] as const
const arrive = [0.25, 0.8, 0.25, 1] as const

function useSequence(durations: readonly number[], active: boolean, start = 0) {
  const [s, setS] = useState(start)
  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => setS((x) => (x + 1) % durations.length), durations[s])
    return () => clearTimeout(id)
  }, [s, active, durations])
  return s
}

function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

function clock(total: number) {
  const s = Math.round(total)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`
}

function Spinner() {
  return (
    <motion.svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, ease: "linear", repeat: Infinity }}
    >
      <circle cx="8" cy="8" r="6" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
      <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  )
}

const VIDEO_TITLE = "senior engineer larp"
const QUESTION = "what has been talked about ai cloud system in this video?"

type Block = { kind: "p" | "h" | "li"; content: React.ReactNode }

const answer: Block[] = [
  {
    kind: "p",
    content: "The video describes a cloud‑native AI coding harness – a system that runs many AI “agents” (over 100 of them) in isolated cloud sandboxes.",
  },
  { kind: "h", content: "What it is:" },
  {
    kind: "li",
    content: "A set of black‑box‑like components that can be plugged together via “USB adapters” (i.e., simple interfaces) to pass information between them.",
  },
  {
    kind: "li",
    content: (
      <>
        When a user sends a message to the website, the request hits a controller layer (
        <code className="rounded-md bg-neutral-800 px-1.5 py-0.5 text-[12px] text-neutral-200">send‑message</code> endpoint).
      </>
    ),
  },
  {
    kind: "li",
    content: "The logic layer (the “brain”) then spins up a Docker container, starts the agent loop, and lets the AI agents do their work.",
  },
]

const BLOCKS = answer.length
const heroTimeline = [600, 900, 1700, ...Array(BLOCKS - 1).fill(450), 3400, 600] as const
const FINAL = 2 + BLOCKS
const EXIT = 3 + BLOCKS

function AnswerBlock({ block }: { block: Block }) {
  if (block.kind === "h") return <p className="pb-2 font-semibold text-neutral-100">{block.content}</p>
  if (block.kind === "li")
    return (
      <div className="flex gap-2.5 pb-2">
        <span className="mt-[9px] size-1 shrink-0 rounded-full bg-neutral-500" />
        <span>{block.content}</span>
      </div>
    )
  return <p className="pb-3">{block.content}</p>
}

function Thinking() {
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute left-0 top-0 font-manrope text-[13px] leading-[22px]"
    >
      <motion.span
        className="bg-clip-text text-transparent"
        style={{
          backgroundImage: "linear-gradient(90deg, #737373 0%, #737373 40%, #e5e5e5 50%, #737373 60%, #737373 100%)",
          backgroundSize: "250% 100%",
        }}
        animate={{ backgroundPosition: ["100% 0%", "0% 0%"] }}
        transition={{ duration: 1.6, ease: "linear", repeat: Infinity }}
      >
        thinking
      </motion.span>
    </motion.span>
  )
}

function AskHero({ active, reduce }: { active: boolean; reduce: boolean }) {
  const running = active && !reduce
  const s = useSequence(heroTimeline, running, FINAL)
  const shown = running ? s : FINAL
  const exiting = shown === EXIT
  const count = exiting ? BLOCKS : Math.max(0, Math.min(BLOCKS, shown - 2))
  const fade = "linear-gradient(to bottom, #000 65%, transparent)"

  return (
    <div className="absolute -bottom-px -right-px left-4 top-4 overflow-hidden rounded-tl-xl bg-neutral-950 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
      <div className="flex h-11 items-center gap-2.5 border-b border-white/5 px-4">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#a3a3a3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 3.5 5.5 8l4.5 4.5" />
        </svg>
        <span className="aspect-video w-9 shrink-0 rounded-[4px] bg-linear-to-br from-sky-300 via-blue-600 to-indigo-950" />
        <span className="truncate font-manrope text-[13px] font-medium text-neutral-100">{VIDEO_TITLE}</span>
      </div>

      <div
        className="relative h-[calc(100%-44px)] overflow-hidden px-6 pt-5"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <motion.div
          initial={false}
          animate={{ opacity: exiting ? 0 : 1, y: exiting ? -6 : 0 }}
          transition={{ duration: 0.4, ease: travel }}
          className="mx-auto flex max-w-xl flex-col gap-4 font-manrope text-[13px] leading-[22px] text-neutral-300"
        >
          {shown >= 1 && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: arrive }}
              className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-neutral-800 px-3.5 py-2 text-neutral-100"
            >
              {QUESTION}
            </motion.p>
          )}
          <div className="relative min-h-[22px]">
            <AnimatePresence>{shown === 2 && <Thinking key="thinking" />}</AnimatePresence>
            {answer.slice(0, count).map((block, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ height: { duration: 0.35, ease: travel }, opacity: { duration: 0.3, delay: 0.08 } }}
                className="overflow-hidden"
              >
                <AnswerBlock block={block} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

const NEW_TITLE = "lecture 4: graphs"
const NEW_LINK = "https://youtube.com/watch?v=Qm7tR4wA2xE"

type AddStep = 0 | 1 | 2 | 3 | 4 | 5

function Caret() {
  return (
    <motion.span
      className="ml-px inline-block h-3.5 w-px translate-y-[2px] bg-neutral-300"
      animate={{ opacity: [1, 1, 0, 0] }}
      transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
    />
  )
}

function Field({ label, focused, children }: { label: string; focused: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-manrope text-[12px] text-neutral-400">{label}</span>
      <motion.div
        initial={false}
        animate={{ boxShadow: focused ? "0 0 0 1px rgba(91,143,255,0.7)" : "0 0 0 1px rgba(255,255,255,0.1)" }}
        transition={{ duration: 0.15 }}
        className="flex h-9 items-center overflow-hidden whitespace-nowrap rounded-lg bg-neutral-950 px-3 font-manrope text-[13px] text-neutral-100"
      >
        {children}
      </motion.div>
    </div>
  )
}

function AddVideoVisual({
  played,
  reduce,
  onDone,
}: {
  played: boolean
  reduce: boolean
  onDone: (done: boolean) => void
}) {
  const [step, setStep] = useState<AddStep>(reduce ? 5 : 0)
  const [n, setN] = useState(reduce ? NEW_TITLE.length : 0)

  useEffect(() => {
    if (reduce) {
      setStep(5)
      setN(NEW_TITLE.length)
      onDone(true)
      return
    }
    if (!played) return
    const timers: number[] = []
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
    let t = 450
    at(t, () => setStep(1))
    t += 600
    at(t, () => setStep(2))
    for (let i = 1; i <= NEW_TITLE.length; i++) {
      t += 55
      at(t, () => setN(i))
    }
    t += 400
    at(t, () => setStep(3))
    t += 160
    at(t, () => setStep(4))
    t += 1100
    at(t, () => {
      setStep(5)
      onDone(true)
    })
    return () => timers.forEach(clearTimeout)
  }, [played, reduce, onDone])

  const pressing = step === 3
  const loading = step === 4

  return (
    <div className="absolute -right-6 left-4 top-4 rounded-tl-xl bg-neutral-900 p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
      <p className="font-manrope text-[15px] font-medium text-neutral-100">add a video</p>
      <p className="mt-0.5 font-manrope text-[12px] text-neutral-500">paste a youtube link and give it a name.</p>

      <div className="mt-4 flex flex-col gap-3">
        <Field label="youtube link" focused={step === 1}>
          <AnimatePresence initial={false} mode="wait">
            {step >= 1 ? (
              <motion.span key="link" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="truncate">
                {NEW_LINK}
              </motion.span>
            ) : (
              <motion.span key="ph" exit={{ opacity: 0 }} className="text-neutral-600">
                https://youtube.com/watch?v=...
              </motion.span>
            )}
          </AnimatePresence>
        </Field>
        <Field label="name" focused={step === 2}>
          {n > 0 ? <span>{NEW_TITLE.slice(0, n)}</span> : <span className="text-neutral-600">what should we call it?</span>}
          {step === 2 && <Caret />}
        </Field>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2 pr-6">
        <span className="px-3 py-2 font-manrope text-[13px] text-neutral-500">cancel</span>
        <motion.span
          initial={false}
          animate={{ scale: pressing ? 0.95 : 1, filter: pressing ? "brightness(0.88)" : "brightness(1)" }}
          transition={{ duration: 0.12 }}
          className="relative flex h-9 w-16 items-center justify-center overflow-hidden rounded-[10px] bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] font-manrope text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_-8px_rgba(37,99,235,0.55)]"
        >
          <AnimatePresence initial={false} mode="wait">
            {loading ? (
              <motion.span key="spin" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.12 }}>
                <Spinner />
              </motion.span>
            ) : (
              <motion.span key="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                add
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </div>
    </div>
  )
}

function MiniPixels({ run }: { run: boolean }) {
  return (
    <div className="absolute inset-0 grid grid-cols-16 grid-rows-9 gap-px bg-neutral-950 p-px">
      {Array.from({ length: 144 }, (_, i) => {
        const c = i % 16
        const r = Math.floor(i / 16)
        return (
          <motion.span
            key={i}
            className="bg-[#3b7bff]"
            initial={{ opacity: 0.2 }}
            animate={run ? { opacity: [0.15, 0.8, 0.15] } : { opacity: 0.25 }}
            transition={run ? { duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: (c + r) * 0.04 } : { duration: 0 }}
          />
        )
      })}
    </div>
  )
}

const library = [
  { id: "a", thumb: "from-emerald-300 via-teal-600 to-slate-900", bar: "62%" },
  { id: "b", thumb: "from-amber-200 via-rose-400 to-purple-900", bar: "48%" },
  { id: "c", thumb: "from-blue-300 via-sky-600 to-neutral-900", bar: "70%" },
]

function ReadsVisual({ go, reduce }: { go: boolean; reduce: boolean }) {
  const [arrived, setArrived] = useState(reduce)
  const [ready, setReady] = useState(reduce)

  useEffect(() => {
    if (reduce) {
      setArrived(true)
      setReady(true)
      return
    }
    if (!go) return
    const a = setTimeout(() => setArrived(true), 200)
    const b = setTimeout(() => setReady(true), 3000)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [go, reduce])

  const items = arrived ? ["new", ...library.map((l) => l.id)] : library.map((l) => l.id)

  return (
    <div className="absolute left-4 top-4 grid w-[150%] grid-cols-2 gap-3">
      {items.map((id) => {
        if (id === "new") {
          return (
            <motion.div
              key="new"
              layout
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: arrive }}
              className="rounded-2xl bg-neutral-900 p-1.5 ring-1 ring-white/10"
            >
              <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-800">
                <motion.div
                  className="absolute inset-0"
                  initial={false}
                  animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 1.04 }}
                  transition={{ duration: 0.8, ease: arrive }}
                >
                  <Image src={HERO_SRC} alt="" fill sizes="280px" className="object-cover" />
                </motion.div>
                <AnimatePresence initial={false}>
                  {!ready && (
                    <motion.div key="px" className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: travel }}>
                      <MiniPixels run={go} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <p className="truncate px-1.5 pb-1 pt-2.5 font-manrope text-[13px] font-medium text-neutral-100">{NEW_TITLE}</p>
            </motion.div>
          )
        }
        const v = library.find((l) => l.id === id)!
        return (
          <motion.div
            key={id}
            layout
            transition={{ duration: 0.7, ease: travel }}
            className="rounded-2xl bg-neutral-900 p-1.5 ring-1 ring-white/5"
          >
            <div className={`aspect-video rounded-xl bg-linear-to-br opacity-70 ${v.thumb}`} />
            <div className="px-1.5 pb-2.5 pt-3.5">
              <span className="block h-[5px] rounded-full bg-neutral-700" style={{ width: v.bar }} />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

const VIDEO_LEN = 4350
const PEAKS = [
  { c: 0.33, s: 0.035, a: 0.88 },
  { c: 0.71, s: 0.05, a: 0.48 },
  { c: 0.13, s: 0.03, a: 0.22 },
]
const SAMPLES = 140

function relevance(t: number) {
  let v = 0.1 + 0.035 * Math.sin(t * 37) + 0.025 * Math.sin(t * 91 + 1)
  for (const p of PEAKS) v += p.a * Math.exp(-((t - p.c) ** 2) / (2 * p.s * p.s))
  return Math.min(1, Math.max(0.03, v))
}

const curve = Array.from({ length: SAMPLES + 1 }, (_, i) => {
  const t = i / SAMPLES
  return { t, v: relevance(t) }
})
const PEAK_T = curve.reduce((best, p) => (p.v > best.v ? p : best)).t

function RelevanceGraph({ played, reduce }: { played: boolean; reduce: boolean }) {
  const [ref, { w, h }] = useSize()
  const [hoverT, setHoverT] = useState<number | null>(null)
  const [landed, setLanded] = useState(reduce)
  const drawn = played || reduce

  useEffect(() => {
    if (reduce) {
      setLanded(true)
      return
    }
    if (!played) return
    const id = setTimeout(() => setLanded(true), 1900)
    return () => clearTimeout(id)
  }, [played, reduce])

  const padX = 20
  const top = 56
  const bottom = h - 40
  const px = (t: number) => padX + t * (w - padX * 2)
  const py = (v: number) => bottom - v * (bottom - top)
  const line = curve.map((p, i) => `${i ? "L" : "M"} ${px(p.t).toFixed(1)} ${py(p.v).toFixed(1)}`).join(" ")
  const area = `${line} L ${px(1)} ${bottom} L ${px(0)} ${bottom} Z`

  const activeT = hoverT ?? (landed ? PEAK_T : null)
  const ax = activeT === null ? 0 : px(activeT)
  const ay = activeT === null ? 0 : py(relevance(activeT))
  const labelX = Math.min(Math.max(ax, 56), w - 56)
  const label = hoverT === null ? `best match · ${clock(PEAK_T * VIDEO_LEN)}` : clock(hoverT * VIDEO_LEN)
  const spring = { type: "spring", stiffness: 500, damping: 40 } as const

  return (
    <div
      ref={ref}
      className="absolute inset-0 cursor-crosshair"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !landed || !w) return
        const r = e.currentTarget.getBoundingClientRect()
        setHoverT(Math.min(1, Math.max(0, (e.clientX - r.left - padX) / (w - padX * 2))))
      }}
      onPointerLeave={() => setHoverT(null)}
    >
      {w > 0 && (
        <>
          <svg width={w} height={h} className="absolute inset-0" aria-hidden>
            <defs>
              <linearGradient id="relevance-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={BLUE} stopOpacity="0.22" />
                <stop offset="1" stopColor={BLUE} stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1={padX} x2={w - padX} y1={bottom} y2={bottom} stroke="rgba(255,255,255,0.08)" />
            <motion.path
              d={area}
              fill="url(#relevance-fill)"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: drawn ? 1 : 0 }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 1.2 }}
            />
            <motion.path
              d={line}
              fill="none"
              stroke={BLUE}
              strokeWidth={1.75}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: drawn ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 1.4, ease: travel, delay: reduce ? 0 : 0.4 }}
            />
            {activeT !== null && (
              <>
                <motion.line
                  initial={false}
                  animate={{ x1: ax, x2: ax }}
                  y1={top - 8}
                  y2={bottom}
                  stroke="rgba(255,255,255,0.18)"
                  transition={spring}
                />
                <motion.circle
                  initial={{ r: 0 }}
                  animate={{ cx: ax, cy: ay, r: 4 }}
                  fill={BLUE}
                  stroke="#0a0a0a"
                  strokeWidth={2}
                  transition={{ ...spring, r: { duration: 0.3, ease: arrive } }}
                />
              </>
            )}
          </svg>

          <AnimatePresence>
            {activeT !== null && (
              <motion.span
                key="label"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, left: labelX }}
                exit={{ opacity: 0 }}
                transition={{ ...spring, opacity: { duration: 0.2 }, y: { duration: 0.3, ease: arrive } }}
                className="absolute top-4 -translate-x-1/2 whitespace-nowrap rounded-md bg-neutral-800 px-2 py-1 font-manrope text-[11px] tabular-nums text-neutral-100 ring-1 ring-white/10"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>

          <span className="absolute bottom-3 left-5 font-manrope text-[11px] tabular-nums text-neutral-500">0:00</span>
          <span className="absolute bottom-3 right-5 font-manrope text-[11px] tabular-nums text-neutral-500">{clock(VIDEO_LEN)}</span>
        </>
      )}
    </div>
  )
}

interface TileState {
  inView: boolean
  played: boolean
  reduce: boolean
}

function Tile({
  index,
  span = "",
  title,
  body,
  tall = false,
  children,
}: {
  index: number
  span?: string
  title: string
  body: string
  tall?: boolean
  children: (state: TileState) => React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const played = useInView(ref, { once: true, amount: 0.5 })
  const reduce = !!useReducedMotion()

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: arrive, delay: index * 0.1 }}
      className={`flex flex-col rounded-2xl bg-neutral-900/70 p-2 ring-1 ring-white/5 ${span}`}
    >
      <p className="px-4 pb-4 pt-4 font-manrope text-[17px] leading-snug md:text-lg">
        <span className="font-medium text-neutral-100">{title}</span>{" "}
        <span className="text-neutral-500">{body}</span>
      </p>
      <div
        className={`relative flex-1 overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-inset ring-white/5 ${tall ? "min-h-[26rem]" : "min-h-72"}`}
      >
        {children({ inView, played, reduce })}
      </div>
    </motion.div>
  )
}

export default function Features() {
  const [added, setAdded] = useState(false)

  return (
    <section id="features" className="bg-neutral-950 px-4 py-24 md:px-6 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: arrive }}
        className="mx-auto max-w-2xl text-center"
      >
        <h2 className="font-manrope text-4xl font-medium tracking-[-0.04em] text-neutral-50 md:text-5xl">
          Built for the way you learn.
        </h2>
        <p className="mt-4 font-manrope text-base text-neutral-400">
          Everything Brook does today, and nothing it doesn't.
        </p>
      </motion.div>

      <div className="mx-auto mt-14 grid max-w-6xl gap-3 lg:grid-cols-3">
        <Tile index={0} span="lg:col-span-3" tall title="Ask the video." body="One video, as many questions as you like.">
          {({ inView, reduce }) => <AskHero active={inView} reduce={reduce} />}
        </Tile>
        <Tile index={1} title="Add a video." body="Paste a YouTube link and give it a name.">
          {({ played, reduce }) => <AddVideoVisual played={played} reduce={reduce} onDone={setAdded} />}
        </Tile>
        <Tile index={2} title="Brook reads it for you." body="It pulls the transcript and indexes every word.">
          {({ reduce }) => <ReadsVisual go={added} reduce={reduce} />}
        </Tile>
        <Tile index={3} title="Finds the right moment." body="Brook scores every part of the video against your question.">
          {({ played, reduce }) => <RelevanceGraph played={played} reduce={reduce} />}
        </Tile>
      </div>
    </section>
  )
}