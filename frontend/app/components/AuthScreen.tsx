'use client'
import { useId, useRef, useState } from "react"
import axios from "axios"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { API_URL } from "@/app/lib/api"
import { getErrorMessage } from "@/app/lib/error"
import { ease } from "@/app/lib/motion"
import { PRODUCT_NAME } from "@/app/lib/brand"
import Button from "./Button"

type Mode = "login" | "register"
type Field = "name" | "email" | "password"
type FieldErrors = Partial<Record<Field, string>>

const copy = {
  login: {
    title: "welcome back",
    subtitle: "log in to pick up where you left off.",
    submit: "log in",
    switchText: "don't have an account?",
    switchLabel: "sign up",
    switchHref: "/register",
  },
  register: {
    title: "create your account",
    subtitle: "turn any youtube video into something you can ask questions.",
    submit: "create account",
    switchText: "already have an account?",
    switchLabel: "log in",
    switchHref: "/login",
  },
} as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(mode: Mode, form: Record<Field, string>): FieldErrors {
  const errors: FieldErrors = {}
  if (mode === "register" && !form.name.trim()) errors.name = "enter a username."
  if (!form.email.trim()) errors.email = "enter your email."
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = "that doesn't look like an email."
  if (!form.password) errors.password = "enter your password."
  return errors
}

/* ------------------------------------------------------------------ */

const swap = {
  initial: { opacity: 0, y: 6, filter: "blur(3px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -6, filter: "blur(3px)" },
  transition: { duration: 0.2, ease },
}

/** Text that cross-fades whenever its key (the auth mode) changes. */
function Swap({ k, children, className }: { k: string; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={k} {...swap} className={`inline-block ${className ?? ""}`}>
        {children}
      </motion.span>
    </AnimatePresence>
  )
}

const iconSwap = {
  initial: { opacity: 0, scale: 0.6, rotate: -45, filter: "blur(2px)" },
  animate: { opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.6, rotate: 45, filter: "blur(2px)" },
  transition: { duration: 0.18, ease },
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "col-start-1 row-start-1",
  }
  return (
    <span className="grid place-items-center">
      <AnimatePresence initial={false} mode="popLayout">
        {hidden ? (
          <motion.svg key="eye" {...common} {...iconSwap}>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </motion.svg>
        ) : (
          <motion.svg key="eye-off" {...common} {...iconSwap}>
            <path d="M10.7 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.1" />
            <path d="M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
            <path d="m2 2 20 20" />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ */

// Shared by the input and the vanish overlay so ghost letters line up with the real text.
const textStyle = "font-manrope text-[15px] normal-case"

const inputClass =
  `h-11 w-full rounded-xl bg-white/[0.03] px-3.5 ${textStyle} text-neutral-100 ring-1 ring-inset ring-white/10 transition-[box-shadow,background-color] duration-150 placeholder:text-neutral-600 hover:ring-white/15 focus:bg-white/[0.05] focus:outline-none focus:ring-white/25 aria-invalid:ring-red-400/60`

type Ghost = { id: number; chars: string[]; left: number }
let ghostSeq = 0

/** Letters that were just deleted: each one drifts up, blurs and fades out where it used to be. */
function GhostText({ ghost, onDone }: { ghost: Ghost; onDone: (id: number) => void }) {
  const last = ghost.chars.length - 1
  return (
    <span className={`absolute top-1/2 flex -translate-y-1/2 whitespace-pre ${textStyle} text-neutral-100`} style={{ left: ghost.left }}>
      {ghost.chars.map((c, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          animate={{ opacity: 0, y: -10, x: (i - last / 2) * 1.5, scale: 0.85, filter: "blur(4px)" }}
          transition={{ duration: 0.38, ease, delay: Math.min(i, 24) * 0.012 }}
          onAnimationComplete={i === last ? () => onDone(ghost.id) : undefined}
        >
          {c}
        </motion.span>
      ))}
    </span>
  )
}

function TextField({
  label,
  error,
  trailing,
  value,
  onChange,
  type,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  trailing?: React.ReactNode
}) {
  const id = useId()
  const errId = `${id}-err`
  const reduce = useReducedMotion()
  const inputRef = useRef<HTMLInputElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const [ghosts, setGhosts] = useState<Ghost[]>([])
  const masked = type === "password"

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const prev = String(value ?? "")
    const next = e.target.value
    if (!reduce && next.length < prev.length && measureRef.current) {
      // Find exactly which slice was removed (works for backspace, delete, cut, select-all + delete).
      let p = 0
      while (p < next.length && prev[p] === next[p]) p++
      let sfx = 0
      while (sfx < next.length - p && prev[prev.length - 1 - sfx] === next[next.length - 1 - sfx]) sfx++
      const removed = prev.slice(p, prev.length - sfx)
      const show = (t: string) => (masked ? "\u2022".repeat(t.length) : t)

      measureRef.current.textContent = show(prev.slice(0, p))
      const left = measureRef.current.offsetWidth - (inputRef.current?.scrollLeft ?? 0)
      setGhosts((g) => [...g, { id: ++ghostSeq, chars: [...show(removed)], left }])
    }
    onChange?.(e)
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-manrope text-sm text-neutral-300">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type={type}
          value={value}
          onChange={handleChange}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          className={`${inputClass} ${trailing ? "pr-11" : ""}`}
          {...input}
        />
        <div aria-hidden className={`pointer-events-none absolute inset-y-0 left-3.5 overflow-hidden ${trailing ? "right-11" : "right-3.5"}`}>
          <span ref={measureRef} className={`invisible absolute whitespace-pre ${textStyle}`} />
          {ghosts.map((g) => (
            <GhostText key={g.id} ghost={g} onDone={(gid) => setGhosts((all) => all.filter((x) => x.id !== gid))} />
          ))}
        </div>
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease }}
            className="overflow-hidden font-manrope text-[13px] text-red-400"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ */

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
}
const rise = {
  hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease } },
}

