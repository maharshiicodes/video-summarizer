'use client'
import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"
import { ease } from "@/app/lib/motion"

const calm = { type: "spring", stiffness: 140, damping: 24, mass: 1 } as const
const snappy = { type: "spring", stiffness: 200, damping: 26 } as const

const BLUE = "#5b8fff"
const VIOLET = "#a78bfa"

const bubble =
  "max-w-[85%] self-end rounded-xl rounded-br-sm bg-neutral-800 px-3 py-1.5 font-manrope text-xs text-neutral-100"

const askFlow = [
  { q: "summarize this in one line", a: "Finish small projects and show them to the right people." },
  { q: "what was his first paid project?", a: "A small login page, which turned into a paid monthly gig." },
  { q: "list the key steps", a: "Pick something small, ship it fast, then show it to people who can hire you." },
]

type AskPhase = "typing" | "ready" | "vanish" | "answer"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  decay: number
}

function VanishAsk({ active }: { active: boolean }) {
  const [i, setI] = useState(0)
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState<AskPhase>("typing")
  const textRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const q = askFlow[i].q
  const shown: AskPhase = active ? phase : "answer"

  useEffect(() => {
    if (!active) return
    let id: ReturnType<typeof setTimeout>
    if (phase === "typing") {
      id = n < q.length ? setTimeout(() => setN(n + 1), 45) : setTimeout(() => setPhase("ready"), 450)
    } else if (phase === "ready") {
      id = setTimeout(() => setPhase("vanish"), 350)
    } else if (phase === "vanish") {
      id = setTimeout(() => setPhase("answer"), 750)
    } else {
      id = setTimeout(() => {
        setI((x) => (x + 1) % askFlow.length)
        setN(0)
        setPhase("typing")
      }, 3200)
    }
    return () => clearTimeout(id)
  }, [active, phase, n, q.length])

  useEffect(() => {
    if (phase !== "vanish") return
    const span = textRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d", { willReadFrequently: true })
    if (!span || !canvas || !ctx) return

    const rect = span.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.ceil(rect.width) + 120
    const h = Math.ceil(rect.height) + 40
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const style = getComputedStyle(span)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.fillStyle = "#e5e5e5"
    ctx.textBaseline = "middle"
    ctx.fillText(span.textContent ?? "", 0, h / 2)

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const particles: Particle[] = []
    const step = Math.max(1, Math.round(2 * dpr))
    for (let py = 0; py < canvas.height; py += step) {
      for (let px = 0; px < canvas.width; px += step) {
        if (data[(py * canvas.width + px) * 4 + 3] > 128) {
          particles.push({
            x: px / dpr,
            y: py / dpr,
            vx: 0.4 + Math.random() * 1.6,
            vy: (Math.random() - 0.5) * 0.9,
            life: 1,
            decay: 0.012 + Math.random() * 0.02,
          })
        }
      }
    }

    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      let alive = 0
      for (const p of particles) {
        if (p.life <= 0) continue
        alive++
        p.x += p.vx
        p.y += p.vy
        p.vy -= 0.01
        p.life -= p.decay
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillRect(p.x, p.y, 1.4, 1.4)
      }
      ctx.globalAlpha = 1
      if (alive) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ctx.clearRect(0, 0, w, h)
    }
  }, [phase])

  const hideText = shown === "vanish" || shown === "answer"
  const showPlaceholder = shown === "answer" || n === 0

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-end gap-4 pb-8">
      <div className="absolute left-5 top-5 flex items-center gap-2 rounded-lg bg-neutral-950/80 p-1 pr-3 ring-1 ring-white/10">
        <span className="aspect-video w-8 rounded-[5px] bg-linear-to-br from-emerald-300 via-teal-600 to-slate-900" />
        <span className="font-manrope text-[11px] text-neutral-400">a talk on shipping</span>
      </div>

      <div className="flex h-28 w-[78%] items-end">
        <AnimatePresence mode="wait">
          {shown === "answer" && (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={calm}
              className="w-full rounded-xl bg-neutral-950/90 p-4 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
            >
              <p className="font-manrope text-[11px] text-neutral-500">Brook</p>
              <p className="mt-1 font-manrope text-sm leading-6 text-neutral-200">{askFlow[i].a}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex w-[78%] items-center justify-between gap-3 rounded-2xl bg-neutral-950/90 p-2 pl-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
        <div className="relative flex h-6 min-w-0 flex-1 items-center">
          {showPlaceholder && (
            <span className="absolute left-0 font-manrope text-sm text-neutral-500">ask about this video</span>
          )}
          <span
            ref={textRef}
            className={`whitespace-nowrap font-manrope text-sm text-neutral-200 ${hideText ? "opacity-0" : ""}`}
          >
            {q.slice(0, n)}
          </span>
          {shown === "typing" && n > 0 && (
            <motion.span
              className="ml-px inline-block h-4 w-px bg-neutral-300"
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: "linear" }}
            />
          )}
          <canvas ref={canvasRef} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2" />
        </div>
        <motion.span
          animate={{
            opacity: n > 0 && !hideText ? 1 : 0.4,
            scale: shown === "ready" ? [1, 0.88, 1] : 1,
          }}
          transition={{ duration: 0.3, ease }}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
          </svg>
        </motion.span>
      </div>
    </div>
  )
}

