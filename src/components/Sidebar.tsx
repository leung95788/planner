'use client';

import React, { useState } from 'react';
import { useScheduleStore } from '@/store/useScheduleStore';
import { addClass } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DraggableClass } from './DraggableClass';
import { DroppableCell } from './DroppableCell';
import { Plus } from 'lucide-react';

export default function Sidebar() {
  const { classes, subjects } = useScheduleStore();
  const [subjectId, setSubjectId] = useState<string>('');

  const pendingClasses = classes.filter(c => !c.day || !c.time);

  const grouped = subjects.reduce<Record<string, typeof subjects>>((acc, s) => {
    (acc[s.title] ??= []).push(s);
    return acc;
  }, {});

  const handleAddClass = async () => {
    if (!subjectId) return;
    await addClass({
      subjectId,
      teacherId: null,
      day: null,
      time: null,
      isLocked: false,
    });
  };

  return (
    <div className="w-80 bg-slate-50 border-r h-full flex flex-col z-10">
      <div className="p-4 border-b bg-white">
        <h2 className="text-lg font-bold mb-4">Add to Pending</h2>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Subject</Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger>
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(grouped).map(([title, items]) => (
                  <React.Fragment key={title}>
                    <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase">{title}</div>
                    {items.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.title} — {s.level}
                      </SelectItem>
                    ))}
                  </React.Fragment>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAddClass} className="w-full" disabled={!subjectId}>
            <Plus size={16} className="mr-1" /> Add to Pending
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="p-4 pb-2">
          <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wider">
            Pending Classes ({pendingClasses.length})
          </h3>
        </div>
        <ScrollArea className="flex-1">
          <DroppableCell id="sidebar-pending" day={null} time={null}>
            {pendingClasses.map(cls => (
              <DraggableClass key={cls.id} cls={cls} isSidebar />
            ))}
            {pendingClasses.length === 0 && (
              <div className="text-center text-sm text-gray-400 py-8">
                No pending classes. Add a subject above.
              </div>
            )}
          </DroppableCell>
        </ScrollArea>
      </div>
    </div>
  );
}
