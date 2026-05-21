import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await db.query.projects.findMany({
      where: eq(projects.userId, session.user.id),
      orderBy: [asc(projects.order)],
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { title, description, url, repoUrl, tags, featured } = body;

    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

    const existing = await db.query.projects.findMany({
      where: eq(projects.userId, session.user.id),
    });

    const [project] = await db.insert(projects).values({
      userId: session.user.id,
      title, description, url, repoUrl,
      tags: tags ?? [],
      featured: featured ?? false,
      order: existing.length,
    }).returning();

    return NextResponse.json(project);
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}