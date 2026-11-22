'use client'
import Image from "next/image"
import { useReducedMotion } from "motion/react"
import PixelImage from "./PixelImage"

const FOCUS_Y = 0.6

const edgeFade =
  "linear-gradient(to bottom, transparent 0%, #000 16%, #000 70%, transparent 100%)"

const pixelGrid =
    "repeating-conic-gradient(rgba(0,0,0,0.09) 0% 25%, transparent 0% 50%)"

export default function HeroBackground({ src }: { src: string }) {
  const reduce = useReducedMotion()

  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10"
      style={{ maskImage: edgeFade, WebkitMaskImage: edgeFade }}
    >
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: `50% ${FOCUS_Y * 100}%` }}
      />
      <div className="absolute inset-0" style={{ backgroundImage: pixelGrid, backgroundSize: "4px 4px" }} />
      {!reduce && <PixelImage src={src} focusY={FOCUS_Y} />}
    </div>
  )
}