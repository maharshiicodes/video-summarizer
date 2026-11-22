'use client'
import { useState } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { API_URL } from "@/app/lib/api"

export default function Logout() {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await axios.post(`${API_URL}/logout`, null, { withCredentials: true })
      router.replace("/login")
      router.refresh()
    } catch {
      setLoggingOut(false)
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loggingOut}
      className="-mr-2 cursor-pointer rounded-md px-2 py-1 font-manrope text-sm text-neutral-500 transition-[color,transform] duration-150 hover:text-neutral-900 active:scale-98 disabled:cursor-default disabled:opacity-50"
    >
      {loggingOut ? "logging out" : "logout"}
    </button>
  )
}