interface Path {
  x: number[]
  y: number[]
}

function usePointer(active: boolean, path: Path) {
  const ref = useRef<HTMLDivElement>(null)
  const rawX = useMotionValue(path.x[0])
  const rawY = useMotionValue(path.y[0])
  const x = useSpring(rawX, { stiffness: 180, damping: 28 })
  const y = useSpring(rawY, { stiffness: 180, damping: 28 })
  const [hovering, setHovering] = useState(false)

  useEffect(() => {
    if (!active || hovering) return
    const ax = animate(rawX, [rawX.get(), ...path.x.slice(1), rawX.get()], { duration: 9, repeat: Infinity, ease: "easeInOut" })
    const ay = animate(rawY, [rawY.get(), ...path.y.slice(1), rawY.get()], { duration: 9, repeat: Infinity, ease: "easeInOut" })
    return () => {
      ax.stop()
      ay.stop()
    }
  }, [active, hovering, rawX, rawY, path])

  const bind = {
    ref,
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setHovering(true)
    },
    onPointerLeave: () => setHovering(false),
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      rawX.set(((e.clientX - r.left) / r.width) * 100)
      rawY.set(((e.clientY - r.top) / r.height) * 100)
    },
  }

  return { bind, x, y }
}

const spotText =
  "He talks about his first freelance client, how he shipped a small login page, and why finishing beats being perfect. Later he covers landing an internship and leading a small team."

const spotPath: Path = { x: [20, 55, 80, 45, 20], y: [40, 30, 55, 75, 40] }

function Spotlight({ active }: { active: boolean }) {
  const { bind, x, y } = usePointer(active, spotPath)
  const clip = useMotionTemplate`circle(56px at ${x}% ${y}%)`
  const glow = useMotionTemplate`radial-gradient(120px circle at ${x}% ${y}%, rgba(91,143,255,0.12), transparent 70%)`

  return (
    <div className="flex h-full w-[88%] flex-col justify-center gap-3">
      <p className={bubble}>what's the pricing?</p>
      <motion.div
        {...bind}
        className="relative cursor-none select-none rounded-lg p-3 font-manrope text-[13px] leading-6"
        style={{ backgroundImage: glow }}
      >
        <p className="text-neutral-700">{spotText}</p>
        <motion.p aria-hidden className="absolute inset-0 p-3 text-neutral-300" style={{ clipPath: clip, WebkitClipPath: clip }}>
          {spotText}
        </motion.p>
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ ...calm, delay: 2.2 }}
        className="font-manrope text-xs text-neutral-300"
      >
        That isn't covered in this video.
      </motion.p>
    </div>
  )
}

const libraryVideos = [
  { name: "system design basics", thumb: "from-sky-300 via-blue-500 to-indigo-900", fan: { x: -1, y: 10, rotate: -7 } },
  { name: "a talk on shipping", thumb: "from-emerald-300 via-teal-600 to-slate-900", fan: { x: -0.34, y: -4, rotate: -2 } },
  { name: "lecture 4: graphs", thumb: "from-amber-200 via-rose-400 to-purple-900", fan: { x: 0.34, y: -4, rotate: 3 } },
  { name: "pricing deep dive", thumb: "from-blue-300 via-sky-600 to-neutral-900", fan: { x: 1, y: 10, rotate: 7 } },
]

const idleOrder = [1, null, 3, null, 0, null, 2, null]

