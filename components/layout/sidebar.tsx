'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Brain,
  FolderOpen,
  MessageSquare,
  Lightbulb,
  ClipboardList,
  Search,
  Menu,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface Project {
  id: string;
  name: string;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => setProjects([]));
  }, []);

  const activeProjectId = pathname.match(/^\/projects\/([^/]+)/)?.[1];

  const subNav = [
    { label: 'Sessions', href: `/projects/${activeProjectId}/sessions`, icon: MessageSquare },
    { label: 'Topics', href: `/projects/${activeProjectId}/topics`, icon: Lightbulb },
    { label: 'Plans', href: `/projects/${activeProjectId}/plans`, icon: ClipboardList },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 px-4">
        <Brain className="h-6 w-6 text-primary" />
        <Link
          href="/projects"
          onClick={onNavigate}
          className="text-lg font-bold tracking-tight"
        >
          BrainstormHub
        </Link>
      </div>
      <Separator />
      <ScrollArea className="flex-1 px-3 py-2">
        <div className="mb-2 px-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Projects
        </div>
        {projects.length === 0 && (
          <p className="px-2 text-sm text-muted-foreground">No projects yet</p>
        )}
        {projects.map((p) => (
          <div key={p.id}>
            <Link
              href={`/projects/${p.id}`}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent',
                activeProjectId === p.id && 'bg-accent font-medium'
              )}
            >
              <FolderOpen className="h-4 w-4 shrink-0" />
              <span className="truncate">{p.name}</span>
              {activeProjectId === p.id && (
                <ChevronRight className="ml-auto h-3 w-3" />
              )}
            </Link>
            {activeProjectId === p.id && (
              <div className="ml-4 mt-1 flex flex-col gap-0.5 border-l pl-2">
                {subNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-2 rounded-md px-2 py-1 text-sm transition-colors hover:bg-accent',
                      pathname.startsWith(item.href) &&
                        'bg-accent/50 text-foreground font-medium'
                    )}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </ScrollArea>
      <Separator />
      <div className="p-3">
        <Link
          href="/search"
          onClick={onNavigate}
          className={cn(
            'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent',
            pathname === '/search' && 'bg-accent font-medium'
          )}
        >
          <Search className="h-4 w-4" />
          Search
        </Link>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-sidebar md:block">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle sidebar</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
