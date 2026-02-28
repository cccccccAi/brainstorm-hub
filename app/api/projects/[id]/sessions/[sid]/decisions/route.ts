import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sid: string }> }
) {
  const { sid } = await params;
  try {
    const decisions = await prisma.decision.findMany({
      where: { sessionId: sid },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(decisions);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch decisions" },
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
    const { content, rationale } = body;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const decision = await prisma.decision.create({
      data: { content, rationale, sessionId: sid },
    });

    return NextResponse.json(decision, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create decision" },
      { status: 500 }
    );
  }
}
