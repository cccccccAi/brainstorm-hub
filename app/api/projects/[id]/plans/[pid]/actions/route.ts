import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    const actions = await prisma.actionItem.findMany({
      where: { planId: pid },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(actions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch action items" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    const body = await request.json();
    const { content, owner, dueDate, status } = body;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const action = await prisma.actionItem.create({
      data: {
        content,
        owner,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        status,
        planId: pid,
      },
    });

    return NextResponse.json(action, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create action item" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, content, owner, dueDate } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Action item id is required" },
        { status: 400 }
      );
    }

    const action = await prisma.actionItem.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(content !== undefined && { content }),
        ...(owner !== undefined && { owner }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
    });

    return NextResponse.json(action);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update action item" },
      { status: 500 }
    );
  }
}
