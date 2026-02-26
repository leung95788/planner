import { create } from 'zustand';
import type { Subject, Teacher, ClassSession, DayOfWeek } from '@/lib/firestore';

export type { Subject, Teacher, ClassSession, DayOfWeek };
export type { DayAvailability } from '@/lib/firestore';

interface ScheduleState {
  subjects: Subject[];
  teachers: Teacher[];
  classes: ClassSession[];
  setSubjects: (subjects: Subject[]) => void;
  setTeachers: (teachers: Teacher[]) => void;
  setClasses: (classes: ClassSession[]) => void;
}

export const useScheduleStore = create<ScheduleState>((set) => ({
  subjects: [],
  teachers: [],
  classes: [],
  setSubjects: (subjects) => set({ subjects }),
  setTeachers: (teachers) => set({ teachers }),
  setClasses: (classes) => set({ classes }),
}));
