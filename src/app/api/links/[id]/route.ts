import { db } from "@/db";
import { links } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const { title, url, icon, isActive } = body;

    const [updated] = await db
      .update(links)
      .set({ title, url, icon, isActive })
      .where(and(eq(links.id, id), eq(links.userId, session.user.id)))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/links/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    await db.delete(links).where(
      and(eq(links.id, id), eq(links.userId, session.user.id))
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/links/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}