export default function AuthScreen() {
  const router = useRouter()
  const pathname = usePathname()
  const reduce = useReducedMotion() ?? false
  const mode: Mode = pathname.startsWith("/register") ? "register" : "login"
  const t = copy[mode]

  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Clear errors whenever the mode flips (render-time state adjustment, no effect needed).
  const [prevMode, setPrevMode] = useState(mode)
  if (prevMode !== mode) {
    setPrevMode(mode)
    setErrors({})
    setFormError(null)
  }

  function update(field: Field, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
    if (formError) setFormError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return

    const found = validate(mode, form)
    setErrors(found)
    setFormError(null)
    if (Object.keys(found).length) return

    setSubmitting(true)
    const body =
      mode === "register"
        ? { name: form.name.trim(), email: form.email.trim(), password: form.password }
        : { email: form.email.trim(), password: form.password }

    try {
      await axios.post(`${API_URL}/${mode}`, body, { withCredentials: true })
      router.replace("/dashboard")
      router.refresh()
    } catch (err) {
      const message = getErrorMessage(err)
      if (axios.isAxiosError(err) && err.response?.status === 409) setErrors({ email: message })
      else setFormError(message)
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-svh w-full bg-neutral-950 lowercase lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Link
          href="/"
          className="group inline-flex w-fit items-center gap-1.5 rounded-lg font-manrope text-[15px] font-medium tracking-[-0.01em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5b8fff]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="-ml-0.5 w-0 -translate-x-1 text-neutral-500 opacity-0 transition-all duration-200 group-hover:w-3.5 group-hover:translate-x-0 group-hover:opacity-100"
          >
            <path d="M10 3 5 8l5 5" />
          </svg>
          {PRODUCT_NAME}
        </Link>

        <div className="flex flex-1 items-center justify-center py-12">
          <motion.form
            noValidate
            onSubmit={handleSubmit}
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex w-full max-w-sm flex-col"
          >
            <motion.div variants={rise}>
              <h1 className="font-manrope text-3xl font-medium tracking-[-0.04em] text-neutral-50 md:text-4xl">
                <Swap k={mode}>{t.title}</Swap>
              </h1>
              <p className="mt-3 min-h-12 font-manrope text-[15px] leading-6 text-neutral-400">
                <Swap k={mode}>{t.subtitle}</Swap>
              </p>
            </motion.div>

            <motion.div variants={rise} className="mt-8 flex flex-col">
              <AnimatePresence initial={false}>
                {mode === "register" && (
                  <motion.div
                    key="name"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.26, ease }}
                    className="-mx-1 overflow-hidden px-1"
                  >
                    <div className="pb-5 pt-px">
                      <TextField
                        label="username"
                        type="text"
                        name="name"
                        autoComplete="username"
                        placeholder="what should we call you?"
                        value={form.name}
                        error={errors.name}
                        onChange={(e) => update("name", e.target.value)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-5">
                <TextField
                  label="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  error={errors.email}
                  onChange={(e) => update("email", e.target.value)}
                />
                <TextField
                  label="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={mode === "login" ? "your password" : "choose a password"}
                  value={form.password}
                  error={errors.password}
                  onChange={(e) => update("password", e.target.value)}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "hide password" : "show password"}
                      aria-pressed={showPassword}
                      className="flex size-8 cursor-pointer items-center justify-center text-neutral-500 transition-colors duration-150 hover:text-neutral-200 focus-visible:text-neutral-200 focus-visible:outline-none"
                    >
                      <EyeIcon hidden={!showPassword} />
                    </button>
                  }
                />
              </div>
            </motion.div>

            <motion.div variants={rise} className="mt-6">
              <AnimatePresence initial={false}>
                {formError && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18, ease }}
                    className="overflow-hidden"
                  >
                    <span className="mb-4 block rounded-xl bg-red-500/[0.08] px-3.5 py-2.5 font-manrope text-sm text-red-300 ring-1 ring-inset ring-red-400/20">
                      {formError}
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>

              <Button type="submit" loading={submitting} className="w-full text-[15px]" style={{ height: 44 }}>
                <Swap k={mode}>{t.submit}</Swap>
              </Button>

              <p className="mt-6 text-center font-manrope text-sm text-neutral-500">
                <Swap k={mode}>
                  {t.switchText}{" "}
                  <Link
                    href={t.switchHref}
                    replace
                    className="font-medium text-neutral-200 underline decoration-white/20 underline-offset-4 transition-colors duration-150 hover:decoration-white/70"
                  >
                    {t.switchLabel}
                  </Link>
                </Swap>
              </p>
            </motion.div>
          </motion.form>
        </div>
      </div>

      {/* Image column */}
      <div className="relative hidden p-3 lg:block">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease }}
          className="relative h-full overflow-hidden rounded-3xl ring-1 ring-inset ring-white/10"
        >
          <Image src="/hero1.png" alt="" fill priority sizes="50vw" className="object-cover" />
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage: "repeating-conic-gradient(rgba(0,0,0,0.09) 0% 25%, transparent 0% 50%)",
              backgroundSize: "4px 4px",
            }}
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-neutral-950/85 via-neutral-950/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <p className="font-manrope text-5xl leading-[0.98] tracking-[-0.04em] text-white">
              watch less.
              <br />
              understand more.
            </p>
            <p className="mt-4 max-w-sm font-manrope text-[15px] leading-6 text-neutral-300">
              summaries and answers from any youtube video, straight from what&apos;s said in it.
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
