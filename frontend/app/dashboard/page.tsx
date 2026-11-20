import { getUser } from "@/app/lib/getUser"
import {redirect} from "next/navigation"
export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect("/login")
    return (
      <div className = "min-h-screen w-full bg-neutral-800 flex items-center justify-center">
         <h1>Dashboard Page</h1>
      </div>
    )
  }
