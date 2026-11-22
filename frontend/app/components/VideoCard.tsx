'use client'
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import axios from "axios"
import { AnimatePresence, motion } from "motion/react"
import { useRouter } from "next/navigation"
import { API_URL } from "@/app/lib/api"
import type { Video } from "@/app/lib/types"
import PixelGrid from "./PixelGrid"

type Status = Video["video_status"]

export default function VideoCard({ video, index }: { video: Video; index: number }) {
  const router = useRouter()
  const [status, setStatus] = useState<Status>(video.video_status)
  const title = video.video_title?.trim() || "untitled video"
  const isReady = status === "ready"

  useEffect(() => {
    if (status !== "processing") return
    let cancelled = false
    const id = setInterval(async () => {
      try {
        const res = await axios.get<{ status: Status }>(
          `${API_URL}/status/${video.video_id}`,
          { withCredentials: true }
        )
        if (cancelled) return
        if (res.data.status !== "processing") {
          setStatus(res.data.status)
          router.refresh()
        }
      } catch {}
    }, 3000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [status, video.video_id, router])

  const imageClass = [
    "object-cover transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
    status === "processing" ? "opacity-0" : "",
    status === "failed" ? "opacity-40 grayscale" : "",
    isReady ? "opacity-100 group-hover/card:scale-105" : "",
  ].join(" ")

  const body = (
    <div className="rounded-2xl bg-neutral-900 p-2 ring-1 ring-inset ring-white/5">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-800">
        <Image
          src={`https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`}
          alt={title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={imageClass}
        />
        <AnimatePresence>
          {status === "processing" && (
            <motion.div
              key="pixels"
              className="absolute inset-0"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            >
              <PixelGrid />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10" />
      </div>
      <div className="px-1.5 pb-1.5 pt-3">
        <h2 className="line-clamp-2 font-manrope text-sm font-medium text-neutral-100">
          {title}
        </h2>
        {status === "failed" && (
          <p className="mt-1 font-manrope text-xs text-red-400">
            couldn't process this video
          </p>
        )}
      </div>
    </div>
  )

  return (
    <li
      data-ready={isReady ? "" : undefined}
      className="group/card transition-[opacity,filter] duration-200 ease-out group-has-[[data-ready]:hover]/grid:[&:not(:hover)]:opacity-40 group-has-[[data-ready]:hover]/grid:[&:not(:hover)]:blur-[2px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04, ease: [0.23, 1, 0.32, 1] }}
      >
        {isReady ? (
          <Link
            href={`/chat/${video.video_id}`}
            className="block rounded-2xl transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
          >
            {body}
          </Link>
        ) : (
          <div className={status === "failed" ? "cursor-default" : "cursor-progress"}>
            {body}
          </div>
        )}
      </motion.div>
    </li>
  )
}