import { getUser } from "@/app/lib/getUser"
import { redirect } from "next/navigation"
import Logout from "@/app/components/LogoutButton"
export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect("/login")
    return (
      <div className = "min-h-screen w-full bg-white flex items-center justify-center">
        <Logout />
      </div>
    )
  }
