import type { Prisma } from "@prisma/client";

// Project with counts
export type ProjectWithCounts = Prisma.ProjectGetPayload<{
  include: {
    _count: {
      select: { sessions: true; topics: true; plans: true };
    };
  };
}>;

// Session with relations
export type SessionWithRelations = Prisma.SessionGetPayload<{
  include: {
    decisions: true;
    collisions: true;
    topics: { include: { topic: true } };
  };
}>;

// Topic with relations
export type TopicWithRelations = Prisma.TopicGetPayload<{
  include: {
    sessions: { include: { session: true } };
    plans: { include: { plan: true } };
  };
}>;

// Plan with relations
export type PlanWithRelations = Prisma.PlanGetPayload<{
  include: {
    hypotheses: true;
    actionItems: true;
    topics: { include: { topic: true } };
  };
}>;

// Search result type
export type SearchResult = {
  type: "session" | "topic" | "plan" | "decision" | "collision";
  id: string;
  title: string;
  content: string;
  projectId: string;
  projectName: string;
  date: string;
  highlight?: string;
};
