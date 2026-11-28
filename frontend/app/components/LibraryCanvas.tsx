'use client'
import { useEffect, useRef, useState } from "react"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react"

const HERO_SRC = "/hero.png"
const arrive = [0.25, 0.8, 0.25, 1] as const
const spring = { type: "spring", stiffness: 300, damping: 30 } as const

const CARD_W = 232
const CARD_H = Math.round((CARD_W - 12) * 9 / 16) + 12 + 34
const GAP = 20
const PX = CARD_W + GAP
const PY = CARD_H + GAP
const DRIFT = { x: -0.35, y: -0.15 }

const dither = "repeating-conic-gradient(rgba(0,0,0,0.12) 0% 25%, transparent 0% 50%)"
const edgeMask =
  "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 84%, transparent)"

type Scene = { photo: true; size: string; pos: string } | { photo: false; bg: string }

const scenes: Scene[] = [
  { photo: true, size: "260%", pos: "20% 30%" },
  { photo: false, bg: "linear-gradient(to bottom, #1d2b64 0%, #6c4fa3 35%, #f08a5d 62%, #f9d27a 70%, #2b2140 71%, #151023 100%)" },
  { photo: true, size: "340%", pos: "75% 18%" },
  { photo: true, size: "220%", pos: "45% 85%" },
  { photo: false, bg: "linear-gradient(155deg, transparent 58%, #12203f 58.5%), linear-gradient(205deg, transparent 52%, #1b2f5c 52.5%), linear-gradient(to bottom, #0a1028, #2c4a8c)" },
  { photo: true, size: "400%", pos: "10% 60%" },
  { photo: true, size: "300%", pos: "90% 70%" },
  { photo: false, bg: "linear-gradient(170deg, transparent 62%, #3f7d3a 62.5%), linear-gradient(to bottom, #7cc4f5, #cfe9fb 60%, #9fd18a)" },
  { photo: true, size: "280%", pos: "55% 40%" },
  { photo: false, bg: "linear-gradient(to bottom, #f3b48a 0%, #c97a8a 40%, #4b4e8f 58%, #2a3d6e 58.5%, #1a2448 100%)" },
  { photo: true, size: "360%", pos: "35% 10%" },
  { photo: true, size: "240%", pos: "65% 95%" },
]

const titles = [
  "lecture 4: graphs",
  "system design basics",
  "senior engineer larp",
  "intro to databases",
  "how compilers work",
  "a talk on shipping",
  "linear algebra, part 2",
  "interview prep: trees",
  "kafka explained",
  "postgres indexes",
  "physics 101: motion",
  "build a rag app",
  "docker from scratch",
  "history of the internet",
]

const questions = [
  "summarize this in one line",
  "what are the key steps?",
  "explain the second part",
  "any examples I can try?",
  "what's the main argument?",
  "define the jargon simply",
  "what should I read next?",
  "give me the timeline",
]

function wrap(n: number, m: number) {
  return ((n % m) + m) % m
}

function sceneStyle(scene: Scene): React.CSSProperties {
  if (scene.photo) {
    return { backgroundImage: `url(${HERO_SRC})`, backgroundSize: scene.size, backgroundPosition: scene.pos }
  }
  return { backgroundImage: scene.bg }
}

