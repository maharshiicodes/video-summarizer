export interface User{
  id: string,
  name: string,
  email : string
}

export interface Video{
  video_id: string,
  video_title: string,
  video_status : "processing" | "ready" | "failed"
}

export type VideoList = Video[]

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
  created_at: string
}