'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
import type { Teacher, DayOfWeek, Subject } from '@/lib/firestore';

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (teacherId: string) => void;
  eligibleTeachers: Teacher[];
  subject: Subject | null;
  day: DayOfWeek;
  time: string;
}

export default function TeacherPickerDialog({
  open,
  onClose,
  onSelect,
  eligibleTeachers,
  subject,
  day,
  time,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign a Teacher</DialogTitle>
          <DialogDescription>
            {subject ? `${subject.title} ${subject.level}` : 'Unknown subject'} — {day} {time}
          </DialogDescription>
        </DialogHeader>

        {eligibleTeachers.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-sm">
            No eligible teachers available for this subject, day, and time slot.
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {eligibleTeachers.map(t => {
              const avail = t.availability.find(a => a.day === day);
              return (
                <button
                  key={t.id}
                  onClick={() => onSelect(t.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg border hover:bg-slate-50 transition-colors text-left"
                >
                  <div>
                    <div className="font-medium text-sm">{t.name}</div>
                    {avail && (
                      <div className="text-xs text-slate-500 mt-0.5">
                        Available {avail.startTime} - {avail.endTime}
                      </div>
                    )}
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <Users size={12} className="mr-1" /> Select
                  </Badge>
                </button>
              );
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
