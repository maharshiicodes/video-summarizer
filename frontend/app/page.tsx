import { redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import Hero from "@/app/components/Hero"
import HowItWorks from "@/app/components/HowItWorks"
import Footer from "@/app/components/Footer"
import Features from "@/app/components/Features"

export default async function Home() {
  const user = await getUser()
  if (user) redirect("/dashboard")

  return (
    <main className="min-h-screen bg-neutral-950">
      <Hero />
      <Features />
      <Footer />
    </main>
  )
}