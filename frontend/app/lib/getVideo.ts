import { cookies } from 'next/headers'
import {cache} from 'react'
import axios from 'axios'
import { API_URL } from './api'
import type { VideoList } from './types'

export const getVideo = cache(async()  : Promise<VideoList | null > => {
  const cookieStore = await cookies()
  const access_token = cookieStore.get('access_token')?.value
  if (!access_token) return null
  try {
    const res = await axios.get<VideoList>(`${API_URL}/videos`, {
      headers: { Cookie: `access_token=${access_token}` },
      timeout : 5000
    })
    return res.data
  } catch (err) {
    console.log(err)
    return null
  }
})