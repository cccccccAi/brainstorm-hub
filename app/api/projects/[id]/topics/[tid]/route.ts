import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const { tid } = await params;
  try {
    const topic = await prisma.topic.findUnique({
      where: { id: tid },
      include: {
        sessions: {
          include: { session: { select: { id: true, title: true, date: true } } },
        },
        plans: {
          include: { plan: { select: { id: true, title: true, phase: true } } },
        },
      },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(topic);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch topic" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const { tid } = await params;
  try {
    const body = await request.json();
    const { title, content, status } = body;

    const topic = await prisma.topic.update({
      where: { id: tid },
      data: { title, content, status },
    });

    return NextResponse.json(topic);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update topic" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const { tid } = await params;
  try {
    await prisma.topic.delete({ where: { id: tid } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete topic" },
      { status: 500 }
    );
  }
}
