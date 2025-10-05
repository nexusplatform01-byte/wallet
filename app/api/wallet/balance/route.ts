import { NextResponse } from "next/server"

export async function GET() {
  try {
    const accountNo = process.env.RELWORX_ACCOUNT_NO
    const apiKey = process.env.RELWORX_API_KEY

    console.log("[v0] Balance API - Account No:", accountNo ? "Present" : "Missing")
    console.log("[v0] Balance API - API Key:", apiKey ? "Present" : "Missing")

    if (!accountNo || !apiKey) {
      return NextResponse.json({ success: false, message: "Missing API credentials" }, { status: 500 })
    }

    const url = `https://payments.relworx.com/api/mobile-money/check-wallet-balance?account_no=${accountNo}&currency=UGX`

    console.log("[v0] Fetching balance from:", url)

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/vnd.relworx.v2",
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
    })

    const data = await response.json()

    console.log("[v0] Relworx balance response status:", response.status)
    console.log("[v0] Relworx balance response data:", data)

    if (!response.ok) {
      if (data.error_code === "INVALID_IP") {
        return NextResponse.json(
          {
            success: false,
            message: "IP not whitelisted. Please add your IP address to Relworx account settings.",
            error_code: "INVALID_IP",
            error_details: data.message,
          },
          { status: 403 },
        )
      }
      return NextResponse.json(
        {
          success: false,
          message: data.message || "Failed to fetch balance",
        },
        { status: response.status },
      )
    }

    if (data.success) {
      return NextResponse.json({
        success: true,
        balance: data.balance,
      })
    } else {
      return NextResponse.json({ success: false, message: "Failed to fetch balance" }, { status: 400 })
    }
  } catch (error) {
    console.error("[v0] Balance check error:", error)
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
