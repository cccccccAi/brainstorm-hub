import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    const collisions = await prisma.collision.findMany({
      where: { sessionId: sid },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(collisions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch collisions" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    const body = await request.json();
    const { content, resolution } = body;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const collision = await prisma.collision.create({
      data: { content, resolution, sessionId: sid },
    });

    return NextResponse.json(collision, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create collision" },
      { status: 500 }
    );
  }
}
