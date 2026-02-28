import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        decisions: { orderBy: { createdAt: "asc" } },
        collisions: { orderBy: { createdAt: "asc" } },
        topics: {
          include: { topic: true },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch session" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    const body = await request.json();
    const { title, content, summary } = body;

    const session = await prisma.session.update({
      where: { id: sid },
      data: { title, content, summary },
    });

    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update session" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    await prisma.session.delete({ where: { id: sid } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete session" },
      { status: 500 }
    );
  }
}