function Thumb({ scene, className = "" }: { scene: Scene; className?: string }) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl bg-neutral-800 ${className}`} style={sceneStyle(scene)}>
      <div className="absolute inset-0" style={{ backgroundImage: dither, backgroundSize: "4px 4px" }} />
    </div>
  )
}

interface CardData {
  key: string
  col: number
  row: number
  scene: Scene
  title: string
  asked: string[]
}

function cardData(col: number, row: number): CardData {
  const t = wrap(col * 5 + row * 3, titles.length)
  const s = wrap(col * 7 + row * 5, scenes.length)
  const q = wrap(col * 3 + row * 2, questions.length)
  return {
    key: `${col}-${row}`,
    col,
    row,
    scene: scenes[s],
    title: titles[t],
    asked: [questions[q], questions[wrap(q + 3, questions.length)]],
  }
}

function Card({
  data,
  x,
  y,
  W,
  H,
  hidden,
  moved,
  onOpen,
}: {
  data: CardData
  x: MotionValue<number>
  y: MotionValue<number>
  W: number
  H: number
  hidden: boolean
  moved: React.RefObject<boolean>
  onOpen: () => void
}) {
  const left = useTransform(x, (v) => wrap(data.col * PX + v, W) - PX)
  const top = useTransform(y, (v) => wrap(data.row * PY + (data.col % 2 ? PY / 2 : 0) + v, H) - PY)

  return (
    <motion.button
      type="button"
      aria-label={`open ${data.title}`}
      onClick={() => {
        if (!moved.current) onOpen()
      }}
      style={{ x: left, y: top, width: CARD_W }}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1 }}
      whileHover={{ scale: 1.03 }}
      transition={spring}
      className="absolute left-0 top-0 rounded-2xl bg-neutral-900 p-1.5 text-left shadow-[0_18px_40px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5b8fff]"
    >
      <Thumb scene={data.scene} />
      <span className="block truncate px-1.5 pb-1 pt-2.5 font-manrope text-[13px] font-medium text-neutral-100">
        {data.title}
      </span>
    </motion.button>
  )
}

function OpenPanel({ data, onClose }: { data: CardData; onClose: () => void }) {
  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="absolute inset-0 z-20 bg-neutral-950/60 backdrop-blur-[2px]"
      />
      <motion.div
        key="panel"
        role="dialog"
        aria-modal="true"
        aria-label={data.title}
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 6, transition: { duration: 0.15 } }}
        transition={spring}
        className="absolute left-1/2 top-1/2 z-30 w-[min(400px,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-neutral-900 p-2 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)] ring-1 ring-white/10"
      >
        <Thumb scene={data.scene} />
        <div className="flex items-center justify-between gap-3 px-2 pt-3">
          <div className="min-w-0">
            <p className="truncate font-manrope text-[15px] font-medium text-neutral-100">{data.title}</p>
            <p className="mt-0.5 font-manrope text-[12px] text-neutral-500">saved chat · 3 messages</p>
          </div>
          <motion.button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="close"
            initial={false}
            whileHover={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#fafafa" }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.15 }}
            style={{ backgroundColor: "rgba(255,255,255,0)", color: "#a3a3a3" }}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </motion.button>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: arrive, delay: 0.12 }}
          className="mt-3 flex flex-col gap-2.5 rounded-xl bg-neutral-950 p-3 ring-1 ring-white/5"
        >
          <p className="max-w-[85%] self-end rounded-xl rounded-br-sm bg-neutral-800 px-3 py-1.5 font-manrope text-[13px] text-neutral-100">
            {data.asked[0]}
          </p>
          <div className="flex flex-col gap-1.5 py-1">
            <span className="h-[5px] w-[88%] rounded-full bg-neutral-700" />
            <span className="h-[5px] w-[72%] rounded-full bg-neutral-700" />
            <span className="h-[5px] w-[54%] rounded-full bg-neutral-700" />
          </div>
          <p className="max-w-[85%] self-end rounded-xl rounded-br-sm bg-neutral-800 px-3 py-1.5 font-manrope text-[13px] text-neutral-100">
            {data.asked[1]}
          </p>
        </motion.div>
      </motion.div>
    </>
  )
}

export default function LibraryCanvas() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [open, setOpen] = useState<CardData | null>(null)
  const [grabbing, setGrabbing] = useState(false)
  const inView = useInView(ref, { amount: 0.2 })
  const reduce = !!useReducedMotion()

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const vel = useRef({ ...DRIFT })
  const dragging = useRef(false)
  const moved = useRef(false)
  const live = useRef({ inView, open: false, reduce })

  useEffect(() => {
    live.current = { inView, open: open !== null, reduce }
  }, [inView, open, reduce])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  useAnimationFrame((_, delta) => {
    const s = live.current
    if (!s.inView || s.open || dragging.current) return
    const k = Math.min(delta, 50) / 16.667
    const target = s.reduce ? { x: 0, y: 0 } : DRIFT
    vel.current.x += (target.x - vel.current.x) * 0.035 * k
    vel.current.y += (target.y - vel.current.y) * 0.035 * k
    x.set(x.get() + vel.current.x * k)
    y.set(y.get() + vel.current.y * k)
  })

  function onPointerDown(e: React.PointerEvent) {
    if (open || e.button !== 0) return
    const touch = e.pointerType === "touch"
    const start = { x: e.clientX, y: e.clientY }
    let last = { x: e.clientX, y: e.clientY, t: performance.now() }
    dragging.current = true
    moved.current = false
    vel.current = { x: 0, y: 0 }
    setGrabbing(true)

    const move = (ev: PointerEvent) => {
      const now = performance.now()
      const dx = ev.clientX - last.x
      const dy = touch ? 0 : ev.clientY - last.y
      if (Math.abs(ev.clientX - start.x) + Math.abs(ev.clientY - start.y) > 5) moved.current = true
      x.set(x.get() + dx)
      y.set(y.get() + dy)
      const dt = Math.max(1, now - last.t) / 16.667
      vel.current = { x: vel.current.x * 0.5 + (dx / dt) * 0.5, y: vel.current.y * 0.5 + (dy / dt) * 0.5 }
      last = { x: ev.clientX, y: ev.clientY, t: now }
    }

    const up = () => {
      dragging.current = false
      setGrabbing(false)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }

    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const cols = size.w ? Math.max(4, Math.ceil(size.w / PX) + 2) : 0
  const rows = size.h ? Math.ceil(size.h / PY) + 2 : 0
  const W = cols * PX
  const H = rows * PY
  const cards: CardData[] = []
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) cards.push(cardData(c, r))

  return (
    <section id="library" className="bg-neutral-950 py-24 md:py-32">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: arrive }}
        className="mx-auto max-w-2xl px-6 text-center"
      >
        <h2 className="font-manrope text-4xl font-medium tracking-[-0.04em] text-neutral-50 md:text-5xl">
          Your whole library.
        </h2>
        <p className="mt-4 font-manrope text-base text-neutral-400">
          Every video you add stays here with its chat. Drag around, or open one.
        </p>
      </motion.div>

      <div
        ref={ref}
        onPointerDown={onPointerDown}
        className={`relative mt-14 h-[460px] touch-pan-y select-none overflow-hidden md:h-[560px] ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
        style={{
          maskImage: edgeMask,
          WebkitMaskImage: edgeMask,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        {cards.map((d) => (
          <Card
            key={d.key}
            data={d}
            x={x}
            y={y}
            W={W}
            H={H}
            hidden={open?.key === d.key}
            moved={moved}
            onOpen={() => setOpen(d)}
          />
        ))}
        <AnimatePresence>{open && <OpenPanel key={open.key} data={open} onClose={() => setOpen(null)} />}</AnimatePresence>
      </div>
    </section>
  )
}