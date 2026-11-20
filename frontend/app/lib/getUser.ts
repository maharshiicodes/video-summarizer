import { cookies } from 'next/headers'
import {cache} from 'react'
import axios from 'axios'
import { API_URL } from './api'
import type { User } from './types'

export const getUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null
  try {
    const res = await axios.get<User>(`${API_URL}/me`, {
      headers: { Cookie: `access_token=${token}` },
      timeout : 5000,
    })
    return res.data
  } catch {
    return null
  }
})
