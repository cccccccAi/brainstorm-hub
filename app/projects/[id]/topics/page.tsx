'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Plus, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MarkdownEditor } from '@/components/markdown/editor';

interface Topic {
  id: string;
  title: string;
  content: string;
  status: string;
  _count?: { sessions: number };
}

export default function TopicsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState('open');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, [id]);

  function fetchTopics() {
    fetch(`/api/projects/${id}/topics`)
      .then((r) => r.json())
      .then((d) => {
        setTopics(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  async function handleCreate() {
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch(`/api/projects/${id}/topics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content, status }),
      });
      if (res.ok) {
        setTitle('');
        setContent('');
        setStatus('open');
        setOpen(false);
        fetchTopics();
      }
    } finally {
      setCreating(false);
    }
  }

  const statusColor: Record<string, string> = {
    open: 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
  };

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading topics...</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Topics</h1>
          <p className="text-muted-foreground">Track discussion topics</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Topic
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Topic</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Topic title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Content</Label>
                <MarkdownEditor value={content} onChange={setContent} height={250} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={creating || !title.trim()}>
                {creating ? 'Creating...' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {topics.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <div className="text-center">
            <Lightbulb className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-2 text-lg font-medium">No topics yet</p>
            <p className="mb-4 text-sm text-muted-foreground">
              Create a topic to track a discussion point.
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Topic
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <Link key={t.id} href={`/projects/${id}/topics/${t.id}`}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{t.title}</CardTitle>
                    <Badge className={statusColor[t.status] || 'bg-gray-100 text-gray-800'}>
                      {t.status}
                    </Badge>
                  </div>
                  {t.content && (
                    <CardDescription className="line-clamp-3">
                      {t.content.slice(0, 120)}
                      {t.content.length > 120 ? '...' : ''}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <Badge variant="secondary">
                    {t._count?.sessions ?? 0} linked sessions
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
