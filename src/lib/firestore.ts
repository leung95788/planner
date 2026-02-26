import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface Subject {
  id: string;
  title: string;
  level: string;
  studentCount: number;
}

export interface DayAvailability {
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface Teacher {
  id: string;
  name: string;
  availability: DayAvailability[];
  subjectIds: string[];
}

export interface ClassSession {
  id: string;
  subjectId: string;
  teacherId: string | null;
  day: DayOfWeek | null;
  time: string | null;
  isLocked: boolean;
}

const ROOT = 'lwl-scheduling';

// ── Subjects ──

const subjectsCol = () => collection(db, ROOT, 'data', 'subjects');

export function subscribeSubjects(cb: (subjects: Subject[]) => void): Unsubscribe {
  const q = query(subjectsCol(), orderBy('title'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Subject)));
  });
}

export async function addSubject(data: Omit<Subject, 'id'>) {
  return addDoc(subjectsCol(), data);
}

export async function updateSubject(id: string, data: Partial<Omit<Subject, 'id'>>) {
  return updateDoc(doc(db, ROOT, 'data', 'subjects', id), data);
}

export async function deleteSubject(id: string) {
  return deleteDoc(doc(db, ROOT, 'data', 'subjects', id));
}

// ── Teachers ──

const teachersCol = () => collection(db, ROOT, 'data', 'teachers');

export function subscribeTeachers(cb: (teachers: Teacher[]) => void): Unsubscribe {
  const q = query(teachersCol(), orderBy('name'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Teacher)));
  });
}

export async function addTeacher(data: Omit<Teacher, 'id'>) {
  return addDoc(teachersCol(), data);
}

export async function updateTeacher(id: string, data: Partial<Omit<Teacher, 'id'>>) {
  return updateDoc(doc(db, ROOT, 'data', 'teachers', id), data);
}

export async function deleteTeacher(id: string) {
  return deleteDoc(doc(db, ROOT, 'data', 'teachers', id));
}

// ── Classes ──

const classesCol = () => collection(db, ROOT, 'data', 'classes');

export function subscribeClasses(cb: (classes: ClassSession[]) => void): Unsubscribe {
  const q = query(classesCol());
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as ClassSession)));
  });
}

export async function addClass(data: Omit<ClassSession, 'id'>) {
  return addDoc(classesCol(), data);
}

export async function updateClass(id: string, data: Partial<Omit<ClassSession, 'id'>>) {
  return updateDoc(doc(db, ROOT, 'data', 'classes', id), data);
}

export async function deleteClass(id: string) {
  return deleteDoc(doc(db, ROOT, 'data', 'classes', id));
}

// ── Helpers ──

const WEEKDAY_TIMES = ['15:45-17:00', '17:15-18:30'];
const WEEKEND_TIMES = ['09:30-10:45', '11:00-12:15', '12:45-14:00'];
const WEEKDAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function getTimeslotsForDay(day: DayOfWeek): string[] {
  return WEEKDAYS.includes(day) ? WEEKDAY_TIMES : WEEKEND_TIMES;
}

function parseTime(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function isTeacherAvailable(
  teacher: Teacher,
  day: DayOfWeek,
  timeSlot: string,
): boolean {
  const avail = teacher.availability.find(a => a.day === day);
  if (!avail) return false;
  const [slotStart, slotEnd] = timeSlot.split('-');
  return parseTime(slotStart) >= parseTime(avail.startTime) &&
         parseTime(slotEnd) <= parseTime(avail.endTime);
}

export function canTeacherTeachSubject(teacher: Teacher, subjectId: string): boolean {
  return teacher.subjectIds.includes(subjectId);
}

export function getEligibleTeachers(
  teachers: Teacher[],
  classes: ClassSession[],
  subjectId: string,
  day: DayOfWeek,
  timeSlot: string,
): Teacher[] {
  return teachers.filter(t => {
    if (!canTeacherTeachSubject(t, subjectId)) return false;
    if (!isTeacherAvailable(t, day, timeSlot)) return false;
    const hasConflict = classes.some(c =>
      c.teacherId === t.id && c.day === day && c.time === timeSlot
    );
    return !hasConflict;
  });
}
