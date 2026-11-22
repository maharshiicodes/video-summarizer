'use client'
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"
import type { Video } from "@/app/lib/types"

const statusStyles = {
  processing: { dot: "bg-amber-500 animate-pulse", label: "processing" },
  ready: { dot: "bg-emerald-500", label: "ready" },
  failed: { dot: "bg-red-500", label: "failed" },
} as const

export default function VideoCard({ video, index }: { video: Video; index: number }) {
  const status = statusStyles[video.video_status]
  const isReady = video.video_status === "ready"
  const title = video.video_title?.trim() || "untitled video"

  const imageClass = [
    "object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
    isReady ? "group-hover:scale-[1.03]" : "opacity-60",
    video.video_status === "failed" ? "grayscale" : "",
  ].join(" ")

  const content = (
    <>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-neutral-200">
        <Image
          src={`https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`}
          alt={title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={imageClass}
        />
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5" />
      </div>
      <h2 className="mt-3 line-clamp-2 font-manrope text-sm font-medium text-neutral-900">
        {title}
      </h2>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${status.dot}`} />
        <span className="font-manrope text-xs text-neutral-500">{status.label}</span>
      </div>
    </>
  )

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.04, ease: [0.23, 1, 0.32, 1] }}
    >
      {isReady ? (
        <Link
          href={`/chat/${video.video_id}`}
          className="group block rounded-xl transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900"
        >
          {content}
        </Link>
      ) : (
        <div className="cursor-default">{content}</div>
      )}
    </motion.li>
  )
}