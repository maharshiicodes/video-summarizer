import { redirect } from "next/navigation"
import { getUser } from "@/app/lib/getUser"
import Hero from "@/app/components/Hero"
import Navbar from "@/app/components/Navbar"
import HowItWorks from "@/app/components/HowItWorks"
import Footer from "@/app/components/Footer"
import Features from "@/app/components/Features"
import FAQ from "@/app/components/FAQ"

export default async function Home() {
  const user = await getUser()
  if (user) redirect("/dashboard")

  return (
    <main className="min-h-screen bg-neutral-950">
      <Navbar />
      <Hero />
      <Features />
      <FAQ />
      <Footer />
    </main>
  )
}