'use client'
import { motion, type HTMLMotionProps } from "motion/react"
import { ease } from "@/app/lib/motion"
import Spinner from "./Spinner"

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: "primary" | "ghost"
  loading?: boolean
  children: React.ReactNode
}

const base =
  "relative inline-flex h-9 cursor-pointer select-none items-center justify-center rounded-xl px-4 font-manrope text-sm font-medium disabled:cursor-default"

const primaryClass =
  "bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.25)] shadow-[0_0_0_1px_#16357f,0_1px_3px_rgba(0,0,0,0.5)]"

const edgeMask =
  "linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.45) 40%, transparent 80%)"

export default function Button({
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  style,
  children,
  ...props
}: ButtonProps) {
  const isPrimary = variant === "primary"
  const inactive = !!disabled || loading

  const hover = isPrimary
    ? { filter: "brightness(0.92)" }
    : { backgroundColor: "rgba(255,255,255,0.06)", color: "#f5f5f5" }

  const restStyle = isPrimary
    ? { filter: "brightness(1)" }
    : { backgroundColor: "rgba(255,255,255,0)", color: "#a3a3a3" }

  return (
    <motion.button
      {...props}
      disabled={inactive}
      initial={false}
      whileHover={inactive ? undefined : hover}
      whileTap={inactive ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease }}
      style={{ ...restStyle, ...style }}
      className={`${base} ${isPrimary ? primaryClass : ""} ${className}`}
    >
      {isPrimary && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl border border-white/60"
          style={{ maskImage: edgeMask, WebkitMaskImage: edgeMask }}
        />
      )}
      <motion.span
        initial={false}
        animate={{ opacity: loading ? 0 : 1 }}
        transition={{ duration: 0.12, ease }}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ opacity: loading ? 1 : 0, scale: loading ? 1 : 0.8 }}
        transition={{ duration: 0.12, ease }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <Spinner />
      </motion.span>
    </motion.button>
  )
}