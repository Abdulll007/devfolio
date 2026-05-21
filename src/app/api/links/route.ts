import { db } from "@/db";
import { links } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await db.query.links.findMany({
      where: eq(links.userId, session.user.id),
      orderBy: [asc(links.order)],
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/links error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { title, url, icon } = body;

    if (!title || !url) return NextResponse.json({ error: "Title and URL required" }, { status: 400 });

    // Get next order value
    const existing = await db.query.links.findMany({
      where: eq(links.userId, session.user.id),
    });

    const [link] = await db.insert(links).values({
      userId: session.user.id,
      title, url,
      icon: icon ?? "🔗",
      order: existing.length,
    }).returning();

    return NextResponse.json(link);
  } catch (error) {
    console.error("POST /api/links error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Reorder links (drag and drop)
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { orderedIds } = await req.json();

    await Promise.all(
      orderedIds.map((id: string, index: number) =>
        db.update(links).set({ order: index }).where(eq(links.id, id))
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/links error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}