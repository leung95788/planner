'use client';

import React from 'react';
import { useScheduleStore } from '@/store/useScheduleStore';
import { DraggableClass } from './DraggableClass';
import { DroppableCell } from './DroppableCell';
import type { DayOfWeek } from '@/lib/firestore';

const WEEKDAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const WEEKENDS: DayOfWeek[] = ['Saturday', 'Sunday'];

const WEEKDAY_TIMES = ['15:45-17:00', '17:15-18:30'];
const WEEKEND_TIMES = ['09:30-10:45', '11:00-12:15', '12:45-14:00'];

const ALL_DAYS = [...WEEKDAYS, ...WEEKENDS];
const MAX_ROWS = Math.max(WEEKDAY_TIMES.length, WEEKEND_TIMES.length);

interface Props {
  onReassignTeacher?: (classId: string) => void;
}

export default function ScheduleGrid({ onReassignTeacher }: Props) {
  const { classes } = useScheduleStore();

  const getClassesForSlot = (day: DayOfWeek, time: string) => {
    return classes.filter(c => c.day === day && c.time === time);
  };

  const getTimesForDay = (day: DayOfWeek) =>
    WEEKDAYS.includes(day) ? WEEKDAY_TIMES : WEEKEND_TIMES;

  return (
    <div className="flex-1 overflow-auto bg-white rounded-lg shadow border">
      <table className="min-w-[1000px] w-full border-collapse">
        <thead>
          <tr>
            <th className="border-b border-r p-3 text-center font-semibold bg-slate-100 text-sm w-16">Time</th>
            {ALL_DAYS.map(day => (
              <th key={day} className="border-b border-r p-3 text-center font-semibold bg-slate-100 text-sm">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: MAX_ROWS }).map((_, rowIdx) => (
            <tr key={rowIdx}>
              <td className="border-r p-2 text-center text-xs text-slate-400 align-top bg-slate-50/50">
                {WEEKDAY_TIMES[rowIdx] || ''}
              </td>
              {ALL_DAYS.map(day => {
                const times = getTimesForDay(day);
                const time = times[rowIdx];
                if (!time) {
                  return <td key={`${day}-empty-${rowIdx}`} className="border-r bg-slate-100/50" />;
                }
                const slotClasses = getClassesForSlot(day, time);
                const cellId = `cell-${day}-${time}`;
                return (
                  <td key={cellId} className="border-r p-0 align-top">
                    <DroppableCell id={cellId} day={day} time={time}>
                      {slotClasses.map(cls => (
                        <DraggableClass key={cls.id} cls={cls} onReassignTeacher={onReassignTeacher} />
                      ))}
                    </DroppableCell>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
