'use client';

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { ClassSession } from '@/lib/firestore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lock, Unlock, GripVertical, X, UserRoundPen } from 'lucide-react';
import { useScheduleStore } from '@/store/useScheduleStore';
import { updateClass, deleteClass } from '@/lib/firestore';

interface Props {
  cls: ClassSession;
  isSidebar?: boolean;
  onReassignTeacher?: (classId: string) => void;
}

export function DraggableClass({ cls, isSidebar, onReassignTeacher }: Props) {
  const { subjects, teachers } = useScheduleStore();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: cls.id,
    data: cls,
    disabled: cls.isLocked,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999,
  } : undefined;

  const subject = subjects.find(s => s.id === cls.subjectId);
  const teacher = cls.teacherId ? teachers.find(t => t.id === cls.teacherId) : null;
  const subjectLabel = subject ? `${subject.title} ${subject.level}` : 'Unknown';

  const hasTeacher = !!cls.teacherId;
  let bgColor = 'bg-white';
  if (cls.isLocked) bgColor = 'bg-gray-100 border-gray-300';
  else if (!hasTeacher) bgColor = 'bg-amber-50 border-amber-200';
  else bgColor = 'bg-green-50 border-green-200';

  const handleToggleLock = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await updateClass(cls.id, { isLocked: !cls.isLocked });
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteClass(cls.id);
  };

  const handleReassign = (e: React.MouseEvent) => {
    e.stopPropagation();
    onReassignTeacher?.(cls.id);
  };

  if (isSidebar) {
    return (
      <Card
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        className={`p-3 text-sm ${bgColor} shadow-sm flex items-center gap-2 ${isDragging ? 'opacity-50' : ''} ${!cls.isLocked ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <GripVertical className="text-gray-400 shrink-0" size={16} />
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{subjectLabel}</div>
          {teacher && <div className="text-xs text-gray-500 mt-0.5">{teacher.name}</div>}
        </div>
        <button onClick={handleRemove} className="text-gray-400 hover:text-red-500 shrink-0">
          <X size={14} />
        </button>
      </Card>
    );
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`p-2 mb-2 text-sm ${bgColor} shadow-sm relative group ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex justify-between items-start mb-1">
        <div
          {...listeners}
          {...attributes}
          className={`font-semibold text-xs flex-1 truncate ${!cls.isLocked ? 'cursor-grab active:cursor-grabbing' : ''}`}
        >
          {subjectLabel}
        </div>
        <div className="flex items-center gap-0.5 ml-1">
          <button onClick={handleToggleLock} className="text-gray-400 hover:text-gray-600">
            {cls.isLocked ? <Lock size={12} /> : <Unlock size={12} />}
          </button>
          <button onClick={handleRemove} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
            <X size={12} />
          </button>
        </div>
      </div>
      {teacher ? (
        <button onClick={handleReassign} className="flex items-center gap-1 hover:opacity-70 transition-opacity">
          <Badge variant="outline" className="text-[10px] px-1 py-0 cursor-pointer">{teacher.name}</Badge>
          <UserRoundPen size={10} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      ) : cls.day ? (
        <button onClick={handleReassign}>
          <Badge variant="outline" className="text-[10px] px-1 py-0 border-amber-300 text-amber-600 cursor-pointer hover:bg-amber-50">
            Assign teacher
          </Badge>
        </button>
      ) : null}
    </Card>
  );
}
