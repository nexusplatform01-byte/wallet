import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { WalletDashboard } from "@/components/wallet-dashboard"

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const isAuthenticated = cookieStore.get("auth")?.value === "true"

  console.log("[v0] Dashboard page - isAuthenticated:", isAuthenticated)

  if (!isAuthenticated) {
    console.log("[v0] Not authenticated, redirecting to login")
    redirect("/login")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <WalletDashboard />
    </main>
  )
}
