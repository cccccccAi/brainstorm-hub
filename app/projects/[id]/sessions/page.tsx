'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Plus, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface Session {
  id: string;
  title: string;
  date: string;
  _count?: { decisions: number; collisions: number };
}

export default function SessionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/projects/${id}/sessions`)
      .then((r) => r.json())
      .then((d) => {
        setSessions(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading sessions...</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sessions</h1>
          <p className="text-muted-foreground">Brainstorm session timeline</p>
        </div>
        <Link href={`/projects/${id}/sessions/new`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Session
          </Button>
        </Link>
      </div>

      {sessions.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <div className="text-center">
            <MessageSquare className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-2 text-lg font-medium">No sessions yet</p>
            <p className="mb-4 text-sm text-muted-foreground">
              Create your first brainstorm session.
            </p>
            <Link href={`/projects/${id}/sessions/new`}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Session
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="relative space-y-4 pl-6">
          <div className="absolute left-2 top-0 bottom-0 w-px bg-border" />
          {sessions.map((s) => (
            <Link key={s.id} href={`/projects/${id}/sessions/${s.id}`}>
              <div className="relative">
                <div className="absolute -left-[18px] top-4 h-3 w-3 rounded-full border-2 border-primary bg-background" />
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{s.title}</CardTitle>
                      <CardDescription>
                        {format(new Date(s.date), 'MMM d, yyyy')}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Badge className="bg-green-100 text-green-800">
                        {s._count?.decisions ?? 0} decisions
                      </Badge>
                      <Badge className="bg-orange-100 text-orange-800">
                        {s._count?.collisions ?? 0} collisions
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
