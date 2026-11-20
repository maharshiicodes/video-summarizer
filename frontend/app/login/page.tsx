import Login from "@/app/components/Login"
import { getUser } from "@/app/lib/getUser"
import {redirect } from "next/navigation"

export default async function LoginPage() {
  const user = await getUser()
  if (user) redirect("/dashboard")
    return <Login />
}