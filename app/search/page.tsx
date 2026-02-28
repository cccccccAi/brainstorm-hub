'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

interface SearchResult {
  type: 'session' | 'topic' | 'plan' | 'decision' | 'collision';
  id: string;
  title: string;
  content: string;
  projectId: string;
  projectName: string;
  parentId?: string;
}

const typeConfig: Record<
  string,
  { label: string; color: string; buildHref: (r: SearchResult) => string }
> = {
  session: {
    label: 'Session',
    color: 'bg-blue-100 text-blue-800',
    buildHref: (r) => `/projects/${r.projectId}/sessions/${r.id}`,
  },
  topic: {
    label: 'Topic',
    color: 'bg-purple-100 text-purple-800',
    buildHref: (r) => `/projects/${r.projectId}/topics/${r.id}`,
  },
  plan: {
    label: 'Plan',
    color: 'bg-indigo-100 text-indigo-800',
    buildHref: (r) => `/projects/${r.projectId}/plans/${r.id}`,
  },
  decision: {
    label: 'Decision',
    color: 'bg-green-100 text-green-800',
    buildHref: (r) =>
      `/projects/${r.projectId}/sessions/${r.parentId}`,
  },
  collision: {
    label: 'Collision',
    color: 'bg-orange-100 text-orange-800',
    buildHref: (r) =>
      `/projects/${r.projectId}/sessions/${r.parentId}`,
  },
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-muted-foreground">Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      doSearch(initialQuery);
    }
  }, [initialQuery]);

  function doSearch(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    fetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
      .then((r) => r.json())
      .then((d) => {
        setResults(d);
        setLoading(false);
      })
      .catch(() => {
        setResults([]);
        setLoading(false);
      });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      doSearch(query.trim());
    }
  }

  // Group results by type
  const grouped = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.type]) acc[r.type] = [];
    acc[r.type].push(r);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Search</h1>

      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search sessions, topics, plans, decisions, collisions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
            autoFocus
          />
        </div>
      </form>

      {loading && (
        <p className="text-muted-foreground text-center">Searching...</p>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="py-12 text-center">
          <Search className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <p className="text-lg font-medium">No results found</p>
          <p className="text-sm text-muted-foreground">
            Try different keywords or check your spelling.
          </p>
        </div>
      )}

      {!loading &&
        Object.entries(grouped).map(([type, items]) => {
          const config = typeConfig[type];
          if (!config) return null;
          return (
            <div key={type}>
              <h2 className="mb-2 text-sm font-medium text-muted-foreground uppercase tracking-wider">
                {config.label}s ({items.length})
              </h2>
              <div className="space-y-2">
                {items.map((r) => (
                  <Link key={`${r.type}-${r.id}`} href={config.buildHref(r)}>
                    <Card className="cursor-pointer transition-shadow hover:shadow-md">
                      <CardHeader className="py-3">
                        <div className="flex items-center gap-2">
                          <Badge className={config.color}>{config.label}</Badge>
                          <CardTitle className="text-base">{r.title}</CardTitle>
                        </div>
                        {r.content && (
                          <CardDescription className="line-clamp-2">
                            {r.content.slice(0, 200)}
                          </CardDescription>
                        )}
                        <span className="text-xs text-muted-foreground">
                          in {r.projectName}
                        </span>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
    </div>
  );
}
