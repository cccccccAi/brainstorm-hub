'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MessageSquare,
  Lightbulb,
  ClipboardList,
  Pencil,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface Project {
  id: string;
  name: string;
  description: string;
  sessions: Array<{
    id: string;
    title: string;
    date: string;
    _count?: { decisions: number; collisions: number };
  }>;
  _count?: {
    sessions: number;
    topics: number;
    plans: number;
  };
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetch(`/api/projects/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setProject(d);
        setName(d.name);
        setDescription(d.description || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleSave() {
    const res = await fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProject((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditing(false);
    }
  }

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading...</p>;
  }

  if (!project) {
    return <p className="text-muted-foreground py-20 text-center">Project not found</p>;
  }

  const stats = [
    {
      label: 'Sessions',
      count: project._count?.sessions ?? 0,
      icon: MessageSquare,
      href: `/projects/${id}/sessions`,
    },
    {
      label: 'Topics',
      count: project._count?.topics ?? 0,
      icon: Lightbulb,
      href: `/projects/${id}/topics`,
    },
    {
      label: 'Plans',
      count: project._count?.plans ?? 0,
      icon: ClipboardList,
      href: `/projects/${id}/plans`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        {editing ? (
          <div className="flex-1 space-y-3">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-2xl font-bold"
            />
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>
                Save
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(false);
                  setName(project.name);
                  setDescription(project.description || '');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="mt-1 text-muted-foreground">{project.description}</p>
            )}
          </div>
        )}
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="mr-2 h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="rounded-lg bg-primary/10 p-3">
                  <s.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{s.count}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Sessions</h2>
          <Link href={`/projects/${id}/sessions`}>
            <Button variant="ghost" size="sm">
              View all
              <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        {(!project.sessions || project.sessions.length === 0) ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No sessions yet. Start your first brainstorm session!
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {project.sessions.slice(0, 5).map((s) => (
              <Link key={s.id} href={`/projects/${id}/sessions/${s.id}`}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardHeader className="py-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{s.title}</CardTitle>
                      <div className="flex items-center gap-2">
                        {(s._count?.decisions ?? 0) > 0 && (
                          <Badge className="bg-green-100 text-green-800">
                            {s._count?.decisions} decisions
                          </Badge>
                        )}
                        {(s._count?.collisions ?? 0) > 0 && (
                          <Badge className="bg-orange-100 text-orange-800">
                            {s._count?.collisions} collisions
                          </Badge>
                        )}
                        <CardDescription>
                          {format(new Date(s.date), 'MMM d, yyyy')}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
