import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

async function getStoredPassword() {
  const cookieStore = await cookies()
  const storedPassword = cookieStore.get("admin_password")?.value
  return storedPassword || "LISAMYDAUGHTER"
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const isAuthenticated = cookieStore.get("auth")?.value === "true"

    if (!isAuthenticated) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ success: false, error: "New password must be at least 6 characters" }, { status: 400 })
    }

    const adminPassword = await getStoredPassword()

    if (currentPassword !== adminPassword) {
      return NextResponse.json({ success: false, error: "Current password is incorrect" }, { status: 401 })
    }

    cookieStore.set("admin_password", newPassword, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    })

    return NextResponse.json({ success: true, message: "Password changed successfully" })
  } catch (error) {
    console.error("[v0] Change password error:", error)
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 })
  }
}
