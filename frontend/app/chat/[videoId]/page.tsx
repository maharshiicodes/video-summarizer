import { notFound, redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import { getVideo } from "@/app/lib/getVideo"
import { getHistory } from "@/app/lib/getHistory"
import ChatView from "@/app/components/ChatView"

export default async function ChatPage({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params
  const user = await getUser()
  if (!user) redirect("/login")

  const videos = await getVideo()
  const video = videos?.find((v) => v.video_id === videoId)
  if (!video) {
    if (videos) notFound()
    redirect("/dashboard")
  }
  if (video.video_status !== "ready") redirect("/dashboard")

  const history = await getHistory(videoId)

  return (
    <ChatView
      videoId={videoId}
      title={video.video_title?.trim() || "untitled video"}
      initialMessages={history ?? []}
      historyFailed={history === null}
    />
  )
}