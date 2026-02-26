'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Users, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/subjects', label: 'Subjects', icon: BookOpen },
  { href: '/teachers', label: 'Teachers', icon: Users },
  { href: '/schedule', label: 'Schedule', icon: CalendarDays },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="h-14 border-b bg-white flex items-center px-6 gap-8 shrink-0">
      <Link href="/schedule" className="font-bold text-lg text-slate-800 mr-4">
        LWL Scheduler
      </Link>
      <div className="flex gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                active
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