function LibraryStack({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [spread, setSpread] = useState(90)
  const [open, setOpen] = useState<number | null>(null)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSpread(Math.min(100, el.clientWidth * 0.24))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!active || touched) return
    let step = 0
    const id = setInterval(() => {
      step = (step + 1) % idleOrder.length
      setOpen(idleOrder[step])
    }, 2400)
    return () => clearInterval(id)
  }, [active, touched])

  function choose(i: number) {
    setTouched(true)
    setOpen((cur) => (cur === i ? null : i))
  }

  const rest = libraryVideos.map((_, i) => i).filter((i) => i !== open)

  return (
    <div
      ref={ref}
      className="relative h-full w-full"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setTouched(true)
          setOpen(null)
        }
      }}
    >
      {libraryVideos.map((v, i) => {
        const isOpen = open === i
        const row = rest.indexOf(i)
        const target =
          open === null
            ? { x: v.fan.x * spread, y: v.fan.y, rotate: v.fan.rotate, scale: 1, zIndex: 10 + i }
            : isOpen
              ? { x: 0, y: -34, rotate: 0, scale: 1.18, zIndex: 40 }
              : { x: (row - 1) * spread * 0.9, y: 92, rotate: 0, scale: 0.7, zIndex: 20 + row }

        return (
          <motion.button
            key={v.name}
            type="button"
            aria-pressed={isOpen}
            aria-label={`open ${v.name}`}
            onClick={() => choose(i)}
            initial={false}
            animate={target}
            whileHover={open === null ? { y: v.fan.y - 10 } : undefined}
            transition={snappy}
            className="absolute left-1/2 top-1/2 w-28 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl bg-neutral-950/90 p-1 text-left shadow-[0_14px_30px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/10"
          >
            <span className={`block aspect-video rounded-lg bg-linear-to-br ${v.thumb}`} />
            <span className="block truncate px-1 pb-0.5 pt-1.5 font-manrope text-[10px] text-neutral-200">{v.name}</span>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.span
                  key="meta"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ height: snappy, opacity: { duration: 0.2 } }}
                  className="block overflow-hidden px-1 font-manrope text-[9px] text-neutral-500"
                >
                  <span className="block pb-1">3 messages saved</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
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

function Beam({
  d,
  color,
  active,
  delay = 0,
  duration = 1.4,
  repeatDelay = 1.6,
}: {
  d: string
  color: string
  active: boolean
  delay?: number
  duration?: number
  repeatDelay?: number
}) {
  return (
    <>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
      {active && (
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          initial={{ pathLength: 0.2, pathOffset: 0, opacity: 0 }}
          animate={{ pathOffset: [0, 0.8], opacity: [0, 1, 1, 0] }}
          transition={{
            duration,
            delay,
            repeat: Infinity,
            repeatDelay,
            ease: [0.45, 0, 0.55, 1],
            opacity: { duration, delay, repeat: Infinity, repeatDelay, times: [0, 0.15, 0.85, 1] },
          }}
        />
      )}
    </>
  )
}

const meaningPassages = [
  { x: 0.14, text: "freelanced to earn in college", kind: "exact" as const },
  { x: 0.38, text: "role paid ₹20,000 a month", kind: "meaning" as const },
  { x: 0.62, text: "shipped a small login page", kind: null },
  { x: 0.86, text: "his first real salary", kind: "meaning" as const },
]

const ringFor = { exact: "ring-[#5b8fff]/50", meaning: "ring-[#a78bfa]/50" }

function MeaningFlow({ active }: { active: boolean }) {
  const [ref, { w, h }] = useSize()
  const mid = w / 2
  const chipTop = h * 0.17
  const chipBottom = chipTop + 32
  const busY = h * 0.42
  const nodeY = h * 0.6
  const answerY = h * 0.86
  const r = 8

  function route(cx: number, toNode: boolean) {
    const dir = cx < mid ? 1 : -1
    const down = `M ${cx} ${chipBottom} L ${cx} ${busY - r} Q ${cx} ${busY} ${cx + dir * r} ${busY}`
    if (!toNode) return `${down} L ${mid - dir * r} ${busY}`
    return `${down} L ${mid - dir * r} ${busY} Q ${mid} ${busY} ${mid} ${busY + r} L ${mid} ${nodeY - 14}`
  }

  return (
    <div ref={ref} className="relative h-full w-full">
      {w > 0 && (
        <>
          <svg width={w} height={h} className="absolute inset-0" aria-hidden>
            {meaningPassages.map((p, i) =>
              p.kind ? (
                <Beam
                  key={p.x}
                  d={route(p.x * w, true)}
                  color={p.kind === "exact" ? BLUE : VIOLET}
                  active={active}
                  delay={i * 0.18}
                />
              ) : (
                <path
                  key={p.x}
                  d={route(p.x * w, false)}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth={1}
                  strokeDasharray="3 4"
                />
              )
            )}
            <Beam
              d={`M ${mid} ${nodeY + 14} L ${mid} ${answerY - 17}`}
              color="#fafafa"
              active={active}
              delay={1.2}
              duration={0.7}
              repeatDelay={2.3}
            />
          </svg>

          <p className="absolute left-1/2 top-[6%] -translate-x-1/2 font-manrope text-[11px] text-neutral-500">
            how much did he earn?
          </p>

          {meaningPassages.map((p, i) => (
            <motion.div
              key={p.x}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              whileInView={{ opacity: p.kind ? 1 : 0.45, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ ...snappy, delay: i * 0.06 }}
              className={`absolute flex h-8 w-[21%] -translate-x-1/2 items-center justify-center rounded-lg bg-neutral-950/90 px-2.5 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)] ring-1 ${p.kind ? ringFor[p.kind] : "ring-white/10"}`}
              style={{ left: p.x * w, top: chipTop }}
            >
              <span className="truncate font-manrope text-[11px] text-neutral-300">{p.text}</span>
            </motion.div>
          ))}

          <motion.div
            animate={active ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
            className="absolute flex h-7 -translate-x-1/2 -translate-y-1/2 items-center rounded-full bg-neutral-950 px-3.5 font-manrope text-[11px] text-neutral-200 ring-1 ring-white/15"
            style={{ left: mid, top: nodeY }}
          >
            combined
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ ...snappy, delay: 0.4 }}
            className="absolute flex h-[34px] -translate-x-1/2 -translate-y-1/2 items-center rounded-xl bg-neutral-950/90 px-3.5 font-manrope text-xs text-neutral-100 ring-1 ring-white/10"
            style={{ left: mid, top: answerY }}
          >
            ₹20,000 a month, from his first role.
          </motion.div>
        </>
      )}
    </div>
  )
}

const features = [
  {
    title: "Ask anything",
    body: "Summaries, key points, specific details. One video, as many questions as you like.",
    Visual: VanishAsk,
    span: "md:col-span-2",
  },
  {
    title: "Honest answers",
    body: "If something isn't in the video, Brook says so instead of guessing.",
    Visual: Spotlight,
    span: "",
  },
  {
    title: "Your own library",
    body: "Every video you add lives in your library under the name you gave it. Click one to open it.",
    Visual: LibraryStack,
    span: "",
  },
  {
    title: "Words and meaning",
    body: "Brook finds passages with your exact words and ones that mean the same thing, then combines them into one answer.",
    Visual: MeaningFlow,
    span: "md:col-span-2",
  },
]

function FeatureCard({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduce = useReducedMotion()
  const active = inView && !reduce
  const { title, body, Visual, span } = features[index]

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...calm, delay: (index % 2) * 0.08 }}
      className={`flex flex-col rounded-2xl bg-neutral-900/70 p-2 ring-1 ring-white/5 ${span}`}
    >
      <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-inset ring-white/5">
        <Visual active={active} />
      </div>
      <div className="px-4 pb-4 pt-5">
        <h3 className="font-manrope text-base font-medium text-neutral-100">{title}</h3>
        <p className="mt-1.5 font-manrope text-sm leading-6 text-neutral-400">{body}</p>
      </div>
    </motion.div>
  )
}

export default function Features() {
  return (
    <section id="features" className="bg-neutral-950 px-4 py-24 md:px-6 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={calm}
        className="mx-auto max-w-2xl text-center"
      >
        <h2 className="font-manrope text-4xl font-medium tracking-[-0.04em] text-neutral-50 md:text-5xl">
          Built for the way you learn.
        </h2>
        <p className="mt-4 font-manrope text-base text-neutral-400">
          Everything Brook does today, and nothing it doesn't.
        </p>
      </motion.div>
      <div className="mx-auto mt-14 grid max-w-6xl gap-3 md:grid-cols-2 lg:grid-cols-3">
        {features.map((_, i) => (
          <FeatureCard key={i} index={i} />
        ))}
      </div>
    </section>
  )
}