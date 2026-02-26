'use client';

import React from 'react';
import { DndContext, DragEndEvent, DragOverlay, useSensor, useSensors, PointerSensor, closestCenter } from '@dnd-kit/core';
import Sidebar from './Sidebar';
import ScheduleGrid from './ScheduleGrid';
import TeacherPickerDialog from './TeacherPickerDialog';
import { useScheduleStore } from '@/store/useScheduleStore';
import { DraggableClass } from './DraggableClass';
import { updateClass as firestoreUpdateClass, getEligibleTeachers, type DayOfWeek, type Teacher } from '@/lib/firestore';

interface TeacherPickerState {
  classId: string;
  day: DayOfWeek;
  time: string;
  eligible: Teacher[];
}

export default function ScheduleBoard() {
  const { classes, teachers, subjects } = useScheduleStore();
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [pickerState, setPickerState] = React.useState<TeacherPickerState | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;

    if (!over) return;

    const classId = active.id as string;
    const { day, time } = over.data.current as { day: DayOfWeek | null; time: string | null };

    const draggedClass = classes.find(c => c.id === classId);
    if (!draggedClass) return;

    // Dropping back to sidebar (pending area)
    if (!day || !time) {
      firestoreUpdateClass(classId, { day: null, time: null, teacherId: null });
      return;
    }

    // Dropping onto a grid cell — always show teacher picker
    const eligible = getEligibleTeachers(teachers, classes, draggedClass.subjectId, day, time);
    firestoreUpdateClass(classId, { day, time, teacherId: null });
    setPickerState({ classId, day, time, eligible });
  };

  const openTeacherPicker = (classId: string) => {
    const cls = classes.find(c => c.id === classId);
    if (!cls || !cls.day || !cls.time) return;
    const eligible = getEligibleTeachers(teachers, classes, cls.subjectId, cls.day, cls.time);
    setPickerState({ classId, day: cls.day, time: cls.time, eligible });
  };

  const handleTeacherSelect = async (teacherId: string) => {
    if (!pickerState) return;
    await firestoreUpdateClass(pickerState.classId, { teacherId });
    setPickerState(null);
  };

  const activeClass = activeId ? classes.find(c => c.id === activeId) : null;
  const pickerSubject = pickerState
    ? subjects.find(s => s.id === classes.find(c => c.id === pickerState.classId)?.subjectId) ?? null
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-[calc(100vh-3.5rem)] w-full bg-slate-100 overflow-hidden">
        <Sidebar />
        <div className="flex-1 p-6 overflow-hidden flex flex-col" data-schedule-board>
          <div className="mb-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Schedule</h1>
              <p className="text-slate-500 text-sm mt-1">
                Drag pending classes onto the grid. A teacher will be assigned on drop.
              </p>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                <span>No Teacher</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <span>Assigned</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                <span>Locked</span>
              </div>
            </div>
          </div>
          <ScheduleGrid onReassignTeacher={openTeacherPicker} />
        </div>
      </div>

      <DragOverlay>
        {activeClass ? <DraggableClass cls={activeClass} isSidebar={!activeClass.day} /> : null}
      </DragOverlay>

      {pickerState && (
        <TeacherPickerDialog
          open
          onClose={() => setPickerState(null)}
          onSelect={handleTeacherSelect}
          eligibleTeachers={pickerState.eligible}
          subject={pickerSubject}
          day={pickerState.day}
          time={pickerState.time}
        />
      )}
    </DndContext>
  );
}
