import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Check if username is available
export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get("username");
  if (!username) return NextResponse.json({ available: false });

  // Validate format
  const valid = /^[a-zA-Z0-9_-]{3,20}$/.test(username);
  if (!valid) return NextResponse.json({ available: false, error: "3-20 chars, letters, numbers, _ and - only" });

  const existing = await db.query.users.findFirst({
    where: eq(users.username, username.toLowerCase()),
  });

  return NextResponse.json({ available: !existing });
}

// Save onboarding data
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { username, headline, bio, location, website } = body;

    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    // Check username taken
    const existing = await db.query.users.findFirst({
      where: eq(users.username, username.toLowerCase()),
    });

    if (existing && existing.id !== session.user.id) {
      return NextResponse.json({ error: "Username already taken" }, { status: 409 });
    }

    await db.update(users).set({
      username: username.toLowerCase(),
      headline,
      bio,
      location,
      website,
      onboardingDone: true,
      updatedAt: new Date(),
    }).where(eq(users.id, session.user.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/profile/onboarding error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}