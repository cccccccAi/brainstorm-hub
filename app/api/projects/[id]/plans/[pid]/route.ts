import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    const plan = await prisma.plan.findUnique({
      where: { id: pid },
      include: {
        hypotheses: { orderBy: { createdAt: "asc" } },
        actionItems: { orderBy: { createdAt: "asc" } },
        topics: {
          include: { topic: { select: { id: true, title: true, status: true } } },
        },
      },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch plan" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    const body = await request.json();
    const { title, content, phase } = body;

    const plan = await prisma.plan.update({
      where: { id: pid },
      data: { title, content, phase },
    });

    return NextResponse.json(plan);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update plan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    await prisma.plan.delete({ where: { id: pid } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete plan" },
      { status: 500 }
    );
  }
}
