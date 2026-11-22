import { redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import { getVideo } from "@/app/lib/getVideo"
import Logout from "@/app/components/LogoutButton"
import VideoCard from "@/app/components/VideoCard"
import AddVideoDialog from "@/app/components/AddVideoDialog"

const PRODUCT_NAME = "video summarizer"

export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect("/login")

  const videos = await getVideo()

  return (
    <main className="min-h-screen w-full bg-neutral-950">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <header className="flex items-center justify-between pb-12">
          <span className="font-manrope text-sm font-medium text-neutral-100">
            {PRODUCT_NAME}
          </span>
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1">
              <AddVideoDialog />
              <Logout />
            </div>
            
          </div>
        </header>

        <h1 className="pb-6 font-manrope text-xl text-neutral-100">your videos</h1>

        {videos === null ? (
          <p className="py-24 text-center font-manrope text-sm text-neutral-400">
            couldn't load your videos. refresh to try again.
          </p>
        ) : videos.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-manrope text-sm font-medium text-neutral-100">no videos yet</p>
            <p className="mt-1 font-manrope text-sm text-neutral-400">
              add a youtube link to start chatting with it.
            </p>
          </div>
        ) : (
          <ul className="group/grid grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, i) => (
              <VideoCard key={video.video_id} video={video} index={i} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}