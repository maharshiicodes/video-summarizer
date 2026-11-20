'use client'
import { API_URL } from "@/app/lib/api"
import { useState } from "react"
import axios from 'axios'
import{useRouter} from 'next/navigation'
export default function Logout() {
  const [loggingOut , setLoggingOut] = useState<boolean>(false)
  const router = useRouter()
  async function handleLogout() {
    try {
      setLoggingOut(true)
      await axios.post(`${API_URL}/logout`,null,{withCredentials : true})
      router.replace('/login')
      router.refresh()
    }
    catch (error) {
      console.log(error)
    } finally {
      setLoggingOut(false)
    }
  }
  return (
    <div className="bg-neutral-800 p-1 flex items-center justify-center rounded-sm active:scale-98 transition-all duration-300 ease-out">
      <button
        onClick={handleLogout}
        disabled={loggingOut}
        className="w-55 bg-neutral-800 h-10 rounded-sm border border-neutral-600 cursor-pointer"
      >
        <div className="font-manrope text-white text-center cursor-pointer">
          logout
        </div>
      </button>
    </div>
  )
}