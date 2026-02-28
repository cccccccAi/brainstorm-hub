'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Plus, ClipboardList } from 'lucide-react';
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

interface Plan {
  id: string;
  title: string;
  content: string;
  phase: string;
  _count?: { hypotheses: number; actionItems: number };
}

export default function PlansPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [phase, setPhase] = useState('draft');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, [id]);

  function fetchPlans() {
    fetch(`/api/projects/${id}/plans`)
      .then((r) => r.json())
      .then((d) => {
        setPlans(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  async function handleCreate() {
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await fetch(`/api/projects/${id}/plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), content, phase }),
      });
      if (res.ok) {
        setTitle('');
        setContent('');
        setPhase('draft');
        setOpen(false);
        fetchPlans();
      }
    } finally {
      setCreating(false);
    }
  }

  const phaseColor: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    review: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-purple-100 text-purple-800',
    archived: 'bg-gray-100 text-gray-600',
  };

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading plans...</p>;
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Plans</h1>
          <p className="text-muted-foreground">Manage action plans and hypotheses</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Plan</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Plan title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Phase</Label>
                <Select value={phase} onValueChange={setPhase}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="review">Review</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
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

      {plans.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16">
          <div className="text-center">
            <ClipboardList className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p className="mb-2 text-lg font-medium">No plans yet</p>
            <p className="mb-4 text-sm text-muted-foreground">
              Create your first plan to organize action items and hypotheses.
            </p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              New Plan
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {plans.map((p) => (
            <Link key={p.id} href={`/projects/${id}/plans/${p.id}`}>
              <Card className="cursor-pointer transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{p.title}</CardTitle>
                    <Badge className={phaseColor[p.phase] || 'bg-gray-100 text-gray-800'}>
                      {p.phase}
                    </Badge>
                  </div>
                  {p.content && (
                    <CardDescription className="line-clamp-2">
                      {p.content.slice(0, 150)}
                      {p.content.length > 150 ? '...' : ''}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Badge variant="secondary">
                      {p._count?.hypotheses ?? 0} hypotheses
                    </Badge>
                    <Badge variant="secondary">
                      {p._count?.actionItems ?? 0} action items
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
