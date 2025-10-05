import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

async function getStoredPassword() {
  const cookieStore = await cookies()
  const storedPassword = cookieStore.get("admin_password")?.value
  return storedPassword || "LISAMYDAUGHTER"
}

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()
    console.log("[v0] Login attempt received")

    const adminPassword = await getStoredPassword()
    console.log("[v0] Checking password against stored value")

    if (password === adminPassword) {
      console.log("[v0] Password correct, setting auth cookie")
      const cookieStore = await cookies()
      cookieStore.set("auth", "true", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: "/",
      })

      return NextResponse.json({ success: true })
    }

    console.log("[v0] Password incorrect")
    return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 })
  } catch (error) {
    console.error("[v0] Login error:", error)
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 })
  }
}
