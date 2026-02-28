'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Plus, CheckCircle, AlertTriangle, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MarkdownEditor } from '@/components/markdown/editor';
import { MarkdownViewer } from '@/components/markdown/viewer';
import { format } from 'date-fns';

interface Decision {
  id: string;
  content: string;
  rationale: string;
}

interface Collision {
  id: string;
  content: string;
  resolution: string;
}

interface Session {
  id: string;
  title: string;
  date: string;
  content: string;
  decisions: Decision[];
  collisions: Collision[];
}

export default function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string; sid: string }>;
}) {
  const { id, sid } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editTitle, setEditTitle] = useState('');

  // Decision form
  const [showDecisionForm, setShowDecisionForm] = useState(false);
  const [decisionContent, setDecisionContent] = useState('');
  const [decisionRationale, setDecisionRationale] = useState('');

  // Collision form
  const [showCollisionForm, setShowCollisionForm] = useState(false);
  const [collisionContent, setCollisionContent] = useState('');
  const [collisionResolution, setCollisionResolution] = useState('');

  useEffect(() => {
    fetch(`/api/projects/${id}/sessions/${sid}`)
      .then((r) => r.json())
      .then((d) => {
        setSession(d);
        setEditContent(d.content || '');
        setEditTitle(d.title || '');
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, sid]);

  async function saveSession() {
    const res = await fetch(`/api/projects/${id}/sessions/${sid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });
    if (res.ok) {
      const updated = await res.json();
      setSession((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditing(false);
    }
  }

  async function addDecision() {
    if (!decisionContent.trim()) return;
    const res = await fetch(`/api/projects/${id}/sessions/${sid}/decisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: decisionContent.trim(),
        rationale: decisionRationale.trim(),
      }),
    });
    if (res.ok) {
      const decision = await res.json();
      setSession((prev) =>
        prev ? { ...prev, decisions: [...prev.decisions, decision] } : prev
      );
      setDecisionContent('');
      setDecisionRationale('');
      setShowDecisionForm(false);
    }
  }

  async function addCollision() {
    if (!collisionContent.trim()) return;
    const res = await fetch(`/api/projects/${id}/sessions/${sid}/collisions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: collisionContent.trim(),
        resolution: collisionResolution.trim(),
      }),
    });
    if (res.ok) {
      const collision = await res.json();
      setSession((prev) =>
        prev ? { ...prev, collisions: [...prev.collisions, collision] } : prev
      );
      setCollisionContent('');
      setCollisionResolution('');
      setShowCollisionForm(false);
    }
  }

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading...</p>;
  }

  if (!session) {
    return <p className="text-muted-foreground py-20 text-center">Session not found</p>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        {editing ? (
          <div className="flex-1 space-y-2">
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-2xl font-bold"
            />
          </div>
        ) : (
          <div>
            <h1 className="text-2xl font-bold">{session.title}</h1>
            <p className="text-muted-foreground">
              {format(new Date(session.date), 'MMMM d, yyyy')}
            </p>
          </div>
        )}
        {editing ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={saveSession}>
              <Save className="mr-1 h-3.5 w-3.5" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(false);
                setEditContent(session.content || '');
                setEditTitle(session.title);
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

      {/* Content */}
      <Card>
        <CardContent className="pt-6">
          {editing ? (
            <MarkdownEditor value={editContent} onChange={setEditContent} />
          ) : session.content ? (
            <MarkdownViewer content={session.content} />
          ) : (
            <p className="text-muted-foreground italic">No content yet.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Decisions */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Decisions
              <Badge className="bg-green-100 text-green-800">
                {session.decisions.length}
              </Badge>
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDecisionForm(!showDecisionForm)}
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add
            </Button>
          </div>

          {showDecisionForm && (
            <Card className="mb-3 border-green-200">
              <CardContent className="space-y-3 pt-4">
                <div className="flex flex-col gap-1">
                  <Label>Decision</Label>
                  <Textarea
                    placeholder="What was decided?"
                    value={decisionContent}
                    onChange={(e) => setDecisionContent(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Rationale</Label>
                  <Textarea
                    placeholder="Why was this decided?"
                    value={decisionRationale}
                    onChange={(e) => setDecisionRationale(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addDecision} disabled={!decisionContent.trim()}>
                    Save Decision
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowDecisionForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {session.decisions.length === 0 && !showDecisionForm ? (
            <p className="text-sm text-muted-foreground">No decisions recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {session.decisions.map((d) => (
                <Card key={d.id} className="border-green-100">
                  <CardContent className="pt-4">
                    <p className="font-medium">{d.content}</p>
                    {d.rationale && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {d.rationale}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Collisions */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Collisions
              <Badge className="bg-orange-100 text-orange-800">
                {session.collisions.length}
              </Badge>
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCollisionForm(!showCollisionForm)}
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Add
            </Button>
          </div>

          {showCollisionForm && (
            <Card className="mb-3 border-orange-200">
              <CardContent className="space-y-3 pt-4">
                <div className="flex flex-col gap-1">
                  <Label>Collision</Label>
                  <Textarea
                    placeholder="What conflict or collision was identified?"
                    value={collisionContent}
                    onChange={(e) => setCollisionContent(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Resolution</Label>
                  <Textarea
                    placeholder="How was it resolved (if resolved)?"
                    value={collisionResolution}
                    onChange={(e) => setCollisionResolution(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addCollision} disabled={!collisionContent.trim()}>
                    Save Collision
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setShowCollisionForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {session.collisions.length === 0 && !showCollisionForm ? (
            <p className="text-sm text-muted-foreground">No collisions recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {session.collisions.map((c) => (
                <Card key={c.id} className="border-orange-100">
                  <CardContent className="pt-4">
                    <p className="font-medium">{c.content}</p>
                    {c.resolution && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {c.resolution}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
