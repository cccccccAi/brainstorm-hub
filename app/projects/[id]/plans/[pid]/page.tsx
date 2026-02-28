'use client';

import { useState, useEffect, use } from 'react';
import {
  Pencil,
  Save,
  X,
  Plus,
  FlaskConical,
  ListChecks,
  CheckSquare,
  Square,
} from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { MarkdownEditor } from '@/components/markdown/editor';
import { MarkdownViewer } from '@/components/markdown/viewer';

interface Hypothesis {
  id: string;
  content: string;
  validation: string;
  successCriteria: string;
  status: string;
}

interface ActionItem {
  id: string;
  content: string;
  owner: string;
  dueDate: string | null;
  status: string;
}

interface Plan {
  id: string;
  title: string;
  content: string;
  phase: string;
  hypotheses: Hypothesis[];
  actionItems: ActionItem[];
}

export default function PlanDetailPage({
  params,
}: {
  params: Promise<{ id: string; pid: string }>;
}) {
  const { id, pid } = use(params);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPhase, setEditPhase] = useState('');

  // Hypothesis form
  const [showHypForm, setShowHypForm] = useState(false);
  const [hypContent, setHypContent] = useState('');
  const [hypMethod, setHypMethod] = useState('');
  const [hypCriteria, setHypCriteria] = useState('');

  // Action item form
  const [showActionForm, setShowActionForm] = useState(false);
  const [actionContent, setActionContent] = useState('');
  const [actionOwner, setActionOwner] = useState('');
  const [actionDue, setActionDue] = useState('');

  useEffect(() => {
    fetch(`/api/projects/${id}/plans/${pid}`)
      .then((r) => r.json())
      .then((d) => {
        setPlan(d);
        setEditTitle(d.title);
        setEditContent(d.content || '');
        setEditPhase(d.phase);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, pid]);

  async function savePlan() {
    const res = await fetch(`/api/projects/${id}/plans/${pid}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editTitle,
        content: editContent,
        phase: editPhase,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setPlan((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditing(false);
    }
  }

  async function addHypothesis() {
    if (!hypContent.trim()) return;
    const res = await fetch(`/api/projects/${id}/plans/${pid}/hypotheses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: hypContent.trim(),
        validation: hypMethod.trim(),
        successCriteria: hypCriteria.trim(),
      }),
    });
    if (res.ok) {
      const hyp = await res.json();
      setPlan((prev) =>
        prev ? { ...prev, hypotheses: [...prev.hypotheses, hyp] } : prev
      );
      setHypContent('');
      setHypMethod('');
      setHypCriteria('');
      setShowHypForm(false);
    }
  }

  async function addActionItem() {
    if (!actionContent.trim()) return;
    const res = await fetch(`/api/projects/${id}/plans/${pid}/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: actionContent.trim(),
        owner: actionOwner.trim(),
        dueDate: actionDue || null,
      }),
    });
    if (res.ok) {
      const item = await res.json();
      setPlan((prev) =>
        prev ? { ...prev, actionItems: [...prev.actionItems, item] } : prev
      );
      setActionContent('');
      setActionOwner('');
      setActionDue('');
      setShowActionForm(false);
    }
  }

  async function toggleActionItem(itemId: string, currentStatus: string) {
    const newStatus = currentStatus === 'done' ? 'todo' : 'done';
    const res = await fetch(
      `/api/projects/${id}/plans/${pid}/actions`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, status: newStatus }),
      }
    );
    if (res.ok) {
      setPlan((prev) =>
        prev
          ? {
              ...prev,
              actionItems: prev.actionItems.map((a) =>
                a.id === itemId ? { ...a, status: newStatus } : a
              ),
            }
          : prev
      );
    }
  }

  const phaseColor: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    review: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-purple-100 text-purple-800',
    archived: 'bg-gray-100 text-gray-600',
  };

  const hypStatusColor: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    testing: 'bg-yellow-100 text-yellow-800',
    validated: 'bg-green-100 text-green-800',
    invalidated: 'bg-red-100 text-red-800',
  };

  if (loading) {
    return <p className="text-muted-foreground py-20 text-center">Loading...</p>;
  }

  if (!plan) {
    return <p className="text-muted-foreground py-20 text-center">Plan not found</p>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        {editing ? (
          <div className="flex-1 space-y-3">
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="text-2xl font-bold"
            />
            <Select value={editPhase} onValueChange={setEditPhase}>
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
        ) : (
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{plan.title}</h1>
            <Badge className={phaseColor[plan.phase] || 'bg-gray-100 text-gray-800'}>
              {plan.phase}
            </Badge>
          </div>
        )}
        {editing ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={savePlan}>
              <Save className="mr-1 h-3.5 w-3.5" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(false);
                setEditTitle(plan.title);
                setEditContent(plan.content || '');
                setEditPhase(plan.phase);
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
          ) : plan.content ? (
            <MarkdownViewer content={plan.content} />
          ) : (
            <p className="text-muted-foreground italic">No content yet.</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Hypotheses */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <FlaskConical className="h-5 w-5" />
            Hypotheses
            <Badge variant="secondary">{plan.hypotheses.length}</Badge>
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHypForm(!showHypForm)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {showHypForm && (
          <Card className="mb-4">
            <CardContent className="space-y-3 pt-4">
              <div className="flex flex-col gap-1">
                <Label>Hypothesis</Label>
                <Textarea
                  placeholder="What do you believe to be true?"
                  value={hypContent}
                  onChange={(e) => setHypContent(e.target.value)}
                  rows={2}
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label>Validation Method</Label>
                <Input
                  placeholder="How will you test this?"
                  value={hypMethod}
                  onChange={(e) => setHypMethod(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <Label>Success Criteria</Label>
                <Input
                  placeholder="What constitutes success?"
                  value={hypCriteria}
                  onChange={(e) => setHypCriteria(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={addHypothesis} disabled={!hypContent.trim()}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowHypForm(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {plan.hypotheses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hypotheses yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-2 pr-4 font-medium">Hypothesis</th>
                  <th className="pb-2 pr-4 font-medium">Validation Method</th>
                  <th className="pb-2 pr-4 font-medium">Success Criteria</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {plan.hypotheses.map((h) => (
                  <tr key={h.id} className="border-b last:border-0">
                    <td className="py-2 pr-4">{h.content}</td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {h.validation || '-'}
                    </td>
                    <td className="py-2 pr-4 text-muted-foreground">
                      {h.successCriteria || '-'}
                    </td>
                    <td className="py-2">
                      <Badge
                        className={
                          hypStatusColor[h.status] || 'bg-gray-100 text-gray-800'
                        }
                      >
                        {h.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Separator />

      {/* Action Items */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ListChecks className="h-5 w-5" />
            Action Items
            <Badge variant="secondary">{plan.actionItems.length}</Badge>
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowActionForm(!showActionForm)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add
          </Button>
        </div>

        {showActionForm && (
          <Card className="mb-4">
            <CardContent className="space-y-3 pt-4">
              <div className="flex flex-col gap-1">
                <Label>Task</Label>
                <Input
                  placeholder="What needs to be done?"
                  value={actionContent}
                  onChange={(e) => setActionContent(e.target.value)}
                />
              </div>
              <div className="flex gap-4">
                <div className="flex flex-1 flex-col gap-1">
                  <Label>Owner</Label>
                  <Input
                    placeholder="Assignee"
                    value={actionOwner}
                    onChange={(e) => setActionOwner(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={actionDue}
                    onChange={(e) => setActionDue(e.target.value)}
                    className="w-40"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={addActionItem}
                  disabled={!actionContent.trim()}
                >
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowActionForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {plan.actionItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No action items yet.</p>
        ) : (
          <div className="space-y-2">
            {plan.actionItems.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-3 rounded-md border p-3"
              >
                <button
                  onClick={() => toggleActionItem(a.id, a.status)}
                  className="shrink-0"
                >
                  {a.status === 'done' ? (
                    <CheckSquare className="h-5 w-5 text-green-600" />
                  ) : (
                    <Square className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
                <div className="flex-1">
                  <p
                    className={
                      a.status === 'done'
                        ? 'line-through text-muted-foreground'
                        : ''
                    }
                  >
                    {a.content}
                  </p>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    {a.owner && <span>Owner: {a.owner}</span>}
                    {a.dueDate && (
                      <span>Due: {new Date(a.dueDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
