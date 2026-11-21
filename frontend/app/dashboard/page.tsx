import { getUser } from "@/app/lib/getUser"
import { getVideo } from "@/app/lib/getVideo"
import { redirect } from "next/navigation"
import Logout from "@/app/components/LogoutButton"
export default async function DashboardPage() {
  const user = await getUser()
  const videos = await getVideo()
  console.log(videos)
  if (!user) redirect("/login")
    return (
      <div className = "min-h-screen w-full bg-white flex items-center justify-center">
        
        <ul>
                {videos?.map((video) => (
                  <li key={video.video_id} className="text-black">
                    {video.video_title}
                  </li>
                ))}
              </ul>
              <Logout />
      </div>
    )
  }
