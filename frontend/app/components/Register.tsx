'use client'
import { useState } from "react"
import axios from "axios"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { API_URL } from "../lib/api"
import { getErrorMessage } from "@/app/lib/error"
import Spinner from "@/app/components/Spinner"

interface RegisterForm {
  name: string
  email: string
  password: string
}

const inputClass =
  "placeholder:text-neutral-400 border border-neutral-300 rounded-md p-2 focus:outline-none focus:border-neutral-400 aria-invalid:border-red-300 text-neutral-800 font-manrope transition-colors duration-150"

export default function Register() {
  const router = useRouter()
  const [form, setForm] = useState<RegisterForm>({ name: "", email: "", password: "" })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update(field: keyof RegisterForm, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
    if (error) setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await axios.post(`${API_URL}/register`, form, { withCredentials: true })
      router.replace("/dashboard")
      router.refresh()
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-neutral-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white flex flex-col items-start gap-4 p-20 border-2 border-neutral-300 w-100 rounded-xl shadow-sm"
      >
        <h1 className="font-manrope text-2xl text-neutral-800 pb-2">create an account</h1>
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="font-manrope text-neutral-800 text-md">username</label>
          <input
            id="name"
            type="text"
            required
            autoComplete="username"
            placeholder="enter your name"
            value={form.name}
            aria-invalid={!!error}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="font-manrope text-neutral-800 text-md">email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="enter your email"
            value={form.email}
            aria-invalid={!!error}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="font-manrope text-neutral-800 text-md">password</label>
          <input
            id="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="enter your password"
            value={form.password}
            aria-invalid={!!error}
            onChange={(e) => update("password", e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="min-h-5 w-full">
          <AnimatePresence initial={false}>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="font-manrope text-sm text-red-600"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <div className="bg-neutral-800 p-1 flex items-center justify-center rounded-sm active:scale-98 transition-all duration-300 ease-out">
          <button
            type="submit"
            disabled={submitting}
            className="w-55 bg-neutral-800 h-10 rounded-sm border border-neutral-600 disabled:cursor-default"
          >
            <div className="font-manrope text-white text-center cursor-pointer">
              {submitting ? <div className="flex items-center justify-center"><Spinner /></div> : "register"}
            </div>
          </button>
        </div>
        <p className="text-neutral-500 text-center font-manrope">
          already have an account?{" "}
          <Link className="text-black border-b border-neutral-400" href="/login">login</Link>
        </p>
      </form>
    </div>
  )
}