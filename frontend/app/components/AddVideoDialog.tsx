'use client'
import { useEffect, useRef, useState } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react"
import { API_URL } from "@/app/lib/api"
import { getErrorMessage } from "@/app/lib/error"
import { ease } from "@/app/lib/motion"
import Button from "./Button"

interface FieldInputProps extends HTMLMotionProps<"input"> {
  invalid: boolean
}

function FieldInput({ invalid, ...props }: FieldInputProps) {
  const rest = invalid ? "rgba(248,113,113,0.6)" : "rgba(255,255,255,0.1)"
  return (
    <motion.input
      {...props}
      initial={false}
      animate={{ borderColor: rest }}
      whileFocus={{ borderColor: invalid ? rest : "#3b82f6" }}
      transition={{ duration: 0.15, ease }}
      style={{ borderColor: "rgba(255,255,255,0.1)" }}
      className="w-full rounded-lg border bg-neutral-950 px-3 py-2 font-manrope text-sm text-neutral-100 outline-none placeholder:text-neutral-500"
    />
  )
}

export default function AddVideoDialog() {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState("")
  const [title, setTitle] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) dialogRef.current?.showModal()
  }, [open])

  function openDialog() {
    setUrl("")
    setTitle("")
    setError(null)
    setSubmitting(false)
    setOpen(true)
  }

  function clearError() {
    if (error) setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await axios.post(
        `${API_URL}/ingest`,
        { url: url.trim(), title: title.trim() },
        { withCredentials: true }
      )
      setOpen(false)
      router.refresh()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        router.replace("/login")
        return
      }
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button onClick={openDialog}>add video</Button>

      <AnimatePresence>
        {open && (
          <dialog
            key="add-video"
            ref={dialogRef}
            aria-labelledby="add-video-title"
            onCancel={(e) => {
              e.preventDefault()
              setOpen(false)
            }}
            className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-neutral-100 backdrop:bg-transparent"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.2, ease }}
              className="absolute inset-0 bg-black/60"
            />
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpen(false)
              }}
              className="relative flex h-full w-full items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 4, transition: { duration: 0.12 } }}
                transition={{ duration: 0.2, ease }}
                className="w-full max-w-md rounded-2xl bg-neutral-900 shadow-2xl shadow-black/50 ring-1 ring-white/10"
              >
                <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6">
                  <div>
                    <h2 id="add-video-title" className="font-manrope text-base font-medium text-neutral-100">
                      add a video
                    </h2>
                    <p className="mt-1 font-manrope text-sm text-neutral-400">
                      paste a youtube link and give it a name.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="video-url" className="font-manrope text-sm text-neutral-300">
                      youtube link
                    </label>
                    <FieldInput
                      id="video-url"
                      type="url"
                      required
                      autoComplete="off"
                      placeholder="https://youtube.com/watch?v=..."
                      value={url}
                      invalid={!!error}
                      onChange={(e) => {
                        setUrl(e.target.value)
                        clearError()
                      }}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="video-name" className="font-manrope text-sm text-neutral-300">
                      name
                    </label>
                    <FieldInput
                      id="video-name"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="off"
                      placeholder="what should we call it?"
                      value={title}
                      invalid={!!error}
                      onChange={(e) => {
                        setTitle(e.target.value)
                        clearError()
                      }}
                    />
                  </div>

                  <div className="min-h-5">
                    <AnimatePresence initial={false}>
                      {error && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease }}
                          className="font-manrope text-sm text-red-400"
                        >
                          {error}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                      cancel
                    </Button>
                    <Button type="submit" loading={submitting} className="min-w-20">
                      add
                    </Button>
                  </div>
                </form>
              </motion.div>
            </div>
          </dialog>
        )}
      </AnimatePresence>
    </>
  )
}