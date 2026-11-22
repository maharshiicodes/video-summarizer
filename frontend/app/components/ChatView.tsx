'use client'
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import axios from "axios"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { API_URL } from "@/app/lib/api"
import { getErrorMessage } from "@/app/lib/error"
import { ease } from "@/app/lib/motion"
import type { ChatMessage } from "@/app/lib/types"
import Button from "./Button"
import Markdown from "@/app/components/Markdown"
import ThinkingText from "./ThinkingText"

const MotionLink = motion.create(Link)

const suggestions = [
  "summarize this video",
  "what are the key points?",
  "what examples does it give?",
]

function SendButton({ canSend }: { canSend: boolean }) {
  return (
    <motion.button
      type="submit"
      aria-label="send"
      disabled={!canSend}
      initial={false}
      animate={{
        color: canSend ? "#ffffff" : "#737373",
        backgroundColor: canSend ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.06)",
      }}
      whileHover={canSend ? { filter: "brightness(0.92)" } : undefined}
      whileTap={canSend ? { scale: 0.92 } : undefined}
      transition={{ duration: 0.18, ease }}
      style={{ filter: "brightness(1)" }}
      className="relative flex size-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl disabled:cursor-default"
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{ opacity: canSend ? 1 : 0 }}
        transition={{ duration: 0.18, ease }}
        className="absolute inset-0 bg-linear-to-b from-[#5b8fff] to-[#2f6bf0] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_0_0_1px_rgba(22,53,127,0.9)]"
      />
      <svg
        className="relative"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
      </svg>
    </motion.button>
  )
}



function Message({ message, animate }: { message: ChatMessage; animate: boolean }) {
  const isUser = message.role === "user"
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease }}
      className={isUser ? "flex justify-end" : "flex justify-start"}
    >
      {isUser ? (
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-neutral-800 px-4 py-2.5 font-manrope text-sm leading-relaxed text-neutral-100">
          {message.content}
        </p>
      ) : (
        <div className="max-w-full break-words">
          <Markdown>{message.content}</Markdown>
        </div>
      )}
    </motion.div>
  )
}

interface ChatViewProps {
  videoId: string
  title: string
  initialMessages: ChatMessage[]
  historyFailed: boolean
}

export default function ChatView({ videoId, title, initialMessages, historyFailed }: ChatViewProps) {
  const router = useRouter()
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryQuestion, setRetryQuestion] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const mounted = useRef(false)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: mounted.current ? "smooth" : "auto",
      block: "end",
    })
    mounted.current = true
  }, [messages, pending, error])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [input])

  async function ask(question: string) {
    setPending(true)
    setError(null)
    setRetryQuestion(null)
    try {
      const res = await axios.post<{ answer: string }>(
        `${API_URL}/chat`,
        { video_id: videoId, question },
        { withCredentials: true }
      )
      setMessages((m) => [
        ...m,
        { role: "assistant", content: res.data.answer, created_at: new Date().toISOString() },
      ])
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        router.replace("/login")
        return
      }
      setError(getErrorMessage(err))
      setRetryQuestion(question)
    } finally {
      setPending(false)
    }
  }

  function send(text: string) {
    const question = text.trim()
    if (!question || pending) return
    setMessages((m) => [
      ...m,
      { role: "user", content: question, created_at: new Date().toISOString() },
    ])
    setInput("")
    ask(question)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send(input)
    }
  }

  return (
    <main className="min-h-dvh bg-neutral-950">
      <header className="sticky top-0 z-10 border-b border-white/5 bg-neutral-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
          <MotionLink
            href="/dashboard"
            aria-label="back to your videos"
            initial={false}
            animate={{ backgroundColor: "rgba(255,255,255,0)", color: "#a3a3a3" }}
            whileHover={{ backgroundColor: "rgba(255,255,255,0.06)", color: "#f5f5f5" }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.15, ease }}
            className="-ml-2 flex size-8 items-center justify-center rounded-lg"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
          </MotionLink>
          <div className="relative h-7 w-12 shrink-0 overflow-hidden rounded-md bg-neutral-800">
            <Image
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <h1 className="truncate font-manrope text-sm font-medium text-neutral-100">{title}</h1>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 pb-44 pt-8">
        {historyFailed && (
          <p className="pb-6 text-center font-manrope text-xs text-neutral-500">
            couldn't load earlier messages
          </p>
        )}

        {messages.length === 0 && !pending ? (
          <div className="flex flex-col items-center pt-20 text-center">
            <p className="font-manrope text-base font-medium text-neutral-100">
              ask anything about this video
            </p>
            <p className="mt-1 max-w-sm font-manrope text-sm text-neutral-500">
              answers come only from what's said in it.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <Button key={s} variant="ghost" className="ring-1 ring-white/10" onClick={() => send(s)}>
                  {s}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {messages.map((m, i) => (
              <Message key={i} message={m} animate={i >= initialMessages.length} />
            ))}
          </div>
        )}

        <AnimatePresence>{pending && <ThinkingText key="thinking" />}</AnimatePresence>

        <AnimatePresence initial={false}>
          {error && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease }}
              className="mt-6 flex items-center gap-3"
            >
              <p className="font-manrope text-sm text-red-400">{error}</p>
              {retryQuestion && (
                <Button variant="ghost" onClick={() => ask(retryQuestion)}>
                  try again
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} className="scroll-mb-44" />
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-neutral-950 via-neutral-950/90 to-transparent px-4 pb-6 pt-12">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="pointer-events-auto mx-auto max-w-2xl"
        >
          <motion.div
            initial={false}
            animate={{
              boxShadow: focused
                ? "0 0 0 1px rgba(255,255,255,0.16), 0 0 0 4px rgba(59,130,246,0.12), 0 12px 32px -12px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)"
                : "0 0 0 1px rgba(255,255,255,0.08), 0 0 0 4px rgba(59,130,246,0), 0 12px 32px -12px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.04)",
            }}
            transition={{ duration: 0.2, ease }}
            className="flex items-end gap-2 rounded-3xl bg-neutral-900/80 p-2 pl-5 backdrop-blur-xl"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              autoFocus
              value={input}
              placeholder="ask about this video"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-1.5 font-manrope text-[15px] leading-6 text-neutral-100 outline-none placeholder:text-neutral-500"
            />
            <SendButton canSend={!!input.trim() && !pending} />
          </motion.div>
        </form>
      </div>
    </main>
  )
}