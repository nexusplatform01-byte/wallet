"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw, TrendingUp } from "lucide-react"

interface BalanceCardProps {
  balance: number | null
  isLoading: boolean
  onRefresh: () => void
}

export function BalanceCard({ balance, isLoading, onRefresh }: BalanceCardProps) {
  return (
    <Card className="relative overflow-hidden border-2">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent opacity-10" />

      <CardContent className="relative p-8">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Available Balance</p>
            <div className="flex items-baseline gap-2">
              {isLoading ? (
                <div className="h-12 w-48 bg-muted animate-pulse rounded-lg" />
              ) : (
                <>
                  <h2 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                    {balance !== null ? balance.toLocaleString("en-UG") : "0"}
                  </h2>
                  <span className="text-2xl font-semibold text-muted-foreground">UGX</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4 text-accent" />
              <span>Real-time balance via Relworx</span>
            </div>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={onRefresh}
            disabled={isLoading}
            className="shrink-0 bg-transparent"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
