"use client"
import { create } from "zustand"
import { User } from "@/app/lib/types"
import { useEffect } from "react"
import { API_URL } from "@/app/lib/api"


interface AuthState{
  user: null | User,
  loading: boolean,
  setUser: (user: User) => void,
  clearUser: () => void,
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  setUser: (user) => set({ user, loading: false }),
  clearUser : () => set({user : null , loading : false}),
  checkAuth: async () => {
    try {
      const res = await fetch(`${API_URL}/me` , {credentials : "include"})
      if (!res.ok) {
        set({ user: null, loading: false })
        return
      }
      const data: User = await res.json();
      
      set({user : data , loading : false })
    } catch {
      set({user : null , loading : false })
    }
  }
}))