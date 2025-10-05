"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { BalanceCard } from "@/components/balance-card"
import { TransactionHistory } from "@/components/transaction-history"
import { DepositForm } from "@/components/deposit-form"
import { WithdrawForm } from "@/components/withdraw-form"
import { ChangePasswordForm } from "@/components/change-password-form"
import { ArrowDownLeft, ArrowUpRight, History, LogOut, Settings, AlertTriangle } from "lucide-react"
import Image from "next/image"

export function WalletDashboard() {
  const [balance, setBalance] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [ipError, setIpError] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchBalance()
  }, [])

  const fetchBalance = async () => {
    setIsLoading(true)
    setIpError(null)
    try {
      const response = await fetch("/api/wallet/balance")
      const data = await response.json()

      if (data.error_code === "INVALID_IP") {
        setIpError(data.error_details || "Your IP address is not whitelisted in Relworx")
        setDemoMode(true)
        setBalance(125000) // Demo balance
      } else if (data.success) {
        setBalance(data.balance)
        setDemoMode(false)
      } else {
        console.error("[v0] Failed to fetch balance:", data.message)
      }
    } catch (error) {
      console.error("[v0] Error fetching balance:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      window.location.href = "/login"
    } catch (error) {
      console.error("[v0] Error logging out:", error)
    }
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16">
              <Image src="/logo.jpg" alt="UGAVERT WALLET Logo" fill className="object-contain" priority />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                UGAVERT WALLET
              </h1>
              <p className="text-muted-foreground text-lg">Manage your mobile money transactions seamlessly</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2 bg-transparent">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      {ipError && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>IP Address Not Whitelisted</AlertTitle>
          <AlertDescription className="mt-2">
            <p className="mb-2">{ipError}</p>
            <p className="text-sm">
              <strong>To fix this:</strong>
            </p>
            <ol className="list-decimal list-inside text-sm mt-1 space-y-1">
              <li>Log in to your Relworx account at payments.relworx.com</li>
              <li>Go to Settings → API Settings → IP Whitelist</li>
              <li>Add your current IP address to the whitelist</li>
              <li>Refresh this page after adding the IP</li>
            </ol>
            <p className="text-sm mt-2 font-semibold">Demo mode is active with sample data.</p>
          </AlertDescription>
        </Alert>
      )}

      {/* Balance Card */}
      <BalanceCard balance={balance} isLoading={isLoading} onRefresh={fetchBalance} />

      {/* Main Content */}
      <Tabs defaultValue="transactions" className="mt-8">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl">
          <TabsTrigger value="transactions" className="gap-2">
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </TabsTrigger>
          <TabsTrigger value="deposit" className="gap-2" disabled={demoMode}>
            <ArrowDownLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Deposit</span>
          </TabsTrigger>
          <TabsTrigger value="withdraw" className="gap-2" disabled={demoMode}>
            <ArrowUpRight className="h-4 w-4" />
            <span className="hidden sm:inline">Withdraw</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-6">
          <TransactionHistory onTransactionComplete={fetchBalance} demoMode={demoMode} />
        </TabsContent>

        <TabsContent value="deposit" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownLeft className="h-5 w-5 text-primary" />
                Request Payment (Deposit)
              </CardTitle>
              <CardDescription>Request payment from a mobile money account to deposit funds</CardDescription>
            </CardHeader>
            <CardContent>
              <DepositForm onSuccess={fetchBalance} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdraw" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-secondary" />
                Send Payment (Withdraw)
              </CardTitle>
              <CardDescription>Send payment to a mobile money account to withdraw funds</CardDescription>
            </CardHeader>
            <CardContent>
              <WithdrawForm onSuccess={fetchBalance} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <ChangePasswordForm />
        </TabsContent>
      </Tabs>
    </div>
  )
}
