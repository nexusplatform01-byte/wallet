"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface WithdrawFormProps {
  onSuccess?: () => void
}

export function WithdrawForm({ onSuccess }: WithdrawFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    msisdn: "",
    amount: "",
    description: "",
  })
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    console.log("[v0] Withdraw form submitted:", formData)

    if (!formData.msisdn.startsWith("+")) {
      toast({
        title: "Invalid Phone Number",
        description: "Phone number must start with + (e.g., +256701234567)",
        variant: "destructive",
      })
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          msisdn: formData.msisdn,
          amount: Number.parseFloat(formData.amount),
          description: formData.description,
        }),
      })

      const data = await response.json()
      console.log("[v0] Withdraw response:", data)

      if (data.success) {
        toast({
          title: "Withdrawal Initiated",
          description: "Payment is being sent to the recipient.",
        })
        setFormData({ msisdn: "", amount: "", description: "" })
        onSuccess?.()
      } else {
        const errorMessage =
          data.error_code === "INVALID_IP"
            ? "IP address not whitelisted. Please contact support to whitelist your IP in Relworx settings."
            : data.message || "Failed to initiate withdrawal"

        toast({
          title: "Withdrawal Failed",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Withdrawal error:", error)
      toast({
        title: "Error",
        description: "An error occurred while processing your request",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="withdraw-phone">Recipient Phone Number</Label>
        <Input
          id="withdraw-phone"
          type="tel"
          placeholder="+256701234567"
          value={formData.msisdn}
          onChange={(e) => setFormData({ ...formData, msisdn: e.target.value })}
          required
        />
        <p className="text-xs text-muted-foreground">
          Enter the mobile money number to send payment to (must start with +)
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="withdraw-amount">Amount (UGX)</Label>
        <Input
          id="withdraw-amount"
          type="number"
          placeholder="10000"
          min="500"
          step="100"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="withdraw-description">Description (Optional)</Label>
        <Textarea
          id="withdraw-description"
          placeholder="Payment for..."
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          "Send Payment"
        )}
      </Button>
    </form>
  )
}
