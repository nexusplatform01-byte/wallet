import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const accountNo = process.env.RELWORX_ACCOUNT_NO
    const apiKey = process.env.RELWORX_API_KEY

    console.log("[v0] Withdraw API - Account No:", accountNo ? "Present" : "Missing")
    console.log("[v0] Withdraw API - API Key:", apiKey ? "Present" : "Missing")

    if (!accountNo || !apiKey) {
      return NextResponse.json({ success: false, message: "Missing API credentials" }, { status: 500 })
    }

    const body = await request.json()
    const { msisdn, amount, description } = body

    console.log("[v0] Withdraw request data:", { msisdn, amount, description })

    if (!msisdn.startsWith("+")) {
      return NextResponse.json(
        { success: false, message: "Phone number must be in international format (e.g., +256701234567)" },
        { status: 400 },
      )
    }

    if (!amount || amount < 500) {
      return NextResponse.json({ success: false, message: "Amount must be at least 500 UGX" }, { status: 400 })
    }

    // Generate unique reference
    const reference = `WTH-${Date.now()}-${Math.random().toString(36).substring(7)}`

    const requestBody = {
      account_no: accountNo,
      reference,
      msisdn,
      currency: "UGX",
      amount: Number(amount),
      description: description || "Withdrawal from UGAVERT WALLET",
    }

    console.log("[v0] Sending request to Relworx:", requestBody)

    const response = await fetch("https://payments.relworx.com/api/mobile-money/send-payment", {
      method: "POST",
      headers: {
        Accept: "application/vnd.relworx.v2",
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    })

    const data = await response.json()
    console.log("[v0] Relworx response status:", response.status)
    console.log("[v0] Relworx response data:", data)

    if (response.status === 403 && data.error_code === "INVALID_IP") {
      return NextResponse.json(
        {
          success: false,
          message: "IP address not whitelisted. Please add your IP to Relworx account settings.",
          error_code: "INVALID_IP",
        },
        { status: 403 },
      )
    }

    if (data.success) {
      return NextResponse.json({
        success: true,
        message: data.message,
        internal_reference: data.internal_reference,
      })
    } else {
      return NextResponse.json(
        { success: false, message: data.message || "Failed to send payment" },
        { status: response.status },
      )
    }
  } catch (error) {
    console.error("[v0] Withdrawal error:", error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
