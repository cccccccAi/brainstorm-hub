import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q");

  if (!q || q.trim().length === 0) {
    return NextResponse.json(
      { error: "Search query is required" },
      { status: 400 }
    );
  }

  try {
    const sessions = await prisma.session.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
        ],
      },
      include: { project: { select: { id: true, name: true } } },
    });

    const topics = await prisma.topic.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
        ],
      },
      include: { project: { select: { id: true, name: true } } },
    });

    const plans = await prisma.plan.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { content: { contains: q } },
        ],
      },
      include: { project: { select: { id: true, name: true } } },
    });

    const decisions = await prisma.decision.findMany({
      where: { content: { contains: q } },
      include: {
        session: {
          select: { id: true, title: true, projectId: true, project: { select: { name: true } } },
        },
      },
    });

    const collisions = await prisma.collision.findMany({
      where: { content: { contains: q } },
      include: {
        session: {
          select: { id: true, title: true, projectId: true, project: { select: { name: true } } },
        },
      },
    });

    const results = [
      ...sessions.map((s) => ({
        type: "session" as const,
        id: s.id,
        title: s.title,
        content: s.content.substring(0, 200),
        projectId: s.project.id,
        projectName: s.project.name,
        date: s.date,
      })),
      ...topics.map((t) => ({
        type: "topic" as const,
        id: t.id,
        title: t.title,
        content: t.content.substring(0, 200),
        projectId: t.project.id,
        projectName: t.project.name,
        date: t.createdAt,
      })),
      ...plans.map((p) => ({
        type: "plan" as const,
        id: p.id,
        title: p.title,
        content: p.content.substring(0, 200),
        projectId: p.project.id,
        projectName: p.project.name,
        date: p.createdAt,
      })),
      ...decisions.map((d) => ({
        type: "decision" as const,
        id: d.id,
        title: `Decision in ${d.session.title}`,
        content: d.content.substring(0, 200),
        projectId: d.session.projectId,
        projectName: d.session.project.name,
        parentId: d.session.id,
        date: d.createdAt,
      })),
      ...collisions.map((c) => ({
        type: "collision" as const,
        id: c.id,
        title: `Collision in ${c.session.title}`,
        content: c.content.substring(0, 200),
        projectId: c.session.projectId,
        projectName: c.session.project.name,
        parentId: c.session.id,
        date: c.createdAt,
      })),
    ];

    results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
