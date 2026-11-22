'use client'
import { useEffect, useRef } from "react"
import { animate } from "motion/react"

interface PixelImageProps {
  src: string
  focusY?: number
  startBlock?: number
  endBlock?: number
  duration?: number
}

export default function PixelImage({
  src,
  focusY = 0.5,
  startBlock = 36,
  endBlock = 3,
  duration = 1.2,
}: PixelImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    const ctx = canvas?.getContext("2d")
    const small = document.createElement("canvas")
    const sctx = small.getContext("2d")
    if (!canvas || !parent || !ctx || !sctx) return

    const img = new window.Image()
    img.decoding = "async"
    let loaded = false
    let block = startBlock
    let width = 0
    let height = 0
    let dpr = 1
    const running: { stop: () => void }[] = []

    function draw() {
      if (!loaded || !width || !height) return
      const cols = Math.max(1, Math.ceil(width / block))
      const rows = Math.max(1, Math.ceil(height / block))
      const drawW = cols * block
      const drawH = rows * block
      const scale = Math.max(drawW / img.naturalWidth, drawH / img.naturalHeight)
      const sw = drawW / scale
      const sh = drawH / scale
      small.width = cols
      small.height = rows
      sctx!.imageSmoothingEnabled = true
      sctx!.imageSmoothingQuality = "high"
      sctx!.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * focusY, sw, sh, 0, 0, cols, rows)
      ctx!.imageSmoothingEnabled = false
      ctx!.drawImage(small, 0, 0, cols, rows, 0, 0, drawW * dpr, drawH * dpr)
    }

    function resize() {
      const rect = parent!.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      draw()
    }

    img.onload = () => {
      loaded = true
      resize()
      running.push(animate(canvas, { opacity: [0, 1] }, { duration: 0.2 }))
      running.push(
        animate(startBlock, endBlock, {
          duration,
          ease: [0.65, 0, 0.35, 1],
          onUpdate: (v) => {
            const next = Math.round(v)
            if (next !== block) {
              block = next
              draw()
            }
          },
          onComplete: () => {
            running.push(animate(canvas, { opacity: 0 }, { duration: 0.7, ease: [0.23, 1, 0.32, 1] }))
          },
        })
      )
    }
    img.src = src

    const observer = new ResizeObserver(resize)
    observer.observe(parent)

    return () => {
      img.onload = null
      running.forEach((r) => r.stop())
      observer.disconnect()
    }
  }, [src, focusY, startBlock, endBlock, duration])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0" />
}