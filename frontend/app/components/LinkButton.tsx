'use client'
import Link from "next/link"
import { motion } from "motion/react"
import { ease } from "@/app/lib/motion"

const MotionLink = motion.create(Link)

interface LinkButtonProps {
  href: string
  variant?: "blue" | "glass"
  size?: "sm" | "md"
  className?: string
  children: React.ReactNode
}

const shell = {
  blue: "shadow-[0_1px_2px_rgba(0,0,0,0.2),0_8px_20px_-8px_rgba(37,99,235,0.55)]",
  glass: "bg-neutral-950/50 ring-1 ring-inset ring-white/10 backdrop-blur-md backdrop-saturate-150 shadow-[0_1px_2px_rgba(0,0,0,0.15),0_8px_20px_-10px_rgba(0,0,0,0.35)]",
}

const inner = {
  blue: "bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.2)] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]",
  glass: "bg-white/[0.06] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
}

const sheen = {
  blue: "bg-black/[0.08]",
  glass: "bg-white/[0.06]",
}

const sizes = {
  sm: { pad: "p-[2px] rounded-[10px]", body: "h-7 px-3 text-sm rounded-lg" },
  md: { pad: "p-[3px] rounded-[10px]", body: "h-10 px-5 text-[15px] rounded-[7px]" },
}

export default function LinkButton({
  href,
  variant = "blue",
  size = "md",
  className = "",
  children,
}: LinkButtonProps) {
  return (
    <MotionLink
      href={href}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="press"
      variants={{ rest: { scale: 1 }, hover: { scale: 1 }, press: { scale: 0.97 } }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      className={`relative inline-flex select-none font-manrope font-medium ${variant === "blue" ? "rounded-[10px]" : sizes[size].pad} ${shell[variant]} ${className}`}
    >
      <span className={`relative inline-flex items-center justify-center overflow-hidden ${sizes[size].body} ${variant === "blue" ? "rounded-[10px]" : ""} ${inner[variant]}`}>
        <motion.span
          aria-hidden
          variants={{ rest: { opacity: 0 }, hover: { opacity: 1 }, press: { opacity: 1 } }}
          transition={{ duration: 0.2, ease }}
          className={`absolute inset-0 ${sheen[variant]}`}
        />
        <span className="relative">{children}</span>
      </span>
    </MotionLink>
  )
}