'use client'
import { useState } from "react"
import axios from "axios"
import { useRouter } from "next/navigation"
import { API_URL } from "@/app/lib/api"
import Button from "./Button"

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
    <Button variant="ghost" onClick={handleLogout} loading={loggingOut}>
      logout
    </Button>
  )
}