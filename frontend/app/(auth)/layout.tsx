import { redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import AuthScreen from "@/app/components/AuthScreen"

// The form lives in the layout (not the pages) so it stays mounted when moving
// between /login and /register, which lets it morph instead of remounting.
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser()
  if (user) redirect("/dashboard")

  return (
    <>
      <AuthScreen />
      {children}
    </>
  )
}
