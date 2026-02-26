'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { DayOfWeek } from '@/lib/firestore';

interface Props {
  id: string;
  day: DayOfWeek | null;
  time: string | null;
  children: React.ReactNode;
}

export function DroppableCell({ id, day, time, children }: Props) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: { day, time },
  });

  const isSidebar = day === null && time === null;

  if (isSidebar) {
    return (
      <div
        ref={setNodeRef}
        className={`flex-1 px-4 space-y-2 pb-4 min-h-[200px] ${isOver ? 'bg-slate-100 rounded-md' : ''}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={`border p-2 min-h-[120px] transition-colors ${isOver ? 'bg-blue-50 border-blue-300' : 'bg-slate-50/50'}`}
    >
      <div className="text-xs text-gray-400 mb-2 font-medium">{time}</div>
      {children}
    </div>
  );
}
