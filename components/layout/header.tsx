'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MobileSidebar } from './sidebar';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const breadcrumbs = buildBreadcrumbs(pathname);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  }

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4">
      <MobileSidebar />
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && <span className="mx-1">/</span>}
            <span
              className={
                i === breadcrumbs.length - 1
                  ? 'font-medium text-foreground'
                  : ''
              }
            >
              {crumb}
            </span>
          </span>
        ))}
      </nav>
      <form onSubmit={handleSearch} className="ml-auto flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-48 pl-8 sm:w-64"
          />
        </div>
      </form>
    </header>
  );
}

function buildBreadcrumbs(pathname: string): string[] {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: string[] = [];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (seg === 'projects' && i === 0) {
      crumbs.push('Projects');
    } else if (seg === 'sessions') {
      crumbs.push('Sessions');
    } else if (seg === 'topics') {
      crumbs.push('Topics');
    } else if (seg === 'plans') {
      crumbs.push('Plans');
    } else if (seg === 'search') {
      crumbs.push('Search');
    } else if (seg === 'new') {
      crumbs.push('New');
    } else if (
      segments[i - 1] === 'projects' ||
      segments[i - 1] === 'sessions' ||
      segments[i - 1] === 'topics' ||
      segments[i - 1] === 'plans'
    ) {
      crumbs.push(seg.slice(0, 8) + '...');
    }
  }

  return crumbs.length > 0 ? crumbs : ['Home'];
}
