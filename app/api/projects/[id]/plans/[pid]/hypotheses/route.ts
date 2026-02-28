import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; pid: string }> }
) {
  const { pid } = await params;
  try {
    const hypotheses = await prisma.hypothesis.findMany({
      where: { planId: pid },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(hypotheses);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch hypotheses" },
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
    const { content, validation, successCriteria, status } = body;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const hypothesis = await prisma.hypothesis.create({
      data: { content, validation, successCriteria, status, planId: pid },
    });

    return NextResponse.json(hypothesis, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create hypothesis" },
      { status: 500 }
    );
  }
}
