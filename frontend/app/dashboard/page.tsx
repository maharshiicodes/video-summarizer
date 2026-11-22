import { redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import { getVideo } from "@/app/lib/getVideo"
import Logout from "@/app/components/LogoutButton"
import VideoCard from "@/app/components/VideoCard"

export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect("/login")

  const videos = await getVideo()

  return (
    <main className="min-h-screen w-full bg-neutral-200">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <header className="flex items-center justify-between pb-8">
          <h1 className="font-manrope text-xl text-neutral-900">your videos</h1>
          <Logout />
        </header>

        {videos === null ? (
          <p className="py-24 text-center font-manrope text-sm text-neutral-500">
            couldn't load your videos. refresh to try again.
          </p>
        ) : videos.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-manrope text-sm font-medium text-neutral-900">no videos yet</p>
            <p className="mt-1 font-manrope text-sm text-neutral-500">
              add a youtube link to start chatting with it.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, i) => (
              <VideoCard key={video.video_id} video={video} index={i} />
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}