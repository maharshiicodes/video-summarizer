'use client'
import { useEffect, useRef } from "react"

interface PixelLoaderProps {
  cellSize?: number
  gap?: number
  bandHeight?: number
  duration?: number
  scatterRadius?: number
  className?: string
}

const STEPS = 24
const FROM = [37, 99, 235]
const TO = [147, 197, 253]
const BASE_STYLE = "rgb(30,58,138)"

const palette = Array.from({ length: STEPS }, (_, i) => {
  const t = i / (STEPS - 1)
  const r = Math.round(FROM[0] + (TO[0] - FROM[0]) * t)
  const g = Math.round(FROM[1] + (TO[1] - FROM[1]) * t)
  const b = Math.round(FROM[2] + (TO[2] - FROM[2]) * t)
  return `rgb(${r},${g},${b})`
})

function hash(n: number) {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

export default function PixelGrid({
  cellSize = 5,
  gap = 2,
  bandHeight,
  duration = 3600,
  scatterRadius = 56,
  className = "",
}: PixelLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")!
    const parent = canvas.parentElement
    if (!ctx || !parent) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const pitch = cellSize + gap
    const pointer = { x: -9999, y: -9999, active: false }

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let gx = 0
    let gy = 0
    let band = 0
    let seeds = new Float32Array(0)
    let ox = new Float32Array(0)
    let oy = new Float32Array(0)
    let vx = new Float32Array(0)
    let vy = new Float32Array(0)
    let raf = 0
    let last = performance.now()
    const start = last

    function render(now: number) {
      const dt = Math.min((now - last) / 16.667, 3)
      last = now
      const t = reduce ? 0.5 : ((now - start) % duration) / duration
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      const bandY = -band + eased * (height + band * 2)
      const phase = reduce ? 0 : (now - start) / 1000
      const half = band / 2
      const trail = band * 2.2

      ctx.clearRect(0, 0, width, height)

      const glow = ctx.createLinearGradient(0, bandY - band, 0, bandY + band)
      glow.addColorStop(0, "rgba(59,130,246,0)")
      glow.addColorStop(0.5, "rgba(59,130,246,0.18)")
      glow.addColorStop(1, "rgba(59,130,246,0)")
      ctx.fillStyle = glow
      ctx.fillRect(0, bandY - band, width, band * 2)

      const r2 = scatterRadius * scatterRadius
      let lastStyle = ""

      for (let row = 0; row < rows; row++) {
        const cy = gy + row * pitch + cellSize / 2
        for (let col = 0; col < cols; col++) {
          const i = row * cols + col
          const cx = gx + col * pitch + cellSize / 2

          if (!reduce) {
            let fx = -ox[i] * 0.09
            let fy = -oy[i] * 0.09
            if (pointer.active) {
              const dx = cx + ox[i] - pointer.x
              const dy = cy + oy[i] - pointer.y
              const d2 = dx * dx + dy * dy
              if (d2 < r2 && d2 > 0.01) {
                const d = Math.sqrt(d2)
                const push = (1 - d / scatterRadius) * 2.4
                fx += (dx / d) * push
                fy += (dy / d) * push
              }
            }
            vx[i] = (vx[i] + fx * dt) * 0.84
            vy[i] = (vy[i] + fy * dt) * 0.84
            ox[i] += vx[i] * dt
            oy[i] += vy[i] * dt
          }

          const wave = Math.sin(col * 0.28 + phase * 2.2) * band * 0.35
          const dist = cy - (bandY + wave)
          let intensity = 0
          if (dist >= -half && dist <= half) {
            const u = 1 - Math.abs(dist) / half
            intensity = u * u * (3 - 2 * u)
          } else if (dist < -half) {
            intensity = Math.exp(-(-dist - half) / trail) * 0.4
          }

          const twinkle = 0.75 + 0.25 * Math.sin(phase * 3 + seeds[i] * 20)
          const lit = intensity * twinkle
          const alpha = Math.min(1, 0.22 + seeds[i] * 0.22 + lit * 0.78)
          const style = lit > 0.02 ? palette[Math.min(STEPS - 1, Math.floor(lit * STEPS))] : BASE_STYLE
          const size = cellSize * (1 + lit * 0.55)

          if (style !== lastStyle) {
            ctx.fillStyle = style
            lastStyle = style
          }
          ctx.globalAlpha = alpha
          ctx.fillRect(cx + ox[i] - size / 2, cy + oy[i] - size / 2, size, size)
        }
      }

      ctx.globalAlpha = 1

      if (pointer.active && !reduce) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, scatterRadius)
        g.addColorStop(0, "rgba(147,197,253,0.16)")
        g.addColorStop(1, "rgba(147,197,253,0)")
        ctx.fillStyle = g
        ctx.fillRect(pointer.x - scatterRadius, pointer.y - scatterRadius, scatterRadius * 2, scatterRadius * 2)
      }
    }

    function resize() {
      const rect = parent!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.max(1, Math.floor((width + gap) / pitch))
      rows = Math.max(1, Math.floor((height + gap) / pitch))
      gx = (width - (cols * pitch - gap)) / 2
      gy = (height - (rows * pitch - gap)) / 2
      band = bandHeight ?? height * 0.5
      const n = cols * rows
      seeds = new Float32Array(n)
      for (let i = 0; i < n; i++) seeds[i] = hash(i + 7)
      ox = new Float32Array(n)
      oy = new Float32Array(n)
      vx = new Float32Array(n)
      vy = new Float32Array(n)
      render(performance.now())
    }

    function frame(now: number) {
      render(now)
      raf = requestAnimationFrame(frame)
    }

    function play() {
      if (raf || reduce) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    function pause() {
      if (!raf) return
      cancelAnimationFrame(raf)
      raf = 0
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }

    function onLeave() {
      pointer.active = false
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(parent)
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) play()
      else pause()
    })
    visibility.observe(canvas)
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerleave", onLeave)

    return () => {
      pause()
      resizeObserver.disconnect()
      visibility.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
    }
  }, [cellSize, gap, bandHeight, duration, scatterRadius])

  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-neutral-950 ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-blue-500/5 via-transparent to-neutral-950/40" />
    </div>
  )
}