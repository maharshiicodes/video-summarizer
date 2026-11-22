import { cookies } from 'next/headers'
import {cache} from 'react'
import axios from 'axios'
import { API_URL } from './api'
import type { ChatMessage } from './types'

export const getHistory = cache(async(video_id : string) : Promise<ChatMessage[] |null> => {
  const cookie_store = await cookies()
  const token = cookie_store.get('access_token')?.value
  if (!token) return null
  try {
    const res = await axios.get(`${API_URL}/chat/${video_id}`, {
      headers: { Cookie: `access_token=${token}` },
      timeout : 5000
    })
    return res.data
  } catch {
    return null
  }
})