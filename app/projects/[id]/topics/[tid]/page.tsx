'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Pencil, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MarkdownEditor } from '@/components/markdown/editor';
import { MarkdownViewer } from '@/components/markdown/viewer';
import { format } from 'date-fns';

interface Topic {
  id: string;
  title: string;
  content: string;
  status: string;
  sessions: Array<{ id: string; title: string; date: string }>;
  plans: Array<{ id: string; title: string }>;
}

export default function TopicDetailPage({
  params,
}: {
  params: Promise<{ id: string; tid: string }>;
}) {
  const { id, tid } = use(params);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    fetch(`/api/projects/${id}/topics/${tid}`)
      .then((r) => r.json())
      .then((d) => {
        setTopic(d);
        setEditTitle(d.title);
        setEditContent(d.content || '');
        setEditStatus(d.status);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, tid]);

  async function handleSave() {
    const res = await fetch(`/api/projects/${id}/topics/${tid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editTitle,
        content: editContent,
        status: editStatus,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setTopic((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditing(false);
    }
  }

  const statusColor: Record<string, string> = {
    open: 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
  };

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading...</p>;
  }

  if (!topic) {
    return <p className="text-muted-foreground py-20 text-center">Topic not found</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        {editing ? (
          <div className="flex-1 space-y-3">
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-2xl font-bold"
            />
            <Select value={editStatus} onValueChange={setEditStatus}>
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
        ) : (
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{topic.title}</h1>
            <Badge className={statusColor[topic.status] || 'bg-gray-100 text-gray-800'}>
              {topic.status}
            </Badge>
          </div>
        )}
        {editing ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSave}>
              <Save className="mr-1 h-3.5 w-3.5" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(false);
                setEditTitle(topic.title);
                setEditContent(topic.content || '');
                setEditStatus(topic.status);
              }}
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            <Pencil className="mr-1 h-3.5 w-3.5" />
            Edit
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          {editing ? (
            <MarkdownEditor value={editContent} onChange={setEditContent} />
          ) : topic.content ? (
            <MarkdownViewer content={topic.content} />
          ) : (
            <p className="text-muted-foreground italic">No content yet.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold">Linked Sessions</h2>
          {(!topic.sessions || topic.sessions.length === 0) ? (
            <p className="text-sm text-muted-foreground">No linked sessions.</p>
          ) : (
            <div className="space-y-2">
              {topic.sessions.map((s) => (
                <Link key={s.id} href={`/projects/${id}/sessions/${s.id}`}>
                  <Card className="cursor-pointer transition-shadow hover:shadow-md">
                    <CardHeader className="py-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">{s.title}</CardTitle>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(s.date), 'MMM d, yyyy')}
                        </span>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold">Linked Plans</h2>
          {(!topic.plans || topic.plans.length === 0) ? (
            <p className="text-sm text-muted-foreground">No linked plans.</p>
          ) : (
            <div className="space-y-2">
              {topic.plans.map((p) => (
                <Link key={p.id} href={`/projects/${id}/plans/${p.id}`}>
                  <Card className="cursor-pointer transition-shadow hover:shadow-md">
                    <CardHeader className="py-3">
                      <CardTitle className="text-sm">{p.title}</CardTitle>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
